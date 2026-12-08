import type { Lang } from '../../../shared/types';

/**
 * Kritik & Saran: the feedback box sends what people write into a Google Form,
 * and the form saves every answer in the team's Google Sheet. The site has no
 * server of its own, so this is the only place the text goes.
 *
 * The values below come from scripts/google-form.gs (the block it logs after
 * running). They are public IDs, not secrets: anyone can open a Google Form.
 */
export const FEEDBACK_FORM = {
  /** Where the box posts to: .../formResponse of the "Kritik & Saran dari Website" form. */
  responseUrl: '',
  entries: { kritik: '', saran: '', source: '', lang: '' },
  /** The full questionnaire, linked from the feedback page. */
  surveyUrl: '',
};

/** Longest text accepted in each box. */
export const FEEDBACK_MAX = 1000;

const DRAFT_KEY = 'mewing.feedbackDraft';

export interface FeedbackDraft {
  kritik: string;
  saran: string;
}

export type FeedbackSource = 'website' | 'app';

type FormConfig = typeof FEEDBACK_FORM;

export function isFeedbackReady(form: FormConfig = FEEDBACK_FORM): boolean {
  return Boolean(form.responseUrl) && Object.values(form.entries).every(Boolean);
}

/** True when at least one box has something in it. */
export function hasFeedback(d: FeedbackDraft): boolean {
  return Boolean(d.kritik.trim() || d.saran.trim());
}

/** The form fields Google expects: entry.NNNN=value. Text is trimmed and cut to FEEDBACK_MAX. */
export function feedbackBody(d: FeedbackDraft, source: FeedbackSource, lang: Lang, form: FormConfig = FEEDBACK_FORM) {
  const clip = (s: string) => s.trim().slice(0, FEEDBACK_MAX);
  const body = new URLSearchParams();
  body.set(form.entries.kritik, clip(d.kritik));
  body.set(form.entries.saran, clip(d.saran));
  body.set(form.entries.source, source === 'app' ? 'Aplikasi (di-install)' : 'Website');
  body.set(form.entries.lang, lang);
  return body;
}

/** Opened from the installed app (its own window) or from a browser tab. */
export function feedbackSource(): FeedbackSource {
  return typeof window !== 'undefined' && window.matchMedia?.('(display-mode: standalone)').matches ? 'app' : 'website';
}

/**
 * Sends the feedback. Google does not allow reading the reply from another
 * site (no-cors), so success means "the request left the device". A missing
 * connection throws, and the caller keeps the text so nothing is lost.
 */
export async function sendFeedback(d: FeedbackDraft, lang: Lang): Promise<void> {
  if (!isFeedbackReady()) throw new Error('Feedback form is not set up');
  if (!hasFeedback(d)) throw new Error('Nothing to send');
  await fetch(FEEDBACK_FORM.responseUrl, {
    method: 'POST',
    mode: 'no-cors',
    body: feedbackBody(d, feedbackSource(), lang),
  });
}

export function loadDraft(): FeedbackDraft {
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null') as Partial<FeedbackDraft> | null;
    return {
      kritik: typeof saved?.kritik === 'string' ? saved.kritik : '',
      saran: typeof saved?.saran === 'string' ? saved.saran : '',
    };
  } catch {
    return { kritik: '', saran: '' };
  }
}

/** Keeps unsent text on this device, so a closed tab or lost connection loses nothing. */
export function saveDraft(d: FeedbackDraft) {
  try {
    if (hasFeedback(d)) localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
    else localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Storage blocked (private mode): the text just isn't kept.
  }
}
