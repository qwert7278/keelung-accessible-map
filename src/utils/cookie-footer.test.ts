import { describe, expect, it, vi } from 'vitest';
import { cookieFooterTarget, hideCookieSettings } from './cookie-footer';

describe('Cookie footer target routing', () => {
  for (const name of ['homepage link group', 'static information navigation']) {
    it(`prefers ${name} over the footer itself`, () => {
      const nav = { id: name } as unknown as Element;
      const footer = { id: 'footer' } as unknown as Element;
      const querySelector = vi.fn((selector: string) => selector.includes('nav') ? nav : footer);
      expect(cookieFooterTarget({ querySelector })).toBe(nav);
      expect(querySelector).toHaveBeenCalledTimes(1);
    });
  }
  it('falls back to the compact map footer when no navigation exists', () => {
    const footer = { id: 'map-footer' } as unknown as Element;
    const querySelector = vi.fn((selector: string) => selector === 'footer.site-footer' ? footer : null);
    expect(cookieFooterTarget({ querySelector })).toBe(footer);
  });
  it('allows a footer to mount after initial rendering', () => {
    const footer = { id: 'late-footer' } as unknown as Element;
    const querySelector = vi.fn< Document['querySelector'] >().mockReturnValue(null);
    expect(cookieFooterTarget({ querySelector })).toBeNull();
    querySelector.mockImplementation(selector => selector === 'footer.site-footer' ? footer : null);
    expect(cookieFooterTarget({ querySelector })).toBe(footer);
  });
  it('keeps settings hidden on admin, including its trailing slash', () => {
    expect(hideCookieSettings('/admin')).toBe(true);
    expect(hideCookieSettings('/admin/')).toBe(true);
  });
  it('keeps settings available on homepage, map and information pages', () => {
    for (const path of ['/', '/map', '/privacy', '/about', '/terms', '/how-to']) expect(hideCookieSettings(path)).toBe(false);
  });
});
