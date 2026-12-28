import { describe, expect, it } from 'vitest';
import { cleanSaved } from './progressShape';

const DEFAULTS = { stars: 0, lastPlayed: null as string | null, sessions: [] as unknown[], mistakes: [] as unknown[], byTopic: {}, bag: {}, playDays: [] as string[], sound: true };

const question = { id: 'q1', topic: 'math', difficulty: 1, prompt: { en: '1+1', id: '1+1' }, choices: [{ label: { en: '2', id: '2' } }, { label: { en: '3', id: '3' } }], answer: 0 };
const session = { at: '2026-12-01T10:00:00.000Z', mode: 'quiz', difficulty: 1, correct: 3, total: 5, byHand: 0, topics: {} };

describe('cleanSaved', () => {
  it('keeps a good save as it is', () => {
    const good = { stars: 12, lastPlayed: '2026-12-01', sessions: [session], mistakes: [question], byTopic: { math: { correct: 1, total: 2 } }, bag: { math: 2 }, playDays: ['2026-12-01'], sound: false };
    expect(cleanSaved(good, DEFAULTS)).toEqual(good);
  });

  it('drops fields with the wrong type so their defaults apply', () => {
    const out = cleanSaved({ stars: '5', lastPlayed: 7, sessions: null, sound: 'yes', byTopic: [] }, DEFAULTS);
    expect(out).toEqual({});
  });

  it('rejects numbers that are negative or not finite', () => {
    expect(cleanSaved({ stars: -3 }, DEFAULTS)).toEqual({});
    expect(cleanSaved({ stars: Number.NaN }, DEFAULTS)).toEqual({});
  });

  it('filters broken list entries but keeps the good ones', () => {
    const out = cleanSaved(
      { sessions: [session, { at: 'not a date', correct: 1, total: 1, topics: {} }, 'junk'], mistakes: [question, { topic: 'math', prompt: 'hi' }, { ...question, answer: 9 }], playDays: ['2026-12-01', 4] },
      DEFAULTS,
    );
    expect(out.sessions).toEqual([session]);
    expect(out.mistakes).toEqual([question]);
    expect(out.playDays).toEqual(['2026-12-01']);
  });

  it('filters broken record entries', () => {
    const out = cleanSaved({ byTopic: { math: { correct: 1, total: 2 }, colors: { correct: 'x', total: 1 } }, bag: { math: 2, colors: -1, shapes: '3' } }, DEFAULTS);
    expect(out.byTopic).toEqual({ math: { correct: 1, total: 2 } });
    expect(out.bag).toEqual({ math: 2 });
  });

  it('keeps unknown fields from newer versions, and ignores non-objects', () => {
    expect(cleanSaved({ future: [1] }, DEFAULTS)).toEqual({ future: [1] });
    expect(cleanSaved(null, DEFAULTS)).toEqual({});
    expect(cleanSaved([1, 2], DEFAULTS)).toEqual({});
    expect(cleanSaved('text', DEFAULTS)).toEqual({});
  });
});
