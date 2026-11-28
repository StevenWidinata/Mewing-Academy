import { makeMemoryRound } from '../../../shared/memory';
import { getQuestions, isQuizTopic, type QuizTopic } from '../../../shared/questions';
import { tutorReply } from '../../../shared/tutor';
import type { Difficulty, Lang, MemoryRound, Question, TutorReply } from '../../../shared/types';

/**
 * Talks to the backend, but falls back to the same shared generators in the
 * browser if the API is unreachable. The site is fully playable offline.
 */
// The public site has no backend. After the first failed call, stop asking for
// the rest of the visit, so a new round never waits on a request that will fail.
let backendMissing = false;

async function tryFetch<T>(url: string, init?: RequestInit): Promise<T | null> {
  if (backendMissing) return null;
  try {
    const res = await fetch(url, { ...init, signal: AbortSignal.timeout(4000) });
    if (!res.ok) {
      backendMissing = true;
      return null;
    }
    return (await res.json()) as T;
  } catch {
    backendMissing = true;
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

export async function askTutor(message: string, lang: Lang): Promise<TutorReply> {
  const data = await tryFetch<TutorReply>('/api/tutor', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ message, lang }),
  });
  return data ?? tutorReply(message, lang);
}

/** Whether the backend has a real LLM configured. Null = backend unreachable. */
export async function fetchConfig(): Promise<{ llm: boolean } | null> {
  return tryFetch<{ llm: boolean }>('/api/config');
}

export { isQuizTopic };
export type { QuizTopic };
