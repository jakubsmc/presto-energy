# Instructions for Claude (PRESTO web)

Owner: solo founder, writes in Czech – reply in Czech. Code, file names, commits in English.

## Addresses
- Production: https://presto-energy.netlify.app (branch `main`)
- Preview: https://preview--presto-energy.netlify.app (branch `preview`, Netlify branch preview)
- CMS: /admin (Sveltia CMS, GitHub backend, commits straight to `main` with `[skip netlify]`)

## Deploy rules (Netlify Free: 300 credits/month, every production deploy = 15 credits)
- NEVER push to `main` without the owner's explicit approval in the conversation.
- All code work goes to `preview`. Before showing a preview, merge `origin/main` into `preview`
  so pending CMS edits are visible there too.
- "Deploy" = merge approved `preview` into `main` (fast-forward/merge, no force-push) and push once.
  If there is nothing to merge but CMS edits are pending, push one empty commit to `main`
  (without `[skip netlify]`) to trigger a single deploy.
- Batch changes; tell the owner how many credits a deploy costs.

## Product / legal guardrails
- Food supplement (caffeine + L-theanine + B12). Caffeine health claims are NOT authorised in the EU
  (Reg. 2016/1411). Only authorised B12 claims, worded with reference to vitamin B12.
- No "100% natural", no medical claims. Mandatory caffeine warning stays.
- Content lives in `src/content/*.json` / `src/content/legal/*.md` – never hard-code copy or brand name.
- Supabase: RLS on, secret key only in Netlify env vars, never in client code or chat.
