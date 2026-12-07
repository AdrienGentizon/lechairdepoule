import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import Trace from "@cdp/lib/trace";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import {
  OrganizationSocialLinksBodySchema,
  dropInvalidSocialLinks,
} from "@/lib/links";
import upsertOrganizationSocialLinks from "@/lib/organization/upsertOrganizationSocialLinks";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ organizationId: string }> },
) {
  const { organizationId } = await params;
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) throw new CustomError("unauthorized", {}, 401);
    trace.push(getLoggableUser(user));

    const parsedInputs = OrganizationSocialLinksBodySchema.safeParse(
      await req.json(),
    );
    if (!parsedInputs.success) {
      trace.push(parsedInputs.error.message);
      throw new CustomError("bad_request", {}, 400);
    }

    const upsertedSocialLinks = await upsertOrganizationSocialLinks({
      organizationId,
      userId: user.id,
      links: dropInvalidSocialLinks(parsedInputs.data.links),
    });
    if (!upsertedSocialLinks) {
      trace.push({ organizationId });
      throw new CustomError("not_found", {}, 404);
    }

    trace.push({ updatedSocialLinksOrganizationId: organizationId });
    trace.log();
    return NextResponse.json(upsertedSocialLinks, { status: 200 });
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}
