# Deploying Al-Bayan

## Live deployment — Cloudflare Pages

The live app is **https://maryam-al-bayan.pages.dev/**, deployed on
Cloudflare Pages from this repository:

- Root directory: `al-bayan/frontend`
- Build command: `npm run build`
- Build output directory: `dist`
- Cited verse retrieval runs in the Cloudflare Pages Function
  (Worker) at `al-bayan/frontend/functions/api/[[path]].js`.
  It retrieves verses with references from AlQuran Cloud; it is
  retrieval, not a scholar or generative tafseer, and uses no paid
  AI model.
- Namaz timings and the next-prayer countdown use the free
  AlAdhan API (University of Islamic Sciences, Karachi method).

The Streamlit notes below describe an alternative/legacy way to
run `streamlit_app.py`; they are not the live deployment above.

## Alternative — Streamlit Community Cloud (free)

1. Go to https://share.streamlit.io and sign in with GitHub
   (`maryamsohail32`). No payment card is required.
2. **Create app** → repository `maryamsohail32/AlBayan`, branch `main`,
   main file path `streamlit_app.py`.
3. In **Advanced settings → Secrets**, add (never commit this):

   ```toml
   GROQ_API_KEY = "your-groq-key"
   ```

4. Deploy. Root `requirements.txt` installs `streamlit`, `requests`,
   `groq`. Without the secret the app still runs in retrieval-only
   mode (verse search + Namaz timings, no AI answers).
5. Free apps sleep after inactivity and wake on the next visit;
   SQLite/bookmarks from the Flask app are **not** used here.

## Alternative — Hugging Face Spaces (free CPU)

Create a Streamlit Space, point it at this repo / copy
`streamlit_app.py` + `requirements.txt`, and add `GROQ_API_KEY`
under Space **Settings → Variables and secrets**.

## What the Streamlit app does

- **Cited answers (EN/اردو):** verses are retrieved from AlQuran
  Cloud first (`en.sahih` / `ur.jalandhry`); the LLM must answer
  only from them, cite `[surah:ayah]`, and the retrieved sources
  are always shown under the answer.
- **Namaz timings:** free AlAdhan API (no key), city/country +
  calculation method (default 1 = Karachi), all five timings
  (Fajr, Dhuhr, Asr, Maghrib, Isha), current prayer, next prayer
  and a live HH:MM:SS countdown, in-app reminder + `.ics`
  calendar download. Streamlit cannot push notifications when
  the tab is closed — a later free phase could add opt-in
  Telegram/email reminders.

## Known gaps in the legacy Flask app (`al-bayan/backend/`)

These gaps are in the legacy backend, not in the live Cloudflare
deployment above.

- `backend/routes/chat.py` is **not RAG**: it sends the question
  straight to Groq with no retrieval and no structured citations.
- `backend/app.py`: `debug=True`, hardcoded port 5000 (no `PORT`
  env), CORS limited to localhost, no module-level `app` for
  `gunicorn app:app`.
- Quran search is English-only (`en.sahih`); no Urdu search,
  caching, or source/edition attribution in responses.
- Topics are LLM-generated ayah references, cached without
  validating them against AlQuran Cloud.
- No tests, CI, LICENSE, `.env.example`, rate limiting, or auth;
  SQLite bookmarks are shared/ephemeral on free hosts.
