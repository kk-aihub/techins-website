import { useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, Paperclip } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CONTACT_EMAIL } from '@/lib/data';
import { PRIVACY_NOTICE, type FormSpec } from '@/lib/inquiryForms';
import {
  checkAttachment,
  createSubmissionKey,
  ENDPOINT,
  enquiryLabel,
  openMailFallback,
  sendEnquiry,
  type Payload,
} from '@/lib/submit';

type Status = 'idle' | 'sending' | 'sent' | 'mailto' | 'error';

/**
 * Audience-specific enquiry form (students / schools / researchers / organisations).
 * All audience field values are serialised into `message` for Google Apps Script.
 */
export default function InquiryForm({ spec, subject }: { spec: FormSpec; subject?: string }) {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError]   = useState('');
  const [fileName, setFileName] = useState('');
  const submissionKey = useRef(createSubmissionKey());
  const submitting = useRef(false);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting.current) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const get      = (n: string) => String(data.get(n) ?? '').trim();
    const getAll   = (n: string) => data.getAll(n).map(String).filter(Boolean).join(', ');
    if (get('company_fax')) { setError('Unable to submit this enquiry.'); setStatus('error'); return; }
    if (!data.get('consent') || !get(spec.keys.name) || !get(spec.keys.email)) {
      setError('Complete the required fields and confirm consent before submitting.'); setStatus('error'); return;
    }

    // ── Serialise every visible field into the message body (existing behaviour, unchanged) ──
    const lines: string[] = [
      `Audience: ${spec.categoryLabel}`,
      `Source page: ${window.location.pathname}`,
      '',
    ];
    spec.sections.forEach((s) =>
      s.fields.forEach((f) => {
        const v = f.type === 'checks' ? getAll(f.name) : get(f.name);
        if (v) lines.push(`${f.label}: ${v}`);
      }),
    );
    if (data.get('consent')) lines.push('Consent to be contacted: Yes');

    // ── Build the Google Apps Script payload ───────────────────────────────────────────────
    const who = get(spec.keys.org) || get(spec.keys.name);
    const payload: Payload = {
      name:         get(spec.keys.name).slice(0, 120),
      email:        get(spec.keys.email),
      phone:        get(spec.keys.phone),
      organisation: get(spec.keys.org).slice(0, 200),
      enquiryType:  enquiryLabel(spec.enquiry),
      subject:      `${spec.categoryLabel}${subject ? ` — ${subject}` : ''} — ${who}`.slice(0, 200),
      message:      lines.join('\n'),
      company_fax:  get('company_fax'),
      consent: true,
    };

    if (payload.message.length > 5000) { setError('Your combined answers exceed 5,000 characters. Please shorten your responses.'); setStatus('error'); return; }
    // Validate an optional attachment before either transport.
    const raw  = data.get('attachment');
    const file = spec.allowAttachment !== false && raw instanceof File && raw.size > 0 ? raw : null;
    const problem = checkAttachment(file);
    if (problem) { setError(problem); setStatus('error'); return; }

    if (!ENDPOINT) { openMailFallback(payload); setStatus('mailto'); return; }
    payload.request_id = submissionKey.current(payload, file);
    submitting.current = true;
    setError('');
    setStatus('sending');
    try {
      await sendEnquiry(payload, file);
      setStatus('sent');
      form.reset();
      setFileName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : '');
      setStatus('error');
    } finally { submitting.current = false; }
  };

  if (status === 'sent') {
    return (
      <div className="form-success" role="status">
        <CheckCircle2 size={30} aria-hidden="true" />
        <h2>Thank you.</h2>
        <p>{spec.success}</p>
        <Link to={spec.participation ? "/join" : "/contact"} className="text-link">{spec.participation ? "Back to participation options" : "Back to contact"}</Link>
      </div>
    );
  }

  return (
    <form className="portal-form" onSubmit={onSubmit} aria-describedby="portal-status">
      <header className="portal-form__head">
        {spec.participation && <Link className="back-link" to="/join">← All participation options</Link>}
        <h2>{spec.title}</h2>
        <p>{spec.intro}</p>
      </header>
      {spec.sections.map((section) => (
        <fieldset className="portal-section" key={section.title} disabled={status === 'sending'}>
          <legend>{section.title}</legend>
          <div className="portal-grid">
            {section.fields.map((f) => (
              <div className={`pf ${f.wide ? 'pf--wide' : ''}`} key={f.name}>
                {f.type === 'radio' || f.type === 'checks' ? (
                  <div role="group" aria-label={f.label}>
                    <span className="pf__label">{f.label}{f.required && <b aria-hidden="true"> *</b>}</span>
                    <div className="pf__choices">
                      {f.options!.map((o) => (
                        <label className="choice" key={o}>
                          <input
                            type={f.type === 'radio' ? 'radio' : 'checkbox'}
                            name={f.name}
                            value={o}
                            required={f.type === 'radio' && f.required}
                          />
                          <span>{o}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ) : (
                  <label>
                    <span className="pf__label">{f.label}{f.required && <b aria-hidden="true"> *</b>}</span>
                    {f.type === 'textarea' ? (
                      <textarea name={f.name} rows={4} required={f.required} maxLength={1200} />
                    ) : f.type === 'select' ? (
                      <select name={f.name} required={f.required} defaultValue="">
                        <option value="" disabled>Select</option>
                        {f.options!.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : (
                      <input name={f.name} type={f.type} required={f.required} maxLength={f.name === spec.keys.name ? 120 : f.name === spec.keys.phone ? 40 : 200} autoComplete={f.name === spec.keys.name ? "name" : f.type === "email" ? "email" : f.type === "tel" ? "tel" : undefined} />
                    )}
                  </label>
                )}
              </div>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="hp-field" aria-hidden="true">
        <label>
          Company Fax
          <input name="company_fax" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        </label>
      </div>
      {spec.allowAttachment !== false && <label className="pf pf--wide">
        <span className="pf__label">Attachment <em>(Optional)</em></span>
        <span className="file-drop">
          <Paperclip size={16} aria-hidden="true" />
          <span className="file-drop__name">{fileName || 'Choose a file (PDF, Office, image, CSV or text, up to 5 MB)'}</span>
          <input name="attachment" type="file" disabled={status === 'sending'} accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt,.png,.jpg,.jpeg" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? '')} />
        </span>
      </label>}
      <label className="consent">
        <input type="checkbox" name="consent" required disabled={status === 'sending'} />
        <span>I agree to be contacted by TECHINS regarding this enquiry. I am 18 or older, or I am a parent/guardian submitting on behalf of a minor using my own contact details. <b aria-hidden="true">*</b></span>
      </label>
      <div className="portal-actions">
        <button className="button button--blue" type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : ENDPOINT ? spec.submit : 'Open email draft'}
        </button>
      </div>
      <div id="portal-status" className="form-status" aria-live="polite">
        {status === 'mailto' && (
          <p>This enquiry has not been submitted online. If your email app opened, send the draft to {CONTACT_EMAIL}.{fileName ? ` Please attach "${fileName}" to the email manually — attachments cannot be sent through the email-app fallback.` : ''} If nothing opened, write to us directly at that address.</p>
        )}
        {status === 'error' && (
          <p className="form-status--error">{error || `Your enquiry could not be sent. Please try again, or email ${CONTACT_EMAIL}.`}</p>
        )}
      </div>
      <p className="portal-note"><strong>Privacy Notice:</strong> {PRIVACY_NOTICE} <Link to="/privacy">Privacy policy</Link>. Do not share sensitive personal information.</p>
      <p className="portal-note">Required fields are marked with *.</p>
    </form>
  );
}
