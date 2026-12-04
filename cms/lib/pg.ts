const UNIQUE_VIOLATION_CODE = "23505";

export function isPGUniqueViolationError(
  error: unknown,
  constraintName: string,
) {
  return (
    error instanceof Error &&
    "code" in error &&
    error.code === UNIQUE_VIOLATION_CODE &&
    "constraint_name" in error &&
    error.constraint_name === constraintName
  );
}
