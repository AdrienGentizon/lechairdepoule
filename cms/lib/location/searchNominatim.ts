import type { Location, Result } from "@cdp/lib/types";

export default async function searchNominatim(inputs: {
  query: string;
  country: string;
}): Promise<Result<Location[]>> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", inputs.query);
  url.searchParams.set("countrycodes", inputs.country);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("limit", "20");

  const response = await fetch(url, {
    headers: { "User-Agent": "lechairdepoule-cms" },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) return { success: false, error: "server_error" };

  const body: {
    name: string;
    display_name: string;
    lat: string;
    lon: string;
    address: {
      city?: string;
      town?: string;
      village?: string;
      municipality?: string;
      postcode?: string;
    };
  }[] = await response.json();

  return {
    success: true,
    data: body.map((place) => ({
      name: place.name,
      address: place.display_name,
      city:
        place.address.city ??
        place.address.town ??
        place.address.village ??
        place.address.municipality ??
        null,
      zipcode: place.address.postcode ?? null,
      coordinates: [Number(place.lon), Number(place.lat)],
    })),
  };
}
