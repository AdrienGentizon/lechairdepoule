import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import { slugify } from "@cdp/lib/slugify";
import Trace from "@cdp/lib/trace";
import { Organization } from "@cdp/lib/types";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import upsertCityLocation from "@/lib/location/upsertCityLocation";
import upsertLocation from "@/lib/location/upsertLocation";
import insertOrganization from "@/lib/organization/insertOrganization";
import selectAvailableOrganizationSlug from "@/lib/organization/selectAvailableOrganizationSlug";
import selectUserOrganizationWithProfile from "@/lib/organization/selectUserOrganizationWithProfile";
import {
  NonVenueOrganizationInputSchema,
  VenueOrganizationInputSchema,
} from "@/lib/validation";

export async function POST(req: NextRequest) {
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) throw new CustomError("unauthorized", {}, 401);
    trace.push(getLoggableUser(user));

    const payload = await req.json();

    let insertedOrganization;

    if (payload?.type === "VENUE") {
      const parsedInputs = VenueOrganizationInputSchema.safeParse(payload);
      if (!parsedInputs.success) {
        trace.push(parsedInputs.error.message);
        throw new CustomError("bad_request", {}, 400);
      }

      const { location, ...inputs } = parsedInputs.data;

      const insertedLocation =
        location.source !== "db" ? await upsertLocation(location) : null;
      const locationId =
        location.source === "db" ? location.id : insertedLocation?.id;
      if (!locationId) throw new CustomError("unknown_error");

      const slug = await selectAvailableOrganizationSlug({
        baseSlug: slugify(inputs.name) || "organization",
      });
      insertedOrganization = await insertOrganization({
        managedBy: user.id,
        slug,
        type: inputs.type,
        name: inputs.name,
        description: inputs.description,
        locationId,
      });
    } else {
      const parsedInputs = NonVenueOrganizationInputSchema.safeParse(payload);
      if (!parsedInputs.success) {
        trace.push(parsedInputs.error.message);
        throw new CustomError("bad_request", {}, 400);
      }

      const { country, zipcode, city, ...inputs } = parsedInputs.data;

      const insertedLocation = await upsertCityLocation({
        country,
        zipcode,
        city,
      });
      if (!insertedLocation) throw new CustomError("unknown_error");

      const slug = await selectAvailableOrganizationSlug({
        baseSlug: slugify(inputs.name) || "organization",
      });
      insertedOrganization = await insertOrganization({
        managedBy: user.id,
        slug,
        type: inputs.type,
        name: inputs.name,
        description: inputs.description,
        locationId: insertedLocation.id,
      });
    }
    if (!insertedOrganization) throw new CustomError("unknown_error");

    const selected = await selectUserOrganizationWithProfile({
      organizationId: insertedOrganization.id,
      userId: user.id,
    });
    if (!selected) throw new CustomError("unknown_error");

    revalidateTag("simpleOrganizations", { expire: 0 });
    revalidateTag("venues", { expire: 0 });

    trace.push({ insertedOrganizationId: insertedOrganization.id });
    trace.log();
    return NextResponse.json<Organization>(selected.organization, {
      status: 200,
    });
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}
