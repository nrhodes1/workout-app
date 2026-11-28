import { describe, expect, it } from 'vitest';
import { friendlyError } from './errors';

describe('friendlyError', () => {
  it('explains the common sign-in failures in plain words', () => {
    expect(friendlyError(new Error('Invalid login credentials'))).toBe('Wrong email or password.');
    expect(friendlyError(new Error('User already registered'))).toMatch(/already has an account/);
    expect(friendlyError(new Error('Password should be at least 8 characters'))).toMatch(/at least 8/);
    expect(friendlyError(new Error('Email not confirmed'))).toMatch(/Confirm your email/);
    expect(friendlyError(new Error('For security purposes, you can only request this after 42 seconds'))).toMatch(/Too many/);
  });

  it('turns a network failure into something actionable', () => {
    expect(friendlyError(new TypeError('Failed to fetch'))).toMatch(/Check your connection/);
  });

  it('passes unknown messages through rather than hiding them', () => {
    expect(friendlyError(new Error('Something odd'))).toBe('Something odd');
    expect(friendlyError('plain string')).toBe('plain string');
  });
});
