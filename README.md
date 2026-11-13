# Luke's portfolio — hosted version with visual admin panel

This is the migration of the live portfolio (artifact `graphic-design-portfolio`,
copy v3, Theme V2: pure black + blue-to-violet gradient, refined SVG L logo)
into a hosted static site Luke can edit himself in the browser. **Same site,
same look, same copy — not a redesign.** The current artifact stays live as
the backup until this hosted version is tested and switched over.

## What is in this folder (the whole repo — push this to GitHub)

| Path | What it is |
|---|---|
| `index.html` | The portfolio page (v3 copy, Theme V2, animations, filters, case-study modals). The brief form is wired to Web3Forms — it POSTs directly to `api.web3forms.com/submit` and briefs land at lukeleslie.business@gmail.com, with the copy-brief button kept as fallback. |
| `js/content.js` | Loads the editable JSON in `content/` and re-renders the page from it. If the JSON can't load, the page falls back to the copy baked into `index.html`, so it still works opened as a plain file. |
| `content/site.json` | Hero, availability, stats, tools, process, About, trust list, closing, form intro. |
| `content/projects.json` | The 4 Selected Work projects: AURA, VITALORA, NORTH, Verde — title, label, image, blurb, problem/approach/result, categories. Swap/add/reorder here (or in the admin panel). |
| `content/clients.json` | Real client websites panel: Stars of David (Live), Christian Hospital Quetta (In progress), plus an honestly-labelled empty slot 03 for the next client site. |
| `content/services.json` | The 4 services, with a `price` field per service. **All prices are empty on purpose** — Luke has not set starting prices yet, so the site shows "Price on enquiry". Never invent a price. |
| `content/faq.json` | The 6 FAQs. |
| `assets/` | Luke's artwork, extracted byte-identical from the v3 export: `l-logo.svg`, `aura-lineup.jpg`, `aura-yuzu/berry/mango.jpg`, `vitalora-hero.jpg`, `vitalora-trio.jpg`, `north-ad.jpg`, `north-cream-can.jpg`, `verde-brochure.jpg`. Do not redraw or alter these. |
| `assets/uploads/` | Where new images uploaded in the admin panel land (empty for now). |
| `admin/index.html` + `admin/config.yml` | Decap CMS (formerly Netlify CMS) admin panel at `/admin`. Collections: Site text, Projects, Client websites, Services & prices, FAQ. |
| `netlify.toml` | Netlify hosting config (no build step, publish this folder). |
| `scripts/verify.py` | Checks the package: config parses, collections match the content files, no invented prices/testimonials, no Italy / Computer Science mention. Run: `python3 scripts/verify.py` |
| `.gitignore` | Ignores OS/editor junk. |

## Setup — exact steps

### Step 1 — Create the GitHub repo (Luke, ~5 min)
1. On GitHub, signed in as **lukeleslie-stack**, create a new repository named **`luke-portfolio`**. Public is fine (a portfolio is public anyway); private also works.
2. Upload this whole folder to it — either:
   - `git init && git add . && git commit -m "Portfolio v3 + Decap CMS" && git branch -M main && git remote add origin https://github.com/lukeleslie-stack/luke-portfolio.git && git push -u origin main`
   - or use GitHub's web upload (Add file → Upload files) for the whole folder.
3. **Nothing has been pushed from here** — no GitHub credentials were given, so this package is local only until Luke (or someone with push access) runs the push above.

### Step 2 — Hosting: pick ONE (both free)
**Option A — Netlify (recommended, because it makes the admin login easy):**
1. Netlify → Add new site → Import an existing project → GitHub → pick `lukeleslie-stack/luke-portfolio`.
2. Build command: *(leave empty)*. Publish directory: `.` (the repo root — `netlify.toml` already sets this).
3. Deploy. You get a free URL like `https://luke-portfolio.netlify.app`. A custom domain (~$10–15/year) can be added later; the free URL works fine meanwhile.

