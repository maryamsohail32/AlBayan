# Al-Bayan | البيان

**Live app: https://maryam-al-bayan.pages.dev/**

A bilingual (English / Urdu) Qur'anic study app with cited verse retrieval and namaz timings with a next-prayer countdown.

> "And We send down of the Qur'an that which is healing and mercy for the believers." — Al-Isra 17:82

## What it does

- **Cited Verse Chat** — ask a question or pick a topic and get relevant Qur'an verses back with their references (surah and ayah), Arabic text, and English/Urdu translation.
- **Topics** — browse verses by theme, such as patience, gratitude, and mercy.
- **Qur'an Browser** — read surahs and search verses.
- **Verse of the Day** and Qur'an statistics.
- **Namaz Timings & Countdown** — daily prayer times (Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha) for a chosen city and country, with a live countdown to the next prayer. Times come from the AlAdhan API using the University of Islamic Sciences, Karachi calculation method.
- **Bookmarks** page for saved verses in the app.

## Honest scope

Al-Bayan is a **retrieval** tool, not a scholar and not generative tafseer. The chat does not write its own religious explanations: a Cloudflare Worker searches the Qur'an text and returns matching verses with citations, so every answer can be checked against its source. It uses no paid AI model. For interpretation, rulings, or personal guidance, please consult qualified scholars and trusted translations.

## Tech stack

- **Frontend:** React 18 + Vite 5 + Tailwind CSS (`al-bayan/frontend`)
- **Hosting:** Cloudflare Pages — https://maryam-al-bayan.pages.dev/
- **API:** Cloudflare Pages Function (Worker) at `al-bayan/frontend/functions/api/[[path]].js`, which performs the cited verse retrieval
- **Data sources:** [AlQuran Cloud](https://alquran.cloud/) for Qur'an text, translations, and search; [AlAdhan](https://aladhan.com/prayer-times-api) for namaz timings

## Run locally

```bash
git clone https://github.com/maryamsohail32/AlBayan.git
cd AlBayan/al-bayan/frontend
npm install
npm run dev
```

`npm run dev` starts the Vite frontend. The cited-chat API is a Cloudflare Pages Function, so it runs with the deployed Pages site (or a Pages preview deployment) rather than with Vite alone.

To build for production:

```bash
npm run build
```

## Deployment

The live site is deployed on **Cloudflare Pages** from this repository:

- Root directory: `al-bayan/frontend`
- Build command: `npm run build`
- Build output directory: `dist`

See [DEPLOYMENT.md](DEPLOYMENT.md) for the full deployment notes.

## Repository structure

```text
AlBayan/
├── README.md                  # this file
├── DEPLOYMENT.md              # Cloudflare Pages deployment notes
└── al-bayan/
    └── frontend/              # the live app
        ├── src/               # React source
        ├── functions/api/     # Cloudflare Pages Function (cited retrieval)
        └── package.json
```

## Author

Built by Maryam Sohail — https://github.com/maryamsohail32
