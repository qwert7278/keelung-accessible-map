/** Prefer the footer link group; the map has a compact footer without a nav. */
export function cookieFooterTarget(root: Pick<Document, 'querySelector'>): Element | null {
  return root.querySelector('footer.site-footer .footer-legal, footer.foot nav')
    || root.querySelector('footer.site-footer');
}
export function hideCookieSettings(pathname: string): boolean {
  return pathname.replace(/\/$/, '') === '/admin';
}
