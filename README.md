at > /home/claude/al-bayan/README.md << 'EOF'
# Al-Bayan | البيان
### Quranic Tafseer & Translation Companion

> "And We send down of the Quran that which is healing and mercy for the believers." — Al-Isra 17:82

![Al-Bayan](https://img.shields.io/badge/Al--Bayan-Quranic%20Companion-059669?style=for-the-badge)
![Free](https://img.shields.io/badge/API-100%25%20Free-22c55e?style=for-the-badge)
![Groq](https://img.shields.io/badge/AI-Groq%20Llama%203.3-f97316?style=for-the-badge)
![React](https://img.shields.io/badge/Frontend-React%2018-61dafb?style=for-the-badge)
![Flask](https://img.shields.io/badge/Backend-Flask-000000?style=for-the-badge)

---

## What is Al-Bayan?

Al-Bayan is a full-stack AI-powered web application for exploring the Holy Quran. It provides detailed **Tafseer (تفسیر)** and **Tarjuma (ترجمہ)** in both **English and Urdu**, powered by Groq AI (free) and the alquran.cloud API (free).

---

## Features

- **💬 AI Tafseer Chat** — Ask anything about the Quran in English or Urdu. Get detailed tafseer from Ibn Kathir, Ma'ariful Quran, and classical scholars — streamed in real time
- **📊 Quran Stats** — 114 Surahs, 6,236 Ayaat, 30 Juz, 77,439 Words displayed on the home screen
- **🌟 Verse of the Day** — A beautiful daily Ayah with Arabic, English, and Urdu — changes every day
- **🗂️ Thematic Topics** — 16 curated Islamic topics (Sabr, Tawakkul, Jannah, etc.) — click any topic to see all related Ayaat from the entire Quran
- **🔍 AI Topic Discovery** — Type any topic and AI finds every related Ayah across all 6,236 Ayaat
- **📚 Quran Browser** — Browse all 114 Surahs with Arabic text, English (Sahih International) and Urdu (Junagarhi) translations side by side
- **🔎 Jump to Ayah** — Go directly to any Surah:Ayah instantly
- **🔖 Bookmarks** — Save your favourite Ayaat, view and delete them anytime
- **▶ Audio Recitation** — Play audio for each Ayah
- **🌙 Emerald Green Dark Theme** — Beautiful Islamic design with gold accents
- **🌐 Bilingual UI** — English and Urdu labels throughout

---

## Tech Stack

| Layer | Technology | Cost |
|---|---|---|
| Frontend | React 18 + Tailwind CSS + React Router | ✅ Free |
| Backend | Python Flask + SQLite | ✅ Free |
| AI Model | Groq — Llama 3.3 70B | ✅ Free |
| Quran Data | alquran.cloud API | ✅ Free |
| Fonts | Google Fonts (Amiri, Noto Nastaliq Urdu) | ✅ Free |

**Total cost to run: $0**

---

## Project Structure

```
al-bayan/
├── backend/
│   ├── app.py                  # Flask app factory
│   ├── database.py             # SQLite schema & helpers
│   ├── requirements.txt        # Python dependencies
│   ├── .env.example            # Environment variable template
│   └── routes/
│       ├── __init__.py
│       ├── chat.py             # Groq streaming chat + bookmarks
│       ├── quran.py            # Ayah, Surah, Search, VOTD, Stats
│       └── topics.py           # Topics + AI discovery + cache
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css            # Emerald green design system
        ├── utils/
        │   └── api.js           # All API calls + SSE streaming
        ├── components/
        │   ├── Layout.jsx       # Sidebar navigation
        │   └── AyahCard.jsx     # Arabic + EN + UR card component
        └── pages/
            ├── HomePage.jsx     # Stats + Verse of Day + quick prompts
            ├── ChatPage.jsx     # AI streaming chat
            ├── TopicsPage.jsx   # Topic browser + AI discovery
            ├── QuranBrowserPage.jsx  # Surah/Ayah explorer
            └── BookmarksPage.jsx     # Saved Ayaat
```

---

## Getting Started

### Prerequisites
- Python 3.9 or higher
- Node.js 18 or higher
- A free Groq API key

### Step 1 — Get Your Free Groq API Key

1. Go to **https://console.groq.com/keys**
2. Sign up / log in (free, no credit card)
3. Click **"Create API Key"**
4. Copy the key — it starts with `gsk_...`

### Step 2 — Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/al-bayan.git
cd al-bayan
```

### Step 3 — Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate it
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create your .env file
cp .env.example .env
```

Open `.env` and add your key:
```
GROQ_API_KEY=gsk_your_key_here
DATABASE_PATH=al_bayan.db
FLASK_ENV=development
FLASK_DEBUG=1
```

Run the backend:
```bash
python app.py
```

Backend starts at **http://localhost:5000**

### Step 4 — Frontend Setup

Open a **new terminal**:

```bash
cd frontend
npm install
npm run dev
```

Frontend starts at **http://localhost:5173**

Open your browser → **http://localhost:5173** 🎉

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/chat/message` | SSE streaming chat with Groq |
| POST | `/api/chat/save` | Save conversation |
| GET | `/api/chat/history` | Get past conversations |
| GET | `/api/chat/bookmarks` | Get all bookmarks |
| POST | `/api/chat/bookmarks` | Add a bookmark |
| DELETE | `/api/chat/bookmarks/:id` | Remove a bookmark |
| GET | `/api/quran/votd` | Verse of the Day |
| GET | `/api/quran/stats` | Quran statistics |
| GET | `/api/quran/ayah/:surah/:ayah` | Single Ayah |
| GET | `/api/quran/surah/:num` | Full Surah |
| GET | `/api/quran/surah/list` | All 114 Surahs |
| GET | `/api/quran/search?q=` | Search Quran text |
| GET | `/api/topics/list` | All predefined topics |
| GET | `/api/topics/:id/ayaat` | Ayaat for a topic |
| POST | `/api/topics/discover` | AI discover custom topic |
| POST | `/api/topics/:id/refresh` | Clear topic cache |

---

## Deployment (Free Options)

### Backend — Render.com (Free)
1. Push your code to GitHub
2. Go to **render.com** → New Web Service
3. Connect your repo, set root to `backend/`
4. Build command: `pip install -r requirements.txt`
5. Start command: `gunicorn "app:create_app()" --bind 0.0.0.0:5000`
6. Add environment variable: `GROQ_API_KEY=gsk_...`

### Frontend — Vercel (Free)
1. Go to **vercel.com** → New Project
2. Connect your GitHub repo, set root to `frontend/`
3. Vercel auto-detects Vite — just click Deploy
4. Update `vite.config.js` proxy target to your Render backend URL

---

## Credits

- **Quran Text & Translations** — [alquran.cloud](https://alquran.cloud) (free API)
- **AI Engine** — [Groq](https://groq.com) — Llama 3.3 70B (free)
- **Tafseer Sources** — Ibn Kathir, Ma'ariful Quran (Mufti Shafi Usmani), Jalalayn
- **Arabic Font** — [Amiri](https://fonts.google.com/specimen/Amiri) via Google Fonts
- **Urdu Font** — [Noto Nastaliq Urdu](https://fonts.google.com/noto/specimen/Noto+Nastaliq+Urdu) via Google Fonts

---

## Contributing

Pull requests are welcome! For major changes please open an issue first.

---

## License

MIT License — free to use, modify, and distribute.

---

*Built with ❤️ for the Muslim Ummah*
