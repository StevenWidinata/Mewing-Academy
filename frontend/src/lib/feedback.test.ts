import { describe, expect, it } from 'vitest';
import { FEEDBACK_MAX, feedbackBody, hasFeedback, isFeedbackReady } from './feedback';

const FORM = {
  responseUrl: 'https://docs.google.com/forms/d/e/abc/formResponse',
  entries: { kritik: 'entry.1', saran: 'entry.2', source: 'entry.3', lang: 'entry.4' },
  surveyUrl: 'https://forms.gle/xyz',
};

describe('Kritik & Saran', () => {
  it('needs at least one box filled in', () => {
    expect(hasFeedback({ kritik: '', saran: '' })).toBe(false);
    expect(hasFeedback({ kritik: '   ', saran: '\n' })).toBe(false);
    expect(hasFeedback({ kritik: '', saran: 'Tambah lagu' })).toBe(true);
  });

  it('is only ready when every form ID is filled in', () => {
    expect(isFeedbackReady(FORM)).toBe(true);
    expect(isFeedbackReady({ ...FORM, responseUrl: '' })).toBe(false);
    expect(isFeedbackReady({ ...FORM, entries: { ...FORM.entries, lang: '' } })).toBe(false);
  });

  it('puts each answer in its Google Form field', () => {
    const body = feedbackBody({ kritik: '  Kuis terlalu cepat ', saran: 'Tambah lagu' }, 'app', 'id', FORM);
    expect(body.get('entry.1')).toBe('Kuis terlalu cepat');
    expect(body.get('entry.2')).toBe('Tambah lagu');
    expect(body.get('entry.3')).toBe('Aplikasi (di-install)');
    expect(body.get('entry.4')).toBe('id');
    expect(feedbackBody({ kritik: 'x', saran: '' }, 'website', 'en', FORM).get('entry.3')).toBe('Website');
  });

  it('cuts very long text', () => {
    const body = feedbackBody({ kritik: 'a'.repeat(FEEDBACK_MAX + 50), saran: '' }, 'website', 'en', FORM);
    expect(body.get('entry.1')).toHaveLength(FEEDBACK_MAX);
  });
});
