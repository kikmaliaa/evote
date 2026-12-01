/** Cegah open redirect: hanya izinkan path internal ("/x"), bukan "//evil.com" atau URL absolut. */
export function safeNextPath(next: unknown, fallback = "/"): string {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return fallback;
  }
  return next;
}
