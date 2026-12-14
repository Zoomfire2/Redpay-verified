export function normalizeLoginIdentifier(identifier: string): string {
  const trimmed = identifier.trim();
  return trimmed.includes("@") ? trimmed.toLowerCase() : trimmed;
}

export function authEmailForIdentifier(identifier: string): string {
  const normalized = normalizeLoginIdentifier(identifier);
  if (normalized.includes("@")) return normalized.toLowerCase();
  return `${normalized.toLowerCase()}@redpay.ng`;
}

export function friendlyAuthError(error: unknown): string {
  const message = error instanceof Error
    ? error.message
    : typeof error === "object" && error !== null && "message" in error && typeof error.message === "string"
      ? error.message
      : "";

  if (/invalid login credentials|invalid password|user not found/i.test(message)) {
    return "Username or password is incorrect. Check your details and try again.";
  }
  if (/email not confirmed/i.test(message)) {
    return "This account still needs email confirmation. Check your inbox or contact support.";
  }
  if (/rate limit|too many requests/i.test(message)) {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (/network|fetch failed|failed to fetch/i.test(message)) {
    return "We couldn't connect right now. Check your connection and try again.";
  }
  return "We couldn't sign you in. Please check your details and try again.";
}