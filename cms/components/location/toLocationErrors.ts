export default function toLocationErrors(
  issues: { path: PropertyKey[]; message: string }[],
) {
  const messagesOf = (field: string) =>
    issues
      .filter(
        (issue) => issue.path[0] === "location" && issue.path[1] === field,
      )
      .map((issue) => issue.message);

  return {
    name: messagesOf("name"),
    street: messagesOf("street"),
    zipcode: messagesOf("zipcode"),
    city: messagesOf("city"),
  };
}
