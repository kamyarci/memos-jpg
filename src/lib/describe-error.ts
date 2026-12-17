export function describeError(error: unknown) {
  if (!(error instanceof Error)) return "unknown";

  const cause = error.cause as { code?: string } | null | undefined;

  return [error.name, error.message, cause?.code].filter(Boolean).join(" / ");
}
