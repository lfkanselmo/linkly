import { TestBed } from '@angular/core/testing';

import { API_BASE_URL, resolveApiBaseUrl } from './api-config';

describe('API_BASE_URL', () => {
  it('provides the URL configured for the current environment', () => {
    expect(TestBed.inject(API_BASE_URL)).toBe('http://localhost:8080/api/v1');
  });

  it('returns a configured URL unchanged', () => {
    expect(resolveApiBaseUrl('https://api.linkly.dev/api/v1')).toBe(
      'https://api.linkly.dev/api/v1',
    );
  });

  it('fails loudly when the build placeholder was never substituted', () => {
    expect(() => resolveApiBaseUrl('__API_BASE_URL__')).toThrowError(/no fue reemplazado/);
  });
});
