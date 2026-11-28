/**
 * The app uses hash links (/#/quiz) so it works on static hosting. A shared or
 * typed link without the hash (/quiz) used to show a "404 not found" page.
 * The host now serves index.html for it, and this turns it into the hash link
 * so the child lands on the page they wanted.
 *
 * Returns the URL to go to, or null when the address is already fine.
 */
export function hashUrlFor(pathname: string, search: string, hash: string, base: string): string | null {
  if (hash) return null;
  const root = base.endsWith('/') ? base : `${base}/`;
  if (!pathname.startsWith(root)) return null;
  const rest = pathname.slice(root.length).replace(/\/+$/, '');
  if (!rest || rest === 'index.html' || rest === '404.html') return null;
  return `${root}#/${rest}${search}`;
}
