import { createParser, parseAsString, useQueryStates } from "nuqs";

const isValidDay = (value: string) => {
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
};

const parseAsDay = createParser({
  parse: (value) => (isValidDay(value) ? value : null),
  serialize: (value) => value,
});

const parseAsMonth = createParser({
  parse: (value) => (isValidDay(`${value}-01`) ? value : null),
  serialize: (value) => value,
});

export default function useHomeParams() {
  return useQueryStates(
    { day: parseAsDay, month: parseAsMonth, organization: parseAsString },
    { history: "push" },
  );
}
