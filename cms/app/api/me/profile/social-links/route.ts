import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import Trace from "@cdp/lib/trace";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import {
  OrganizationSocialLinksBodySchema,
  dropInvalidSocialLinks,
} from "@/lib/links";
import upsertUserSocialLinks from "@/lib/profile/upsertUserSocialLinks";

export async function PUT(req: NextRequest) {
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

    const socialLinks = await upsertUserSocialLinks({
      userId: user.id,
      links: dropInvalidSocialLinks(parsedInputs.data.links),
    });
    if (!socialLinks) throw new CustomError("unknown_error");

    trace.log();
    return NextResponse.json(socialLinks, { status: 200 });
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}
