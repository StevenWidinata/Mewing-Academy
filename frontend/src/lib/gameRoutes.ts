/**
 * Pages where a child is in the middle of a game. The moving background and
 * the corner Mewy are hidden there so nothing competes with the question.
 */
const GAME_ROUTES = ['/quiz', '/memory', '/daily'];

export function isGameRoute(pathname: string): boolean {
  return GAME_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`) || pathname.startsWith(`${r}?`));
}
