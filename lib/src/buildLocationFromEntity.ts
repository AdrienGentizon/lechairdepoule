import { Location } from "@cdp/lib/types";

export type LocationColumns = {
  locationId: string | null;
  locationName: string | null;
  locationStreet: string | null;
  locationZipcode: string | null;
  locationCity: string | null;
  locationCountry: string | null;
  locationCoordinates: [number, number] | null;
};

export default function buildLocationFromEntity<T extends LocationColumns>({
  locationId,
  locationName,
  locationStreet,
  locationZipcode,
  locationCity,
  locationCountry,
  locationCoordinates,
  ...row
}: T) {
  const location: (Location & { id: string }) | null =
    locationId && locationCity && locationCountry
      ? {
          id: locationId,
          name: locationName,
          street: locationStreet,
          zipcode: locationZipcode,
          city: locationCity,
          country: locationCountry,
          coordinates: locationCoordinates,
        }
      : null;

  return { ...row, location };
}
