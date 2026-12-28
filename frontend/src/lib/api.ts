import { makeMemoryRound } from '../../../shared/memory';
import { getQuestions, isQuizTopic, type QuizTopic } from '../../../shared/questions';
import { tutorReply } from '../../../shared/tutor';
import type { Difficulty, Lang, MemoryRound, Question, TutorReply } from '../../../shared/types';

/**
 * Talks to the backend, but falls back to the same shared generators in the
 * browser if the API is unreachable. The site is fully playable offline.
 */
// The public site has no backend. Once a call shows there is none, stop asking
// for the rest of the visit, so a new round never waits on a request that will fail.
let backendMissing = false;

/** Server answers that mean "no API here" (static host) rather than "bad request". */
const meansNoBackend = (status: number) => status === 404 || status === 405 || status >= 500;

interface FetchOptions {
  /** How long to wait before falling back to the in-browser version. */
  timeoutMs?: number;
  /** A timeout means "no backend" (quick GETs), or only "slow this time" (the tutor, which may wait on an LLM). */
  timeoutMeansMissing?: boolean;
}

async function tryFetch<T>(url: string, init?: RequestInit, { timeoutMs = 4000, timeoutMeansMissing = true }: FetchOptions = {}): Promise<T | null> {
  if (backendMissing) return null;
  try {
    const res = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
    if (!res.ok) {
      // A 400 or 429 is the API saying no to this one request: keep using it.
      if (meansNoBackend(res.status)) backendMissing = true;
      return null;
    }
    // Static hosts answer /api/* with the app's index.html.
    if (!res.headers.get('content-type')?.includes('application/json')) {
      backendMissing = true;
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    const timedOut = err instanceof DOMException && (err.name === 'TimeoutError' || err.name === 'AbortError');
    if (!timedOut || timeoutMeansMissing) backendMissing = true;
    return null;
  }
}

export async function fetchQuestions(topic: QuizTopic, difficulty: Difficulty, count: number): Promise<Question[]> {
  const data = await tryFetch<{ questions: Question[] }>(
    `/api/questions?topic=${topic}&difficulty=${difficulty}&count=${count}`,
  );
  if (data?.questions?.length) return data.questions;
  return getQuestions(topic, difficulty, count);
}

export async function fetchMemoryRound(level: Difficulty): Promise<MemoryRound> {
  const data = await tryFetch<{ round: MemoryRound }>(`/api/memory?level=${level}`);
  return data?.round ?? makeMemoryRound(level);
}

/** Longer than the server's own LLM timeout (6 s), so a slow real-AI answer still arrives. */
const TUTOR_TIMEOUT_MS = 8000;

export async function askTutor(message: string, lang: Lang): Promise<TutorReply> {
  const data = await tryFetch<TutorReply>('/api/tutor', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ message, lang }),
  }, { timeoutMs: TUTOR_TIMEOUT_MS, timeoutMeansMissing: false });
  return data ?? tutorReply(message, lang);
}

/** Whether the backend has a real LLM configured. Null = backend unreachable. */
export async function fetchConfig(): Promise<{ llm: boolean } | null> {
  return tryFetch<{ llm: boolean }>('/api/config');
}

export { isQuizTopic };
export type { QuizTopic };