**Option B — Cloudflare Pages:**
1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick the repo.
2. Build command: *(leave empty)*. Build output directory: `/`.
3. Deploy. Free URL like `https://luke-portfolio.pages.dev` (this is the `site_url` already in `admin/config.yml` — update it if you use Netlify's URL instead).

### Step 3 — Make the admin login work (the one fiddly bit)
Decap CMS talks to GitHub, but GitHub does not allow a browser-only login — it needs an OAuth helper. Pick the one that matches your hosting:
- **If you used Netlify (recommended):** Netlify dashboard → Site settings → Identity → Enable Identity. Then Identity → Services → Enable Git Gateway. Then Identity → Invite users → invite **lukeleslie.business@gmail.com**. Set Registration to *Invite only*. That is the whole login system — no extra code.
- **If you used Cloudflare Pages:** you need a small OAuth proxy (Decap's `github-oauth-proxy`). Deploy it as a Cloudflare Worker following the Decap CMS docs ("GitHub backend" / "External OAuth clients"), then add its URL to `admin/config.yml` under `backend` as `auth_endpoint`. Do not skip this — without it, `/admin` will show a login error.

### Step 4 — Log in and edit (Luke)
1. Open `https://<your-site>/admin` and log in (Netlify Identity invite, or GitHub via the OAuth proxy).
2. You will see: **Site text, Projects, Client websites, Services & prices, FAQ**.
3. To swap a project: Projects → pick a project → change the image (upload a new one, or pick from Media), title, blurb, problem/approach/result → Save → **Publish**. The site rebuilds automatically (about a minute) and the live page updates. To add a project: Projects → New project, fill it in, Publish.
4. To change a price: Services & prices → pick a service → fill in `Price` → Publish. Leave it blank and the site shows "Price on enquiry".
5. Every save is a commit in GitHub, so any change can be undone from the repo history.

### Step 5 — Brief form: Web3Forms (wired — 2026-11-13)
The form is already wired, exactly as the live site is: it POSTs to
`https://api.web3forms.com/submit` with Luke's public access key, subject
"New project brief — Luke portfolio", a honeypot, and fields name, email,
project_type, timeline, message. Briefs land at
**lukeleslie.business@gmail.com**; success shows "Brief sent — I'll reply
within 24 hours" and the copy-brief fallback is kept. Before going live,
confirm it with one real test submission and check the inbox (and spam once).
Web3Forms Free: $0, 250 submissions/month, 1 recipient, no card. No
auto-reply on the free tier. If the hosted domain changes, update the
Website URL in the Web3Forms dashboard (it was set to `localhost` for
testing).

## Still needed before going live — blockers
1. **GitHub push access** — the repo `lukeleslie-stack/luke-portfolio` does not exist yet and nothing here has been pushed. Needs Luke (or someone with his GitHub login) to create the repo and push this folder.
2. **Web3Forms test submission** — the form is wired (key + endpoint in place); confirm it with one real test submission once hosted and check the inbox (and spam once).
3. **Starting prices** — Luke said "leave it for now". The admin has a price field per service, all blank, showing "Price on enquiry". If he wants prices shown, he just fills them in in the admin panel (or tells us the numbers).
4. **Hosting choice + admin auth** (Step 2–3 above) — Netlify + Identity is the simplest; Cloudflare Pages needs the OAuth proxy.
5. **Domain (optional)** — none chosen yet. The free `*.netlify.app` / `*.pages.dev` URL works until he picks a domain.

## What this package does NOT do
- It does not push anything to GitHub or create any accounts. The brief form is already wired to Web3Forms (see Step 5).
- It does not change the design, copy, projects or animations of the live site.
- It invents nothing: no testimonials, no prices, no client claims, no Italy / Computer Science degree mention anywhere.
- The old artifact site and the exported HTML copy remain the backup until the hosted version is live and tested.
