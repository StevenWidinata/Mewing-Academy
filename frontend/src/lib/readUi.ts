/**
 * "Read menus and buttons aloud": finds what a child is pointing at and the
 * words to say for it.
 */

/** Things a child can press, open or pick. */
export const SPEAKABLE = 'a[href],button,[role="button"],[role="menuitem"],[role="tab"],[role="switch"],summary,select';

const SPACES = /\s+/g;
const EMOJI = /\p{Extended_Pictographic}|\uFE0F/gu;
const MAX_CHARS = 120;

/** The clickable element under `target`, unless it (or a parent) opts out with data-no-read. */
export function speakableFrom(target: EventTarget | null): HTMLElement | null {
  if (typeof Element === 'undefined' || !(target instanceof Element)) return null;
  const el = target.closest<HTMLElement>(SPEAKABLE);
  if (!el || el.closest('[data-no-read]')) return null;
  return el;
}

/**
 * The words to say: the aria-label first (icon-only buttons like ☰), then the
 * visible text, then the tooltip. Emoji and extra spaces are dropped.
 */
export function spokenLabel(ariaLabel: string | null, text: string | null, title: string | null = null): string {
  const tidy = (s: string | null) => (s ?? '').replace(EMOJI, ' ').replace(SPACES, ' ').trim();
  const clean = tidy(ariaLabel) || tidy(text) || tidy(title);
  return clean.length > MAX_CHARS ? `${clean.slice(0, MAX_CHARS - 1)}…` : clean;
}

export function labelFor(el: HTMLElement): string {
  return spokenLabel(el.getAttribute('aria-label'), el.textContent, el.getAttribute('title'));
}
