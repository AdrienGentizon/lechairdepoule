import type { Location, Result } from "@cdp/lib/types";

const MIN_SCORE = 0.5;

export default async function searchBan(inputs: {
  query: string;
  precision: "city" | "address";
}): Promise<Result<Location[]>> {
  const url = new URL("https://data.geopf.fr/geocodage/search");
  url.searchParams.set("q", inputs.query);
  url.searchParams.set("limit", "20");
  if (inputs.precision === "city") url.searchParams.set("type", "municipality");

  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) return { success: false, error: "server_error" };

  const body: {
    features: {
      geometry: { coordinates: [number, number] };
      properties: {
        name: string;
        label: string;
        score: number;
        city?: string;
        postcode?: string;
      };
    }[];
  } = await response.json();

  return {
    success: true,
    data: body.features
      .filter((feature) => feature.properties.score >= MIN_SCORE)
      .map((feature) => ({
        name: feature.properties.name,
        address: feature.properties.label,
        city: feature.properties.city ?? null,
        zipcode: feature.properties.postcode ?? null,
        coordinates: feature.geometry.coordinates,
      })),
  };
}
