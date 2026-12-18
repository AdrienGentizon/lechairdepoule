import env from "@/lib/env";
import { Geocoder } from "@/lib/geocoding/types";

const stadia = {
  async search(inputs) {
    const url = new URL(
      "https://api-eu.stadiamaps.com/geocoding/v2/autocomplete",
    );
    url.searchParams.set("text", inputs.query);
    url.searchParams.set("boundary.country", inputs.country.toUpperCase());
    url.searchParams.set("size", "10");
    url.searchParams.set("api_key", env().STADIA_API_KEY);

    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) return { success: false, error: "server_error" };

    const body: {
      features: {
        properties: { gid: string; name: string; coarse_location: string };
      }[];
    } = await response.json();

    return {
      success: true,
      data: body.features.map(({ properties }) => ({
        gid: properties.gid,
        name: properties.name,
        description: properties.coarse_location,
      })),
    };
  },

  async details(inputs) {
    const url = new URL(
      "https://api-eu.stadiamaps.com/geocoding/v2/place_details",
    );
    url.searchParams.set("ids", inputs.gid);
    url.searchParams.set("api_key", env().STADIA_API_KEY);

    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) return { success: false, error: "server_error" };

    const body: {
      features: {
        geometry: { coordinates: [number, number] };
        properties: {
          layer: string;
          name: string;
          address_components?: {
            number?: string;
            street?: string;
            postal_code?: string;
          };
          context: {
            iso_3166_a2: string;
            whosonfirst: {
              locality?: { name: string };
              localadmin?: { name: string };
            };
          };
        };
      }[];
    } = await response.json();

    const feature = body.features[0];
    if (!feature) return { success: false, error: "not_found" };

    const { properties, geometry } = feature;
    const city =
      properties.context.whosonfirst.locality?.name ??
      properties.context.whosonfirst.localadmin?.name;
    if (!city) return { success: false, error: "not_found" };

    const street = [
      properties.address_components?.number,
      properties.address_components?.street,
    ]
      .filter(Boolean)
      .join(" ");

    return {
      success: true,
      data: {
        name: properties.layer === "poi" ? properties.name : null,
        street: street || null,
        zipcode: properties.address_components?.postal_code ?? null,
        city,
        country: properties.context.iso_3166_a2.toLowerCase(),
        coordinates: geometry.coordinates,
      },
    };
  },
} satisfies Geocoder;

export default stadia;
