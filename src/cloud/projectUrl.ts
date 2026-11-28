/**
 * The Supabase client wants the bare project address (https://abcd.supabase.co) and adds its own paths.
 * The dashboard also shows longer endpoint addresses such as https://abcd.supabase.co/rest/v1/, and pasting one
 * of those makes every request fail with "invalid path specified in request URL". Keep only the origin.
 */
export function normalizeProjectUrl(raw: string | undefined): string | undefined {
  const text = raw?.trim().replace(/^["']|["']$/g, '');
  if (!text) return undefined;
  try {
    const { origin, protocol } = new URL(text);
    return protocol === 'https:' || protocol === 'http:' ? origin : undefined;
  } catch {
    return undefined;
  }
}
