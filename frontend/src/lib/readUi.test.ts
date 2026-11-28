import { describe, expect, it } from 'vitest';
import { speakableFrom, spokenLabel } from './readUi';

describe('read menus and buttons aloud', () => {
  it('uses the visible text without emoji or extra spaces', () => {
    expect(spokenLabel(null, '✋   Hand\n   Quiz')).toBe('Hand Quiz');
    expect(spokenLabel(null, '🎮 Play ')).toBe('Play');
  });

  it('prefers the aria-label of icon-only buttons', () => {
    expect(spokenLabel('Menu', '☰')).toBe('Menu');
  });

  it('falls back to the tooltip, then to nothing', () => {
    expect(spokenLabel(null, '🔊', 'Read aloud')).toBe('Read aloud');
    expect(spokenLabel(null, '✕')).toBe('✕');
    expect(spokenLabel(null, '⭐')).toBe('');
  });

  it('keeps very long labels short', () => {
    expect(spokenLabel(null, 'a'.repeat(300))).toHaveLength(120);
  });

  it('ignores things that are not elements', () => {
    expect(speakableFrom(null)).toBeNull();
  });
});
