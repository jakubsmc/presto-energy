/**
 * POST /api/waitlist – stores a waitlist sign-up in Supabase.
 *
 * Security notes:
 * - Runs server-side only. Uses SUPABASE_SECRET_KEY, which bypasses RLS and
 *   must NEVER reach the browser. Set it only in Netlify environment variables.
 * - The waitlist table has RLS enabled and no policies, so the public
 *   (publishable/anon) key cannot read or write it at all.
 * - Consent wording is taken from the deployed content (not from the client),
 *   so what we store is exactly what the visitor saw.
 * - Duplicate e-mails are silently ignored (no account enumeration).
 */
import type { Config, Context } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';
import { createHash } from 'node:crypto';
import survey from '../../src/content/survey.json' with { type: 'json' };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_FILL_MS = 2500; // faster than this = almost certainly a bot

type Payload = Record<string, string | string[] | number | undefined>;

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

async function readPayload(req: Request): Promise<{ data: Payload; wantsJson: boolean }> {
  const type = req.headers.get('content-type') ?? '';
  if (type.includes('application/json')) {
    return { data: (await req.json()) as Payload, wantsJson: true };
  }
  // Plain HTML form post (visitor without JavaScript)
  const form = await req.formData();
  const data: Payload = {};
  for (const key of new Set(form.keys())) {
    const values = form.getAll(key).map(String);
    data[key] = values.length > 1 ? values : values[0];
  }
  return { data, wantsJson: false };
}

function cleanSurvey(data: Payload): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = {};
  for (const q of survey.questions) {
    const allowed = new Set(q.options.map((o) => o.value));
    const raw = data[q.id];
    const values = (Array.isArray(raw) ? raw : raw != null ? [String(raw)] : []).filter((v) =>
      allowed.has(v),
    );
    if (values.length === 0) continue;
    out[q.id] = q.multiple ? [...new Set(values)] : values[0];
  }
  return out;
}

export default async (req: Request, _context: Context) => {
  if (req.method !== 'POST') return json(405, { error: 'Method not allowed' });

  let payload: { data: Payload; wantsJson: boolean };
  try {
    payload = await readPayload(req);
  } catch {
    return json(400, { error: 'Neplatný požadavek.' });
  }
  const { data, wantsJson } = payload;

  const done = () =>
    wantsJson ? json(200, { ok: true }) : Response.redirect(new URL('/dekujeme/', req.url), 303);

  // Bot traps: honeypot filled or submitted unrealistically fast -> pretend success.
  if (data.company) return done();
  if (typeof data.elapsed === 'number' && data.elapsed < MIN_FILL_MS) return done();

  const email = String(data.email ?? '').trim().toLowerCase();
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return json(422, { error: 'Zadejte prosím platný e-mail.' });
  }
  if (data.consent_notify !== 'yes') {
    return json(422, { error: 'Pro zápis je potřeba zaškrtnout souhlas.' });
  }

  const newsletter = data.consent_newsletter === 'yes';
  const consentText = [survey.consentNotify, newsletter ? survey.consentNewsletter : null]
    .filter(Boolean)
    .join('\n');
  const consentVersion = createHash('sha256').update(consentText).digest('hex').slice(0, 12);

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    console.error('Missing SUPABASE_URL or SUPABASE_SECRET_KEY');
    return json(500, { error: 'Služba je dočasně nedostupná.' });
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error } = await supabase.from('waitlist').upsert(
    {
      email,
      consent_notify: true,
      consent_newsletter: newsletter,
      consent_text: consentText,
      consent_version: consentVersion,
      survey: cleanSurvey(data),
      locale: 'cs',
      source: 'teaser',
    },
    { onConflict: 'email', ignoreDuplicates: true },
  );

  if (error) {
    console.error('Supabase insert failed', error.code, error.message);
    return json(500, { error: 'Zápis se nepodařil. Zkuste to prosím později.' });
  }

  return done();
};

export const config: Config = {
  path: '/api/waitlist',
  method: 'POST',
};
