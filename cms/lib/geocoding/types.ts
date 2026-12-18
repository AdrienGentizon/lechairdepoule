import { Location, Result } from "@cdp/lib/types";

export interface Geocoder {
  search(inputs: {
    query: string;
    country: string;
  }): Promise<Result<{ gid: string; name: string; description: string }[]>>;
  details(inputs: { gid: string }): Promise<Result<Location>>;
}
