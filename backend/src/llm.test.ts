import { describe, expect, it } from 'vitest';
import { llmEnabled, llmTutorReply, sanitize } from './llm';

describe('llm tutor', () => {
  it('is disabled without an API key in test env', () => {
    expect(llmEnabled).toBe(false);
  });

  it('falls back to the rule-based tutor when no key is set', async () => {
    const reply = await llmTutorReply('what is 2 + 2', 'en');
    // Rule-based math solver answers deterministically.
    expect(reply.reply).toContain('= 4');
    expect(reply.intent).toBe('math');
  });

  it('still answers in Indonesian via fallback', async () => {
    const reply = await llmTutorReply('warna pelangi', 'id');
    expect(reply.reply.length).toBeGreaterThan(0);
  });

  it('blocks links with any scheme, and unsafe words in plural', () => {
    expect(sanitize('Visit https://example.com for more!')).toBeNull();
    expect(sanitize('Go to http://x.y')).toBeNull();
    expect(sanitize('Look at www.example.org')).toBeNull();
    expect(sanitize('Try games.com today')).toBeNull();
    expect(sanitize('Guns are not toys')).toBeNull();
    expect(sanitize('Never take drugs')).toBeNull();
  });

  it('keeps normal kid answers', () => {
    expect(sanitize('  A dog has 4 legs.  ')).toBe('A dog has 4 legs.');
    expect(sanitize('Great skills! 7 + 5 = 12.')).toBe('Great skills! 7 + 5 = 12.');
    expect(sanitize('Anjing punya 4 kaki. Hebat!')).toBe('Anjing punya 4 kaki. Hebat!');
    expect(sanitize('')).toBeNull();
  });
});
