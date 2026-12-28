import { useSyncExternalStore } from 'react';
import type { Question, TopicId } from '../../../shared/types';
import { addToBag, itemsForSession, welcomeGift, type Bag } from '../lib/bag';
import { addLevelStars, levelStarsFrom, type LevelStars } from '../lib/levelStars';
import { addMistake, removeMistake } from '../lib/mistakes';
import { MAX_SESSIONS, type SessionLog } from '../lib/sessions';
import { timeSticker, withEarnedStickers, type StickerId } from '../lib/stickers';
import { giftsDue, passedGifts } from '../lib/streakGifts';
import { addPlayDay, localDay, nextStreak } from '../lib/weekly';
import { cleanSaved } from './progressShape';
import { HAND_BONUS_EVERY, canAfford, legacyOwned, payFrom, priceOf, unlockKeys, withBuyHints } from './rewards';

export interface Progress {
  stars: number;
  byTopic: Partial<Record<TopicId, { correct: number; total: number }>>;
  lastPlayed: string | null; // YYYY-MM-DD
  streak: number;
  lastDaily: string | null; // YYYY-MM-DD of the last finished Daily Challenge
  /** Finished rounds, newest last (for the parent dashboard). */
  sessions: SessionLog[];
  /** Missed questions to practise again in "Fix my mistakes" (oldest first). */
  mistakes: Question[];
  /** Right answers given with the camera (Hand Hero). */
  handAnswers: number;
  /** World map: levels cleared with 80%+ per topic. */
  levelStars: LevelStars;
  /** Days with at least one answer (newest last), for the weekly goal. */
  playDays: string[];
  /** Monday of the week whose streak shield was used. */
  shieldWeek: string | null;
  /** Sticker book achievements earned, in order. */
  stickers: StickerId[];
  /** Items earned by finishing rounds, spent in the closet shop. */
  bag: Bag;
  /** Bought (or, from old saves, already unlocked) shop keys: `item:<id>`, `fur:<id>`. */
  owned: string[];
  /** Shop keys whose "you can buy" pop-up was already shown. */
  buyHints: string[];
  /** Badge counters: mistakes fixed, lessons finished, questions asked, things bought. */
  fixedCount: number;
  lessonsDone: string[];
  tutorQuestions: number;
  purchases: number;
  /** Longest day streak ever: Mewy's growth stage never goes back down. */
  bestStreak: number;
  /** Streak milestones (days) whose Golden Ticket gift was given. */
  streakGifts: number[];
}

const KEY = 'mewing.progress.v1';
const EMPTY: Progress = { stars: 0, byTopic: {}, lastPlayed: null, streak: 0, lastDaily: null, sessions: [], mistakes: [], handAnswers: 0, levelStars: {}, playDays: [], shieldWeek: null, stickers: [], bag: {}, owned: [], buyHints: [], fixedCount: 0, lessonsDone: [], tutorQuestions: 0, purchases: 0, bestStreak: 0, streakGifts: [] };

/** Set when an older save got its one-time welcome gift on this load (shown as a pop-up). */
let gotWelcomeGift = false;

function read(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const saved = cleanSaved(JSON.parse(raw), EMPTY);
      const merged = { ...EMPTY, ...saved };
      // Saves from before level stars existed: rebuild them from the history.
      if (!saved.levelStars) merged.levelStars = levelStarsFrom(merged.sessions);
      // ...and play days for the weekly goal.
      if (!saved.playDays) {
        merged.playDays = merged.sessions.reduce<string[]>((days, s) => addPlayDay(days, localDay(new Date(s.at))), []);
        if (merged.lastPlayed) merged.playDays = addPlayDay(merged.playDays, merged.lastPlayed);
      }
      // ...and stickers already earned (quietly, without a pop-up for each).
      if (!saved.stickers) merged.stickers = withEarnedStickers({ ...merged, stickers: [] });
      // ...and a welcome gift of bag items for play from before the shop existed.
      if (!saved.bag) {
        merged.bag = welcomeGift(merged.byTopic, merged.sessions.filter((s) => s.mode === 'daily').length);
        gotWelcomeGift = Object.keys(merged.bag).length > 0;
      }
      // Shop: keep everything the old free rules had unlocked, without pop-ups.
      if (!saved.owned) merged.owned = legacyOwned(merged);
      merged.bestStreak = Math.max(saved.bestStreak ?? 0, merged.streak);
      // ...and streak gifts: milestones already passed count as given.
      if (!saved.streakGifts) merged.streakGifts = passedGifts(merged.bestStreak);
      if (!saved.buyHints) merged.buyHints = withBuyHints({ ...merged, buyHints: [] });
      return merged;
    }
  } catch {
    /* ignore */
  }
  return EMPTY;
}

let current = read();
const listeners = new Set<() => void>();

// Queue of newly earned rewards, shown one by one as pop-ups.
let toasts: string[] = gotWelcomeGift ? ['welcome:gift'] : [];
if (gotWelcomeGift) save(current);
const toastListeners = new Set<() => void>();

/** Saves without throwing: a full or blocked storage must not break the game in progress. */
function save(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch (err) {
    console.warn('[progress] could not save:', err);
  }
}

