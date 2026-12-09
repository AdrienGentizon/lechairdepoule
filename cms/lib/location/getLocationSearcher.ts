import searchBan from "./searchBan";
import searchNominatim from "./searchNominatim";

export default function getLocationSearcher(country: string) {
  if (country === "fr")
    return (inputs: { query: string; precision: "city" | "address" }) =>
      searchBan(inputs);
  return (inputs: { query: string; precision: "city" | "address" }) =>
    searchNominatim({ query: inputs.query, country });
}
