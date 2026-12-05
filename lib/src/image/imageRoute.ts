import CustomError from "@cdp/lib/CustomError";
import Trace from "@cdp/lib/trace";

import imagesStorage from "./imagesStorage";

const PUBLIC_KEY_PREFIXES = ["organizations/", "files/", "legacy/"];

export async function GET(
  req: Request,
  { params }: { params: Promise<{ key: string[] }> },
) {
  const trace = new Trace(req);
  try {
    const key = (await params).key.join("/");
    if (!PUBLIC_KEY_PREFIXES.some((prefix) => key.startsWith(prefix)))
      return new Response(null, { status: 404 });

    const object = await imagesStorage.selectObject({ key });
    if (!object) return new Response(null, { status: 404 });

    return new Response(object.body, {
      headers: {
        "Content-Type": object.contentType ?? "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}
