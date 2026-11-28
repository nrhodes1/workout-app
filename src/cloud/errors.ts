/** Turns library error text into something a person can act on. */
export function friendlyError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  if (/failed to fetch|network|load failed|offline/i.test(msg)) return "Couldn't reach the server. Check your connection and try again.";
  if (/invalid login|invalid credentials/i.test(msg)) return 'Wrong email or password.';
  if (/already registered|already been registered|already exists/i.test(msg)) return 'That email already has an account. Sign in instead.';
  if (/password/i.test(msg) && /(at least|short|weak|characters)/i.test(msg)) return 'Use at least 8 characters for your password.';
  if (/rate|too many|seconds/i.test(msg)) return 'Too many tries. Wait a minute, then try again.';
  if (/not confirmed/i.test(msg)) return 'Confirm your email first (check your inbox), then sign in.';
  if (/email/i.test(msg) && /(valid|format|invalid)/i.test(msg)) return 'That email address does not look right.';
  return msg;
}