function write(raw: Progress) {
  const next = { ...raw, stickers: withEarnedStickers(raw), buyHints: withBuyHints(raw) };
  const before = new Set(unlockKeys(current));
  current = next;
  save(next);
  listeners.forEach((l) => l());
  const fresh = unlockKeys(next).filter((k) => !before.has(k));
  if (fresh.length) {
    toasts = [...toasts, ...fresh];
    toastListeners.forEach((l) => l());
  }
}

/** Today on the child's own calendar (not UTC), so a new day starts at their midnight. */
export const today = () => localDay(new Date());

export function recordAnswer(topic: TopicId, correct: boolean, byHand = false) {
  const prev = current;
  // Hand Hero: every HAND_BONUS_EVERY right camera answers earn 1 bonus star.
  const handAnswers = prev.handAnswers + (correct && byHand ? 1 : 0);
  const handBonus = handAnswers > prev.handAnswers && handAnswers % HAND_BONUS_EVERY === 0 ? 1 : 0;
  const topicStats = prev.byTopic[topic] ?? { correct: 0, total: 0 };
  const now = today();
  // Saves from before local days could hold a UTC day that is "tomorrow" here
  // (in the evening west of UTC): count that as today, not as a broken streak.
  const { streak, shieldWeek } = nextStreak(prev.lastPlayed && prev.lastPlayed > now ? { ...prev, lastPlayed: now } : prev, now);
  // Streak gifts: Golden Tickets the first time each milestone is reached.
  const gifts = giftsDue(streak, prev.streakGifts);
  const giftTickets = gifts.reduce((n, g) => n + g.tickets, 0);
  write({
    ...prev,
    bag: giftTickets ? addToBag(prev.bag, { ticket: giftTickets }) : prev.bag,
    streakGifts: gifts.length ? [...prev.streakGifts, ...gifts.map((g) => g.days)] : prev.streakGifts,
    stars: prev.stars + (correct ? 1 : 0) + handBonus,
    handAnswers,
    byTopic: { ...prev.byTopic, [topic]: { correct: topicStats.correct + (correct ? 1 : 0), total: topicStats.total + 1 } },
    lastPlayed: now,
    streak,
    bestStreak: Math.max(prev.bestStreak, streak),
    shieldWeek,
    playDays: addPlayDay(prev.playDays, now),
  });
}

/** Saves a finished round (keeps the newest MAX_SESSIONS) and returns the bag items it earned. */
export function recordSession(session: Omit<SessionLog, 'at'>): Bag {
  if (!session.total) return {};
  const entry: SessionLog = { ...session, at: new Date().toISOString() };
  const loot = itemsForSession(entry);
  const timed = timeSticker(new Date().getHours());
  write({
    ...current,
    sessions: [...current.sessions, entry].slice(-MAX_SESSIONS),
    levelStars: addLevelStars(current.levelStars, entry),
    bag: addToBag(current.bag, loot),
    stickers: timed && !current.stickers.includes(timed) ? [...current.stickers, timed] : current.stickers,
  });
  return loot;
}

/** Wrong answers are kept to practise later; a right answer clears that question. */
export function trackMistake(q: Question, correct: boolean) {
  const next = correct ? removeMistake(current.mistakes, q) : addMistake(current.mistakes, q);
  if (next !== current.mistakes) write({ ...current, mistakes: next, fixedCount: current.fixedCount + (correct ? 1 : 0) });
}

/** Stickers earned by an event rather than by saved progress (e.g. beating the boss). */
export function earnSticker(id: StickerId) {
  if (current.stickers.includes(id)) return;
  write({ ...current, stickers: [...current.stickers, id] });
}

/** Buys a shop key with bag items. Returns false if it is owned already or not affordable. */
export function buy(key: string): boolean {
  const price = priceOf(key);
  if (current.owned.includes(key) || !canAfford(current.bag, price)) return false;
  write({ ...current, bag: payFrom(current.bag, price), owned: [...current.owned, key], purchases: current.purchases + 1 });
  return true;
}

/** A lesson module was played to its last page. */
export function finishLesson(id: string) {
  if (!current.lessonsDone.includes(id)) write({ ...current, lessonsDone: [...current.lessonsDone, id] });
}

/** Counts questions asked to Mewy (Curious Cat). */
export function noteTutorQuestion() {
  write({ ...current, tutorQuestions: current.tutorQuestions + 1 });
}

export const DAILY_BONUS = 2;

/** Marks today's Daily Challenge as done. Bonus stars only once per day. */
export function completeDaily(): boolean {
  if (current.lastDaily === today()) return false;
  write({ ...current, stars: current.stars + DAILY_BONUS, lastDaily: today() });
  return true;
}

export function resetProgress() {
  write(EMPTY);
}

export function dismissToast() {
  toasts = toasts.slice(1);
  toastListeners.forEach((l) => l());
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};
const subscribeToasts = (cb: () => void) => {
  toastListeners.add(cb);
  return () => {
    toastListeners.delete(cb);
  };
};

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, () => current);
}

export function useToasts(): string[] {
  return useSyncExternalStore(subscribeToasts, () => toasts);
}
