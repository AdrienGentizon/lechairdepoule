import { useEffect, useState } from "react";

export default function useDebouncedValue<T>(
  value: T,
  delayInMs: number = 300,
) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedValue(value), delayInMs);
    return () => clearTimeout(timeout);
  }, [value, delayInMs]);

  return debouncedValue;
}
