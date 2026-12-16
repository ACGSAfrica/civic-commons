import { Logger } from '@nestjs/common';

const log = new Logger('Email');

/** The team inbox for the contact form and post reports. */
export const teamInbox = () =>
  (process.env.CONTACT_EMAIL || 'support@centerforgovernance.org')
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean);

/**
 * Sends a plain-text email through Resend. Never throws: callers fire and forget, so a slow or
 * unconfigured provider can't fail the request that triggered it. Skipped (with a warning) when not configured.
 */
export async function sendEmail(m: { to: string[]; subject: string; text: string; replyTo?: string }) {
  const env = process.env;
  const to = [...new Set(m.to.filter(Boolean))];
  if (!env.RESEND_API_KEY || !to.length) {
    log.warn(`RESEND_API_KEY or recipients not set; "${m.subject}" not sent`);
    return;
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.CONTACT_FROM || 'Africa Civic Commons <onboarding@resend.dev>',
        to,
        reply_to: m.replyTo ? [m.replyTo] : undefined,
        subject: m.subject.replace(/\s+/g, ' '),
        text: m.text,
      }),
    });
    if (!res.ok) log.error(`Resend failed (${res.status}): ${await res.text()}`);
  } catch (err) {
    log.error(err);
  }
}

/** Absolute link into the web app, for emails. */
export const webUrl = (path: string) =>
  `${(process.env.WEB_ORIGIN ?? 'http://localhost:3000').split(',')[0].trim()}${path}`;
