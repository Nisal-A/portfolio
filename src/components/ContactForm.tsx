import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { LuCircleAlert, LuSend } from 'react-icons/lu';
import { submitContact, validateContact, type ContactErrors, type ContactValues } from '../lib/contact';

interface SubmittedData {
  name: string;
  email: string;
  subject: string;
}

const empty: ContactValues = { name: '', email: '', subject: '', message: '' };

function normalizeErrorMessage(message: string): string {
  const trimmed = message.trim();
  if (!trimmed) return 'Something went wrong while sending your message.';
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

export function ContactForm() {
  const [values, setValues] = useState<ContactValues>(empty);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submittedData, setSubmittedData] = useState<SubmittedData | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const update = (field: keyof ContactValues) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...values, [field]: e.target.value };
    setValues(next);
    // Once a field has an error, re-check it live so the message clears as soon as it's fixed.
    if (errors[field]) setErrors(validateContact(next));
    if (errorMessage) setErrorMessage(null);
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;

    const found = validateContact(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setErrorMessage(null);
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }

    const trimmedName = values.name.trim();
    const trimmedEmail = values.email.trim();
    const trimmedSubject = values.subject.trim() || `Portfolio Inquiry from ${trimmedName}`;

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const result = await submitContact(values);
      if (result.ok) {
        setSubmittedData({
          name: trimmedName,
          email: trimmedEmail,
          subject: trimmedSubject,
        });
        setValues(empty);
        setErrors({});
      } else {
        setErrorMessage(normalizeErrorMessage(result.message));
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSendAnother() {
    setSubmittedData(null);
    setValues(empty);
    setErrors({});
    setErrorMessage(null);
  }

  function handleViewProjects() {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('projects')?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  }

  if (submittedData) {
    return (
      <div className="contact-form confirm-card" role="status" aria-live="polite">
        <div className="confirm-view">
          <div className="confirm-badge" aria-hidden="true">
            <svg className="confirm-check-svg" width="30" height="30" viewBox="0 0 24 24" fill="none">
              <path
                className="confirm-check-path"
                d="M5 13l4.5 4.5L19 7.5"
                stroke="#38bdf8"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <h3 className="confirm-title">Message Sent!</h3>

          <p className="confirm-copy">
            Thanks, <strong>{submittedData.name}</strong>! Your message has been delivered to Nisal Abhishek. I&apos;ll
            reply to <strong>{submittedData.email}</strong> soon.
          </p>

          <div className="confirm-subject-pill" aria-label="Submitted subject">
            <span className="confirm-subject-label">Subject</span>
            <span className="confirm-subject-text">{submittedData.subject}</span>
          </div>

          <div className="confirm-actions">
            <button type="button" className="btn btn-primary" onClick={handleSendAnother}>
              Send Another Message
            </button>
            <button type="button" className="btn btn-outline" onClick={handleViewProjects}>
              View Projects
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate aria-describedby="form-status" aria-busy={isSubmitting}>
      <div className="form-row">
        <Field id="name" label="Name" error={errors.name}>
          <input id="name" name="name" type="text" autoComplete="name" value={values.name} onChange={update('name')} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'name-error' : undefined} />
        </Field>
        <Field id="email" label="Email" error={errors.email}>
          <input id="email" name="email" type="email" autoComplete="email" value={values.email} onChange={update('email')} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-error' : undefined} />
        </Field>
      </div>
      <Field id="subject" label="Subject" error={errors.subject}>
        <input id="subject" name="subject" type="text" value={values.subject} onChange={update('subject')} aria-invalid={!!errors.subject} aria-describedby={errors.subject ? 'subject-error' : undefined} />
      </Field>
      <Field id="message" label="Message" error={errors.message}>
        <textarea id="message" name="message" rows={6} value={values.message} onChange={update('message')} aria-invalid={!!errors.message} aria-describedby={errors.message ? 'message-error' : undefined} />
      </Field>

      <div className="form-footer">
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          <LuSend aria-hidden="true" /> {isSubmitting ? 'Sending...' : 'Send message'}
        </button>
      </div>

      <div id="form-status" role="status" aria-live="polite" className="form-status">
        {errorMessage && (
          <p className="notice notice-error">
            <LuCircleAlert aria-hidden="true" />
            <span>
              {errorMessage} You can also email me directly at{' '}
              <a
                href="mailto:nisal.abhishek6@gmail.com"
                style={{ color: 'inherit', fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: '2px' }}
              >
                nisal.abhishek6@gmail.com
              </a>
              .
            </span>
          </p>
        )}
      </div>
    </form>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
