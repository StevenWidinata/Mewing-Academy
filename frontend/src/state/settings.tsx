import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Lang } from '../../../shared/types';
import { t, type StringKey } from '../i18n/strings';
import type { FurId, ItemId } from './rewards';
import { BREAK_CHOICES, type BreakMinutes } from '../lib/breakTime';
import { HOLD_SPEEDS, type HoldSpeed } from './holdSpeed';
import { ROUND_SIZES, type RoundSize } from './roundSize';
import { setSfxVolume } from '../lib/sound';
import { SPEECH_RATES, setSpeechRate, type SpeechRate } from '../lib/speak';
import { cleanSaved } from './progressShape';

export type ThemeId = 'sky' | 'night' | 'mint' | 'sunset';
const THEME_IDS: readonly ThemeId[] = ['sky', 'night', 'mint', 'sunset'];
export type TextSize = 'normal' | 'large' | 'xlarge';
const TEXT_SIZES: readonly TextSize[] = ['normal', 'large', 'xlarge'];

export interface Settings {
  lang: Lang;
  theme: ThemeId;
  highContrast: boolean;
  reduceMotion: boolean;
  readableFont: boolean;
  textSize: TextSize;
  sound: boolean;
  /** Sound effects volume, 0..1. */
  sfxVolume: number;
  autoRead: boolean;
  /** Read menu items and buttons aloud when they are pointed at or focused. */
  readUi: boolean;
  /** How fast questions are read aloud. */
  speechRate: SpeechRate;
  /** 8-bit background music (off by default). */
  music: boolean;
  /** 0..1 */
  musicVolume: number;
  /** Pixel paw cursor with paw-print trail. */
  pawCursor: boolean;
  mewyFur: FurId;
  mewyItem: ItemId | null;
  /** Questions per Hand Quiz round. */
  roundSize: RoundSize;
  /** The first-time "show 1, 2, 3, 4 fingers" camera practice was finished or skipped. */
  cameraTutorialDone: boolean;
  /** Fight a boss during Hand Quiz rounds. */
  bossBattles: boolean;
  /** Show the 💡 hint button in quizzes. */
  hints: boolean;
  /** Color-blind helper: a letter on every color square and colored shape. */
  colorLetters: boolean;
  /** Ask "Leave this round?" before leaving a half-done quiz round. */
  confirmLeave: boolean;
  /** How long to hold fingers still before the answer counts. */
  holdSpeed: HoldSpeed;
  /** Parent-set stretch break after this many minutes of play (0 = off). */
  breakMinutes: BreakMinutes;
}

const DEFAULTS: Settings = {
  lang: 'en',
  theme: 'sky',
  highContrast: false,
  reduceMotion: false,
  readableFont: false,
  textSize: 'normal',
  sound: true,
  sfxVolume: 1,
  autoRead: false,
  readUi: false,
  speechRate: 'normal',
  music: false,
  musicVolume: 0.4,
  pawCursor: true,
  mewyFur: 'yellow',
  mewyItem: null,
  roundSize: 5,
  cameraTutorialDone: false,
  holdSpeed: 'normal',
  bossBattles: true,
  hints: true,
  colorLetters: false,
  confirmLeave: true,
  breakMinutes: 0,
};

const KEY = 'mewing.settings.v1';

/** Newer on/off settings: a broken stored value falls back to the default. */
const BOOL_KEYS = ['bossBattles', 'hints', 'colorLetters', 'confirmLeave', 'readUi'] as const satisfies readonly (keyof Settings)[];

/** A stored 0..1 volume, or the default if it is missing or broken. */
function volume(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : fallback;
}

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      // fingerMode was removed (count mode only); drop it from old saves.
      // Every field must have the right type (a backup file can hold anything).
      const { fingerMode: _removed, ...saved } = cleanSaved(JSON.parse(raw), DEFAULTS) as Partial<Settings> & { fingerMode?: unknown };
      const merged = { ...DEFAULTS, ...saved };
      if (merged.lang !== 'en' && merged.lang !== 'id') merged.lang = DEFAULTS.lang;
      if (!TEXT_SIZES.includes(merged.textSize)) merged.textSize = DEFAULTS.textSize;
      // The Purple Night theme was removed: old saves move to Sky Blue.
      if (!THEME_IDS.includes(merged.theme)) merged.theme = DEFAULTS.theme;
      if (!ROUND_SIZES.includes(merged.roundSize)) merged.roundSize = DEFAULTS.roundSize;
      if (!HOLD_SPEEDS.includes(merged.holdSpeed)) merged.holdSpeed = DEFAULTS.holdSpeed;
      if (!BREAK_CHOICES.includes(merged.breakMinutes)) merged.breakMinutes = DEFAULTS.breakMinutes;
      merged.sfxVolume = volume(merged.sfxVolume, DEFAULTS.sfxVolume);
      merged.musicVolume = volume(merged.musicVolume, DEFAULTS.musicVolume);
      if (!SPEECH_RATES.includes(merged.speechRate)) merged.speechRate = DEFAULTS.speechRate;
      for (const k of BOOL_KEYS) if (typeof merged[k] !== 'boolean') merged[k] = DEFAULTS[k];
      return merged;
    }
  } catch {
    /* ignore corrupt storage */
  }
  return firstVisit();
}

/** Defaults, respecting the OS "reduce motion" preference. */
function firstVisit(): Settings {
  const prefersReduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return { ...DEFAULTS, reduceMotion: prefersReduced };
}

/**
 * "Restore defaults": resets the preferences on the Settings page. Keeps the
 * language, what Mewy is wearing, the finished camera practice, and the
 * settings a grown-up set in the PIN-locked corner.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function restoredDefaults(prev: Settings): Settings {
  return {
    ...firstVisit(),
    lang: prev.lang,
    mewyFur: prev.mewyFur,
    mewyItem: prev.mewyItem,
    cameraTutorialDone: prev.cameraTutorialDone,
    roundSize: prev.roundSize,
    breakMinutes: prev.breakMinutes,
  };
}

interface Ctx {
  settings: Settings;
  set: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  /** Puts the Settings page back to normal (see restoredDefaults). */
  resetSettings: () => void;
  tr: (key: StringKey) => string;
}

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(load);

  const set = useCallback<Ctx['set']>((key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(settings));
    } catch (err) {
      // Full or blocked storage: keep playing with the settings in memory.
      console.warn('[settings] could not save:', err);
    }
    const root = document.documentElement;
    root.lang = settings.lang;
    root.dataset.theme = settings.theme;
    root.dataset.contrast = settings.highContrast ? 'high' : 'normal';
    root.dataset.motion = settings.reduceMotion ? 'reduced' : 'full';
    root.dataset.font = settings.readableFont ? 'readable' : 'pixel';
    root.dataset.textSize = settings.textSize;
    setSfxVolume(settings.sfxVolume);
    setSpeechRate(settings.speechRate);
  }, [settings]);

  const resetSettings = useCallback(() => setSettings(restoredDefaults), []);

  const tr = useCallback((key: StringKey) => t(key, settings.lang), [settings.lang]);

  const value = useMemo<Ctx>(() => ({ settings, set, resetSettings, tr }), [settings, set, resetSettings, tr]);
  return <SettingsContext value={value}>{children}</SettingsContext>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSettings(): Ctx {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
