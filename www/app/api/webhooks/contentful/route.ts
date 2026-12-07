import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import Trace from "@cdp/lib/trace";

import env from "@/lib/env";
import insertContentfulEvent from "@/lib/events/insertContentfulEvent";
import updateContentfulEvent from "@/lib/events/updateContentfulEvent";
import { CacheKey } from "@/lib/types";
import getContentfulEvent from "@/queries/getContentfulEvent";

export async function POST(req: NextRequest) {
  const trace = new Trace(req);
  trace.push({ timestamp: new Date().toISOString() });

  try {
    const requestHeaders = new Headers(req.headers);
    const secret = requestHeaders.get("x-vercel-reval-key");

    if (secret !== env().CONTENTFUL_WEBHOOK_SECRET) {
      trace.pushError("invalid secret");
      trace.log(401);
      return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
    }

    revalidateTag("contentful" satisfies CacheKey, {});

    const topic = requestHeaders.get("x-contentful-topic");
    const entry = (await req.json()) as {
      sys: { id: string; contentType?: { sys: { id: string } } };
    };
    const isEventPublish =
      topic === "ContentManagement.Entry.publish" &&
      entry.sys.contentType?.sys.id === "event";

    if (isEventPublish) {
      const contentfulEvent = await getContentfulEvent(entry.sys.id);

      if (contentfulEvent) {
        const update = await updateContentfulEvent(contentfulEvent);
        trace.push({ update });

        if (!update.success && update.error === "not_found") {
          const insertion = await insertContentfulEvent(contentfulEvent);
          trace.push({ insertion });
        }

        revalidateTag("cachedEvents" satisfies CacheKey, { expire: 0 });
      }
    }

    trace.log();
    return NextResponse.json({ revalidated: true, now: Date.now() });
  } catch (error) {
    trace.pushError(error);
    trace.log(500);
    return NextResponse.json(
      { revalidated: false, now: Date.now() },
      { status: 500 },
    );
  }
}
