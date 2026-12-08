import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Text } from '../../../shared/types';
import { Mewy } from '../components/Mewy';
import {
  FEEDBACK_FORM,
  FEEDBACK_MAX,
  hasFeedback,
  isFeedbackReady,
  loadDraft,
  saveDraft,
  sendFeedback,
  type FeedbackDraft,
} from '../lib/feedback';
import { useSettings } from '../state/settings';

const T = (en: string, id: string): Text => ({ en, id });

const TX = {
  title: T('Feedback', 'Kritik & Saran'),
  lead: T(
    'What do you think is missing from Mewing Academy? Tell us! Grown-ups can help children write.',
    'Menurutmu, apa yang masih kurang dari Mewing Academy? Ceritakan ke kami! Orang tua atau guru boleh membantu anak menulis.',
  ),
  kritik: T('Kritik: what is missing or not working?', 'Kritik: apa yang kurang atau tidak berfungsi?'),
  kritikHint: T('Example: The quiz moves on too fast.', 'Contoh: Kuisnya terlalu cepat pindah soal.'),
  saran: T('Saran: what should we add?', 'Saran: apa yang sebaiknya ditambahkan?'),
  saranHint: T('Example: More lessons about animals.', 'Contoh: Tambah pelajaran tentang hewan.'),
  privacy: T(
    "Please don't write names, addresses or phone numbers. What you send goes to the Mewing Academy team's Google Form.",
    'Jangan tulis nama, alamat, atau nomor telepon. Tulisanmu dikirim ke Google Form milik tim Mewing Academy.',
  ),
  fillOne: T('Fill in at least one box.', 'Isi minimal satu kotak.'),
  send: T('Send', 'Kirim'),
  sending: T('Sending...', 'Mengirim...'),
  sent: T('Thank you! Your feedback was sent.', 'Terima kasih! Kritik & saranmu sudah terkirim.'),
  again: T('Write another', 'Tulis lagi'),
  offline: T(
    'No internet right now. Your text is saved on this device; press Send again when you are online.',
    'Sedang tidak ada internet. Tulisanmu disimpan di perangkat ini; tekan Kirim lagi saat sudah online.',
  ),
  failed: T('Sending did not work. Your text is saved; please try again.', 'Gagal mengirim. Tulisanmu tetap tersimpan; coba lagi ya.'),
  notReady: T('The feedback box is not set up yet.', 'Kotak kritik & saran belum disiapkan.'),
  surveyTitle: T('Have 3 minutes?', 'Punya waktu 3 menit?'),
  survey: T(
    'Fill in the full questionnaire (in Bahasa Indonesia) and help us make Mewing Academy better.',
    'Isi kuesioner lengkap dan bantu kami membuat Mewing Academy lebih baik.',
  ),
  surveyBtn: T('Open the questionnaire', 'Buka kuesioner'),
  qrAlt: T('QR code for the Mewing Academy questionnaire', 'Kode QR kuesioner Mewing Academy'),
  qrScan: T('Or scan with a phone', 'Atau pindai dengan HP'),
};

/** QR code of FEEDBACK_FORM.surveyUrl; replace public/survey-qr.svg if that link changes. */
const QR_SRC = `${import.meta.env.BASE_URL}survey-qr.svg`;

type Status = 'idle' | 'sending' | 'sent' | 'offline' | 'failed';

