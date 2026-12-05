import { describe, expect, it } from 'vitest';
import { makeMemoryRound } from '../../shared/memory';
import { getQuestions, QUIZ_TOPICS } from '../../shared/questions';
import { COLORS, type Difficulty, type Question } from '../../shared/types';

const LEVELS: Difficulty[] = [1, 2, 3];
const many = (topic: (typeof QUIZ_TOPICS)[number], d: Difficulty, n = 300) => getQuestions(topic, d, n);
const answer = (q: Question) => q.choices[q.answer];

describe('question answers match their pictures', () => {
  it('"which group has more/fewer" names the right group by count and color', () => {
    for (const d of [2, 3] as Difficulty[]) {
      for (const q of many('counting', d).filter((x) => /MORE|FEWER/.test(x.prompt.en))) {
        const groups = q.visual!;
        expect(groups).toHaveLength(2);
        const want = q.prompt.en.includes('MORE')
          ? groups.reduce((a, b) => (b.count > a.count ? b : a))
          : groups.reduce((a, b) => (b.count < a.count ? b : a));
        for (const c of q.choices) {
          // Every choice's number, color swatch and color word belong to the same group.
          const g = groups.find((x) => x.color === c.color)!;
          expect(g, q.prompt.en).toBeDefined();
          expect(c.label.en).toBe(`${g.count} (${COLORS[g.color].name.en.toLowerCase()})`);
        }
        expect(answer(q).color).toBe(want.color);
      }
    }
  });

  it('"how many" answers the number of things shown', () => {
    for (const d of LEVELS) {
      for (const q of many('counting', d).filter((x) => x.prompt.en.startsWith('How many'))) {
        expect(Number(answer(q).label.en)).toBe(q.visual![0].count);
      }
    }
  });

  it('"what color is this" answers the color shown', () => {
    for (const d of [1, 2] as Difficulty[]) {
      for (const q of many('colors', d).filter((x) => x.prompt.en.startsWith('What color is this'))) {
        expect(answer(q).color).toBe(q.visual![0].color);
      }
    }
  });

  it('math pictures add up to the answer', () => {
    for (const d of [1, 2] as Difficulty[]) {
      for (const q of many('math', d).filter((x) => x.visual)) {
        const [a, b] = q.visual!;
        const r = Number(answer(q).label.en);
        expect(q.prompt.en.includes('-') ? a.count : a.count + b.count).toBe(r);
      }
    }
  });

  it('every choice in a color question shows its own swatch', () => {
    for (const d of LEVELS) {
      for (const q of [...many('colors', d), ...many('patterns', d)]) {
        for (const c of q.choices.filter((x) => x.color)) {
          expect(c.label.en).toBe(COLORS[c.color!].name.en);
        }
      }
    }
  });
});

describe('memory rounds stay consistent', () => {
  it('count and color answers match the scene every time', () => {
    for (let i = 0; i < 200; i++) {
      for (const level of LEVELS) {
        const r = makeMemoryRound(level);
        const [countQ, colorQ] = r.questions;
        expect(Number(answer(countQ).label.en)).toBe(r.scene[0].count);
        expect(answer(colorQ).color).toBe(r.scene[r.scene.length - 1].color);
      }
    }
  });
});
