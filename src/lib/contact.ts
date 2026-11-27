// Contact form configuration, validation, and Web3Forms delivery.
//
// Messages are submitted via Web3Forms using a public form access key.
// If CONTACT_ENDPOINT is cleared, the form displays a "not connected yet" notice.

export const CONTACT_ENDPOINT: string = 'https://api.web3forms.com/submit';
const WEB3FORMS_ACCESS_KEY = '59c88bcb-4945-4910-86b9-4622bb7be04d';

export interface ContactValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactValues, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (name.length < 2) errors.name = 'Please enter your name (at least 2 characters).';
  if (!email) errors.email = 'Please enter your email address.';
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Please enter a valid email address, such as name@example.com.';
  if (subject.length < 3) errors.subject = 'Please enter a subject (at least 3 characters).';
  if (message.length < 10) errors.message = 'Please write a message (at least 10 characters).';
  else if (message.length > 2000) errors.message = 'Please keep your message under 2000 characters.';

  return errors;
}

export type SubmitResult =
  | { ok: true; message: string }
  | { ok: false; reason: 'not-configured' | 'server' | 'network'; message: string };

interface Web3FormsResponse {
  success?: boolean;
  message?: string;
}

/** Sends the contact message to Web3Forms. Returns a result the UI can show without throwing. */
export async function submitContact(values: ContactValues): Promise<SubmitResult> {
  if (!CONTACT_ENDPOINT || !WEB3FORMS_ACCESS_KEY) {
    return {
      ok: false,
      reason: 'not-configured',
      message: 'The contact form is not connected to a delivery service yet.',
    };
  }

  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim() || `Portfolio Inquiry from ${name}`;
  const message = values.message.trim();

  try {
    const response = await fetch(CONTACT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        name,
        email,
        subject,
        message,
        from_name: 'Nisal Abhishek Portfolio',
      }),
    });

    const data: Web3FormsResponse | null = await response.json().catch(() => null);

    if (response.ok && data?.success === true) {
      return {
        ok: true,
        message:
          typeof data.message === 'string' && data.message.trim()
            ? data.message
            : 'Thank you. Your message has been sent.',
      };
    }

    return {
      ok: false,
      reason: 'server',
      message:
        typeof data?.message === 'string' && data.message.trim()
          ? data.message
          : 'Something went wrong while sending your message. Please try again later.',
    };
  } catch {
    return {
      ok: false,
      reason: 'network',
      message: 'We could not reach the mail server. Please check your internet connection and try again.',
    };
  }
}