export function FeedbackPage() {
  const { settings } = useSettings();
  const L = settings.lang;
  const [draft, setDraft] = useState<FeedbackDraft>(loadDraft);
  const [status, setStatus] = useState<Status>('idle');
  const statusRef = useRef<HTMLParagraphElement>(null);
  const ready = isFeedbackReady();
  const canSend = ready && hasFeedback(draft) && status !== 'sending';

  useEffect(() => saveDraft(draft), [draft]);

  // Move focus to the result so screen readers and keyboard users hear it.
  useEffect(() => {
    if (status === 'sent' || status === 'offline' || status === 'failed') statusRef.current?.focus();
  }, [status]);

  const edit = (k: keyof FeedbackDraft) => (v: string) => {
    setDraft((d) => ({ ...d, [k]: v }));
    if (status !== 'sending') setStatus('idle');
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSend) return;
    if (!navigator.onLine) {
      setStatus('offline');
      return;
    }
    setStatus('sending');
    try {
      await sendFeedback(draft, L);
      setDraft({ kritik: '', saran: '' });
      setStatus('sent');
    } catch {
      setStatus(navigator.onLine ? 'failed' : 'offline');
    }
  };

  return (
    <section className="feedback">
      <div className="hero feedback__hero">
        <Mewy size={88} mood={status === 'sent' ? 'happy' : undefined} />
        <h1 style={{ fontSize: '1.5rem' }}>💬 {TX.title[L]}</h1>
        <p className="feedback__lead">{TX.lead[L]}</p>
      </div>

      {status === 'sent' ? (
        <div className="pixel-panel feedback__done">
          <p ref={statusRef} tabIndex={-1} role="status" className="feedback__msg feedback__msg--ok">
            ⭐ {TX.sent[L]}
          </p>
          <button type="button" className="btn" onClick={() => setStatus('idle')}>
            {TX.again[L]}
          </button>
        </div>
      ) : (
        <form className="pixel-panel feedback__form" onSubmit={(e) => void submit(e)} noValidate>
          <Box id="fb-kritik" label={TX.kritik[L]} hint={TX.kritikHint[L]} value={draft.kritik} onChange={edit('kritik')} />
          <Box id="fb-saran" label={TX.saran[L]} hint={TX.saranHint[L]} value={draft.saran} onChange={edit('saran')} />
          <p className="feedback__privacy">🔒 {TX.privacy[L]}</p>
          <div className="feedback__actions">
            <button type="submit" className="btn" disabled={!canSend} aria-describedby="fb-help">
              {status === 'sending' ? TX.sending[L] : TX.send[L]}
            </button>
            <span id="fb-help" className="feedback__help">
              {!ready ? TX.notReady[L] : !hasFeedback(draft) ? TX.fillOne[L] : ''}
            </span>
          </div>
          <p
            ref={statusRef}
            tabIndex={-1}
            role="status"
            className={`feedback__msg${status === 'offline' || status === 'failed' ? ' feedback__msg--warn' : ''}`}
          >
            {status === 'offline' ? `📶 ${TX.offline[L]}` : status === 'failed' ? `⚠️ ${TX.failed[L]}` : ''}
          </p>
        </form>
      )}

      {FEEDBACK_FORM.surveyUrl && (
        <div className="card feedback__survey">
          <div className="feedback__survey-text">
            <h2>📝 {TX.surveyTitle[L]}</h2>
            <p>{TX.survey[L]}</p>
            <a className="btn btn--secondary" href={FEEDBACK_FORM.surveyUrl} target="_blank" rel="noopener noreferrer">
              {TX.surveyBtn[L]} ↗
            </a>
          </div>
          <figure className="feedback__qr">
            <img src={QR_SRC} alt={TX.qrAlt[L]} width={140} height={140} />
            <figcaption>{TX.qrScan[L]}</figcaption>
          </figure>
        </div>
      )}
    </section>
  );
}

function Box(p: { id: string; label: string; hint: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="feedback__field">
      <label htmlFor={p.id}>{p.label}</label>
      <textarea
        id={p.id}
        rows={4}
        maxLength={FEEDBACK_MAX}
        placeholder={p.hint}
        value={p.value}
        onChange={(e) => p.onChange(e.target.value)}
        aria-describedby={`${p.id}-count`}
      />
      <span id={`${p.id}-count`} className="feedback__count">
        {p.value.length}/{FEEDBACK_MAX}
      </span>
    </div>
  );
}
