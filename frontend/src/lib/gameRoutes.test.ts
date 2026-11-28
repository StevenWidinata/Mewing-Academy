import { describe, expect, it } from 'vitest';
import { isGameRoute } from './gameRoutes';

describe('focus mode pages', () => {
  it('covers the games', () => {
    for (const p of ['/quiz', '/memory', '/daily', '/quiz/anything']) expect(isGameRoute(p)).toBe(true);
  });

  it('leaves the other pages alone', () => {
    for (const p of ['/', '/lessons', '/closet', '/quizzes', '/settings']) expect(isGameRoute(p)).toBe(false);
  });
});
