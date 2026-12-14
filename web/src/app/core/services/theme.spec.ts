import { TestBed } from '@angular/core/testing';

import { ThemeService } from './theme';

const STORAGE_KEY = 'linkly.theme';

function stubColorScheme(prefersDark: boolean): { change(prefersDarkNow: boolean): void } {
  let onChange: (() => void) | undefined;
  const media = {
    matches: prefersDark,
    addEventListener: (_type: string, listener: () => void) => (onChange = listener),
  };
  vi.spyOn(window, 'matchMedia').mockReturnValue(media as unknown as MediaQueryList);
  return {
    change(prefersDarkNow: boolean) {
      media.matches = prefersDarkNow;
      onChange?.();
    },
  };
}

describe('ThemeService', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.removeItem(STORAGE_KEY);
    document.documentElement.removeAttribute('data-theme');
  });

  it('follows the system preference when nothing was stored', () => {
    stubColorScheme(true);

    const theme = TestBed.inject(ThemeService);

    expect(theme.choice()).toBe('system');
    expect(theme.isDark()).toBe(true);
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });

  it.each(['light', 'dark'] as const)('restores a stored %s choice', (stored) => {
    stubColorScheme(stored === 'light');
    localStorage.setItem(STORAGE_KEY, stored);

    const theme = TestBed.inject(ThemeService);

    expect(theme.isDark()).toBe(stored === 'dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe(stored);
  });

  it('reacts to system changes while following the system', () => {
    const colorScheme = stubColorScheme(false);
    const theme = TestBed.inject(ThemeService);

    colorScheme.change(true);

    expect(theme.isDark()).toBe(true);
  });

  it('ignores system changes after an explicit choice', () => {
    const colorScheme = stubColorScheme(false);
    const theme = TestBed.inject(ThemeService);
    theme.setChoice('light');

    colorScheme.change(true);

    expect(theme.isDark()).toBe(false);
  });

  it('persists an explicit choice', () => {
    stubColorScheme(false);
    const theme = TestBed.inject(ThemeService);

    theme.setChoice('dark');

    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('forgets the stored choice when going back to the system', () => {
    stubColorScheme(false);
    const theme = TestBed.inject(ThemeService);
    theme.setChoice('dark');

    theme.setChoice('system');

    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });
});
