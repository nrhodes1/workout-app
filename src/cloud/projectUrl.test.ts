import { describe, expect, it } from 'vitest';
import { normalizeProjectUrl } from './projectUrl';

describe('normalizeProjectUrl', () => {
  it('keeps a clean project URL as it is', () => {
    expect(normalizeProjectUrl('https://abcd.supabase.co')).toBe('https://abcd.supabase.co');
  });

  it('strips the endpoint paths the dashboard shows', () => {
    expect(normalizeProjectUrl('https://abcd.supabase.co/rest/v1/')).toBe('https://abcd.supabase.co');
    expect(normalizeProjectUrl('https://abcd.supabase.co/auth/v1')).toBe('https://abcd.supabase.co');
    expect(normalizeProjectUrl('https://abcd.supabase.co/')).toBe('https://abcd.supabase.co');
  });

  it('forgives whitespace and quotes pasted along with it', () => {
    expect(normalizeProjectUrl('  "https://abcd.supabase.co/rest/v1/"  ')).toBe('https://abcd.supabase.co');
  });

  it('treats a missing or unusable value as not configured', () => {
    expect(normalizeProjectUrl(undefined)).toBeUndefined();
    expect(normalizeProjectUrl('')).toBeUndefined();
    expect(normalizeProjectUrl('not a url')).toBeUndefined();
    expect(normalizeProjectUrl('ftp://abcd.supabase.co')).toBeUndefined();
  });
});
