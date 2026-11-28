import { useEffect } from 'react';
import { labelFor, speakableFrom } from '../lib/readUi';
import { canSpeak, speak } from '../lib/speak';
import { useSettings } from '../state/settings';

/** How long the mouse must rest on a button before Mewy says its name. */
const HOVER_DELAY_MS = 350;
/** The same button is not repeated if it is touched again this soon. */
const REPEAT_GAP_MS = 1500;

/**
 * When "Read menus and buttons aloud" is on, says the name of a menu item or
 * button when a child points at it (mouse), touches it, or moves to it with
 * the keyboard. Helps children who cannot read the labels yet.
 */
export function ReadUiAloud() {
  const { settings } = useSettings();
  const { readUi, lang } = settings;

  useEffect(() => {
    if (!readUi || !canSpeak) return;
    let timer = 0;
    let last: HTMLElement | null = null;
    let lastAt = 0;

    const say = (el: HTMLElement) => {
      const now = Date.now();
      if (el === last && now - lastAt < REPEAT_GAP_MS) return;
      const text = labelFor(el);
      if (!text) return;
      last = el;
      lastAt = now;
      speak(text, lang);
    };

    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const el = speakableFrom(e.target);
      window.clearTimeout(timer);
      if (el) timer = window.setTimeout(() => say(el), HOVER_DELAY_MS);
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      const el = speakableFrom(e.target);
      if (el) say(el);
    };
    const onFocus = (e: FocusEvent) => {
      const el = speakableFrom(e.target);
      // Only keyboard focus; a mouse click already spoke on hover.
      if (el && el.matches(':focus-visible')) say(el);
    };

    document.addEventListener('pointerover', onOver);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('focusin', onFocus);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('focusin', onFocus);
    };
  }, [readUi, lang]);

  return null;
}
