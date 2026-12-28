import express, { type NextFunction, type Request, type Response } from 'express';
import { makeMemoryRound } from '../../shared/memory';
import { getQuestions, isQuizTopic } from '../../shared/questions';
import { MAX_MESSAGE_LENGTH } from '../../shared/tutor';
import type { Difficulty, Lang } from '../../shared/types';
import { llmEnabled, llmTutorReply } from './llm';

const toDifficulty = (v: unknown): Difficulty => (v === '2' ? 2 : v === '3' ? 3 : 1);
const toCount = (v: unknown) => Math.min(20, Math.max(1, Number(v) || 5));

/** Tutor requests allowed per client in one window (each may cost an LLM call). */
export const TUTOR_LIMIT = 20;
const TUTOR_WINDOW_MS = 60_000;

/**
 * A small fixed-window limiter, kept in memory (one process, no extra
 * dependency). Enough to stop one client from running up LLM costs.
 */
function rateLimit(limit: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    // Drop finished windows now and then so the map cannot grow without end.
    if (hits.size > 5000) for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
    const key = req.ip ?? 'unknown';
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > limit) {
      res.setHeader('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)));
      res.status(429).json({ error: 'Too many requests' });
      return;
    }
    next();
  };
}

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  app.use(express.json({ limit: '2kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/config', (_req, res) => {
    // Lets the frontend show "Smart Mewy" when a real LLM is configured.
    res.json({ llm: llmEnabled });
  });

  app.get('/api/questions', (req: Request, res: Response) => {
    const { topic, difficulty, count } = req.query;
    if (!isQuizTopic(topic)) {
      res.status(400).json({ error: 'Unknown topic' });
      return;
    }
    res.json({ questions: getQuestions(topic, toDifficulty(difficulty), toCount(count)) });
  });

  app.get('/api/memory', (req, res) => {
    res.json({ round: makeMemoryRound(toDifficulty(req.query.level)) });
  });

  app.post('/api/tutor', rateLimit(TUTOR_LIMIT, TUTOR_WINDOW_MS), async (req, res) => {
    const { message, lang } = (req.body ?? {}) as { message?: unknown; lang?: unknown };
    if (typeof message !== 'string' || !message.trim() || message.length > MAX_MESSAGE_LENGTH) {
      res.status(400).json({ error: `message must be 1-${MAX_MESSAGE_LENGTH} characters` });
      return;
    }
    const l: Lang = lang === 'id' ? 'id' : 'en';
    res.json(await llmTutorReply(message, l));
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  // Broken or oversized JSON bodies (and anything unexpected) get a short JSON
  // error instead of Express's HTML page with a stack trace.
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const status = (err as { status?: unknown })?.status;
    const code = typeof status === 'number' && status >= 400 && status < 500 ? status : 500;
    if (code === 500) console.error('[api] unexpected error:', err);
    res.status(code).json({ error: code === 500 ? 'Server error' : 'Bad request' });
  });

  return app;
}
