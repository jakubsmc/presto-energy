# PRESTO – web

Teaserový web s waitlistem pro značku PRESTO (pracovní název).

## Adresy

| Co | Adresa |
|---|---|
| **Ostrý web** | https://presto-energy.netlify.app |
| **Náhled (větev `preview`)** | https://preview--presto-energy.netlify.app |
| **Správa obsahu (admin)** | https://presto-energy.netlify.app/admin/ |

## Jak se mění a zveřejňuje obsah

1. **Úpravy v adminu** se uloží do GitHubu (větev `main`), ale web se nezmění – commit má `[skip netlify]`.
   Uložené úpravy se nechávají čekat.
2. **Úpravy kódu** (Claude) jdou do větve `preview` → vidět na náhledové adrese, zdarma.
3. **Zveřejnění** dělá Claude na pokyn majitele: sloučí schválené změny z `preview` a čekající úpravy
   z adminu do `main` → **jedno** produkční nasazení (15 kreditů Netlify).

- **Astro** (statický web) → hosting **Netlify**
- **Sveltia CMS** na `/admin`: editace textů, složení, FAQ, dotazníku, barev a údajů provozovatele
- **Netlify Function** `netlify/functions/waitlist.mts` → zapisuje do **Supabase** (tabulka `waitlist`, RLS zapnuté)

## Kde co je

| Co | Soubor |
|---|---|
| Název značky, provozovatel (IČO…), SEO | `src/content/site.json` |
| Barvy a písma (design tokeny) | `src/content/theme.json` |
| Texty úvodní stránky | `src/content/home.json` |
| Složení, dávkování, varování, zdravotní tvrzení | `src/content/product.json` |
| FAQ | `src/content/faq.json` |
| Dotazník a znění souhlasů | `src/content/survey.json` |
| Právní dokumenty (Markdown) | `src/content/legal/*.md` |
| SQL pro databázi | `supabase/migrations/*.sql` |

Všechno výše jde upravit i přes `/admin`.

## Nasazování a kredity Netlify

Netlify Free = 300 kreditů/měsíc, produkční nasazení = 15 kreditů (≈ 20 nasazení/měsíc).
Při vyčerpání se web pozastaví.

- Uložení v `/admin` **nespouští** nasazení (commit obsahuje `[skip netlify]`).
  Po dokončení úprav: Netlify → Deploys → **Trigger deploy**.
- Vývoj probíhá ve větvi `preview` → náhled na https://preview--presto-energy.netlify.app
  (bez kreditů za nasazení). Do `main` se slučuje jen schválená dávka změn = 1 nasazení.

## Lokální vývoj

```bash
npm install
npm run dev
```

## Proměnné prostředí (Netlify → Site configuration → Environment variables)

| Proměnná | Hodnota |
|---|---|
| `SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys → **Secret key** (`sb_secret_…`) |

Secret key nikdy nepatří do kódu, do chatu ani do prohlížeče. Publishable key web nepotřebuje.

## Checklist před spuštěním

- [ ] Spuštěná migrace `supabase/migrations/0001_waitlist.sql`
- [ ] Nastavené proměnné prostředí v Netlify, otestovaný zápis
- [ ] Doplněné údaje provozovatele (`/admin` → Nastavení)
- [ ] Doplněná doba uchování a údaje o Netlify v zásadách ochrany osobních údajů
- [ ] Zásady ochrany osobních údajů zkontrolované právníkem
- [ ] Texty bez nepovolených zdravotních tvrzení (o kofeinu žádná tvrzení nejsou povolena)
- [ ] OG obrázek `public/images/og.png` (1200×630)
