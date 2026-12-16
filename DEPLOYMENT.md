# Deploying Al-Bayan (free only, no card)

## Option A — Streamlit Community Cloud (recommended, free)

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

## Option B — Hugging Face Spaces (free CPU)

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

## Known gaps in the existing Flask + React app (`al-bayan/`)

- `backend/routes/chat.py` is **not RAG**: it sends the question
  straight to Groq with no retrieval and no structured citations.
- `backend/app.py`: `debug=True`, hardcoded port 5000 (no `PORT`
  env), CORS limited to localhost, no module-level `app` for
  `gunicorn app:app`.
- `frontend/src/utils/api.js` uses `/api` (Vite dev proxy to
  localhost:5000 only); there is no `VITE_API_URL` for deploys.
- Quran search is English-only (`en.sahih`); no Urdu search,
  caching, or source/edition attribution in responses.
- Topics are LLM-generated ayah references, cached without
  validating them against AlQuran Cloud.
- No tests, CI, LICENSE, `.env.example`, rate limiting, or auth;
  SQLite bookmarks are shared/ephemeral on free hosts.
- Root `README.md` starts with a stray shell line, uses
  `YOUR_USERNAME` in the clone URL, and its Render/Vercel steps
  do not match the nested `al-bayan/` paths.

## Next steps (in order)

1. Deploy Option A and add the Groq secret.
2. Fix README clone URL/paths and remove the stray first line.
3. Port cited retrieval into `chat.py` (return `sources[]`), add
   Urdu search + edition attribution, lower temperature.
4. Add tests + GitHub Actions CI; add `.env.example`.
