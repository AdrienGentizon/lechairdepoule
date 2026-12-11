import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import { slugify } from "@cdp/lib/slugify";
import Trace from "@cdp/lib/trace";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import insertOrganization from "@/lib/organization/insertOrganization";
import selectAvailableOrganizationSlug from "@/lib/organization/selectAvailableOrganizationSlug";
import { Organization } from "@/lib/types";
import { OrganizationInputSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) throw new CustomError("unauthorized", {}, 401);
    trace.push(getLoggableUser(user));

    const payload = await req.json();
    const parsedInputs = OrganizationInputSchema.safeParse(payload);
    if (!parsedInputs.success) {
      trace.push(parsedInputs.error.message);
      throw new CustomError("bad_request", {}, 400);
    }

    const slug = await selectAvailableOrganizationSlug({
      baseSlug: slugify(parsedInputs.data.name) || "organization",
    });
    const insertedOrganization = await insertOrganization({
      managedBy: user.id,
      ...parsedInputs.data,
      slug,
    });
    if (!insertedOrganization) throw new CustomError("unknown_error");

    revalidateTag("simpleOrganizations", { expire: 0 });

    trace.push({ insertedOrganizationId: insertedOrganization.id });
    trace.log();
    return NextResponse.json<Organization>(insertedOrganization, {
      status: 200,
    });
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}
