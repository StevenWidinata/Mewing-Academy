/**
 * Checks saved progress field by field before it is used. Storage can hold
 * anything: an old save, a hand-edited backup file, a half-written value.
 * A field with the wrong type is dropped so its default (or its migration
 * from older saves) applies, instead of crashing a page or adding a star to a
 * string ("5" + 1 = "51"). Pure, so it is unit tested.
 */

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const isText = (v: unknown) => isObj(v) && typeof v.en === 'string' && typeof v.id === 'string';

/** A missed question good enough to show again in "Fix my mistakes". */
function isQuestion(v: unknown): boolean {
  if (!isObj(v) || typeof v.topic !== 'string' || !isText(v.prompt) || !Array.isArray(v.choices) || typeof v.answer !== 'number') return false;
  return v.choices.length > 0 && v.choices.every((c) => isObj(c) && isText(c.label)) && v.answer >= 0 && v.answer < v.choices.length;
}

function isSession(v: unknown): boolean {
  return isObj(v) && typeof v.at === 'string' && !Number.isNaN(Date.parse(v.at)) && isCount(v.correct) && isCount(v.total) && isObj(v.topics);
}

/** Keeps only the entries of a record whose values pass `ok`. */
function recordOf(v: unknown, ok: (x: unknown) => boolean): Obj | undefined {
  if (!isObj(v)) return undefined;
  const out: Obj = {};
  for (const [k, x] of Object.entries(v)) if (ok(x)) out[k] = x;
  return out;
}

const tally = (x: unknown) => isObj(x) && isCount(x.correct) && isCount(x.total);
const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : undefined);

/** Per-field checks for fields that need more than "same type as the default". */
const DEEP: Record<string, (v: unknown) => unknown> = {
  byTopic: (v) => recordOf(v, tally),
  bag: (v) => recordOf(v, isCount),
  levelStars: (v) => recordOf(v, (x) => Array.isArray(x) && x.every((d) => d === 1 || d === 2 || d === 3)),
  sessions: (v) => (Array.isArray(v) ? v.filter(isSession) : undefined),
  mistakes: (v) => (Array.isArray(v) ? v.filter(isQuestion) : undefined),
  playDays: strings,
  stickers: strings,
  owned: strings,
  buyHints: strings,
  lessonsDone: strings,
  streakGifts: (v) => (Array.isArray(v) ? v.filter(isCount) : undefined),
};

/**
 * The fields of `raw` that match the type of the same field in `defaults`.
 * Fields whose default is null accept a string or null. Unknown fields are
 * kept as they are (a newer version may have written them).
 */
export function cleanSaved<T extends object>(raw: unknown, defaults: T): Partial<T> {
  if (!isObj(raw)) return {};
  const out: Obj = { ...raw };
  for (const [key, def] of Object.entries(defaults)) {
    if (!(key in raw)) continue;
    const v = raw[key];
    let clean: unknown;
    if (key in DEEP) clean = DEEP[key](v);
    else if (def === null) clean = v === null || typeof v === 'string' ? v : undefined;
    else if (typeof def === 'number') clean = isCount(v) ? v : undefined;
    else if (typeof def === 'string' || typeof def === 'boolean') clean = typeof v === typeof def ? v : undefined;
    else if (Array.isArray(def)) clean = Array.isArray(v) ? v : undefined;
    else clean = isObj(v) ? v : undefined;
    if (clean === undefined) delete out[key];
    else out[key] = clean;
  }
  return out as Partial<T>;
}
