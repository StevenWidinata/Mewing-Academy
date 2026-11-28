import { describe, expect, it } from 'vitest';
import { hashUrlFor } from './deepLink';

describe('links without the #', () => {
  it('turns /quiz into /#/quiz (Vercel, base /)', () => {
    expect(hashUrlFor('/quiz', '', '', '/')).toBe('/#/quiz');
    expect(hashUrlFor('/lessons/colors/', '?x=1', '', '/')).toBe('/#/lessons/colors?x=1');
  });

  it('keeps the repo folder on GitHub Pages', () => {
    expect(hashUrlFor('/Mewing-Academy/about', '', '', '/Mewing-Academy/')).toBe('/Mewing-Academy/#/about');
  });

  it('leaves normal addresses alone', () => {
    expect(hashUrlFor('/', '', '', '/')).toBeNull();
    expect(hashUrlFor('/', '', '#/quiz', '/')).toBeNull();
    expect(hashUrlFor('/index.html', '', '', '/')).toBeNull();
    expect(hashUrlFor('/Mewing-Academy/', '', '', '/Mewing-Academy/')).toBeNull();
    expect(hashUrlFor('/other-site/x', '', '', '/Mewing-Academy/')).toBeNull();
  });
});
