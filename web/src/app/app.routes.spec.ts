import { Type } from '@angular/core';

import { routes } from './app.routes';
import { MyLinks } from './features/my-links/my-links';
import { Shorten } from './features/shorten/shorten';
import { Stats } from './features/stats/stats';

describe('routes', () => {
  it.each<[string, Type<unknown>]>([
    ['', Shorten],
    ['mis-links', MyLinks],
    ['stats/:code', Stats],
  ])('lazily loads the page for "%s"', async (path, page) => {
    const route = routes.find((candidate) => candidate.path === path);

    const loaded = await route?.loadComponent?.();

    expect(loaded).toBe(page);
  });
});
