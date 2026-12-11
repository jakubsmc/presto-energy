-- 0001_waitlist.sql
-- Waitlist sign-ups from the teaser page.
-- Run once in Supabase: Dashboard -> SQL Editor -> paste -> Run.

create table if not exists public.waitlist (
  id                 uuid primary key default gen_random_uuid(),
  email              text not null unique
                       check (char_length(email) <= 254 and email = lower(email)),
  consent_notify     boolean not null check (consent_notify),   -- "tell me when available" (required)
  consent_newsletter boolean not null default false,            -- "other news" (optional)
  consent_text       text not null,                             -- exact wording the visitor agreed to
  consent_version    text not null,                             -- hash of consent_text
  survey             jsonb not null default '{}'::jsonb,        -- answers to the optional survey
  locale             text not null default 'cs',
  source             text,
  created_at         timestamptz not null default now(),
  confirmed_at       timestamptz,                               -- set when they confirm via first e-mail
  unsubscribed_at    timestamptz                                -- set on unsubscribe (keep row as proof)
);

comment on table public.waitlist is
  'Waitlist sign-ups. Personal data (GDPR). Written only by the Netlify function using the secret key.';

-- Row Level Security ON, with NO policies: the public (anon / authenticated)
-- roles can neither read nor write. Only the server-side secret key can.
alter table public.waitlist enable row level security;
revoke all on table public.waitlist from anon, authenticated;

-- Handy read-only overview for the dashboard (also not exposed to the public).
create or replace view public.waitlist_stats
with (security_invoker = true) as
select
  count(*) filter (where unsubscribed_at is null)                         as active,
  count(*) filter (where consent_newsletter and unsubscribed_at is null)  as newsletter_optin,
  count(*) filter (where created_at > now() - interval '7 days')          as last_7_days,
  count(*)                                                                 as total
from public.waitlist;

revoke all on public.waitlist_stats from anon, authenticated;
