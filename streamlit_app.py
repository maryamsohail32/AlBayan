"""Al-Bayan free Streamlit entry point.

Retrieval-first: verses are fetched from AlQuran Cloud before any LLM
call, the model may only answer from those verses, and every answer is
shown together with its sources. Without a GROQ_API_KEY secret the app
still works in retrieval-only (verse search) mode.

Deploy free on Streamlit Community Cloud: main file = streamlit_app.py,
add GROQ_API_KEY under App settings -> Secrets (never commit it).
"""

import os
import re
from datetime import datetime, timedelta
from urllib.parse import quote
from zoneinfo import ZoneInfo

import requests
import streamlit as st

API = "https://api.alquran.cloud/v1"
EDITIONS = {"English": "en.sahih", "اردو": "ur.jalandhry"}
STOP = {"what", "does", "the", "quran", "say", "about", "is", "are", "a", "an",
        "of", "in", "on", "and", "or", "to", "for", "me", "tell", "explain"}
LABELS = {
    "English": {
        "ask": "Ask with citations", "search": "Search verses",
        "q": "Your question", "kw": "Keyword (e.g. patience)",
        "go": "Search", "sources": "Sources (retrieved verses)",
        "no_key": "No GROQ_API_KEY secret set: showing retrieved verses only.",
        "none": "No matching verses found. Try a shorter keyword.",
        "note": "Study aid only, not a fatwa. Verify citations in the sources below.",
    },
    "اردو": {
        "ask": "حوالوں کے ساتھ سوال", "search": "آیات تلاش کریں",
        "q": "آپ کا سوال", "kw": "کلیدی لفظ (مثلاً صبر)",
        "go": "تلاش کریں", "sources": "حوالے (منتخب آیات)",
        "no_key": "GROQ_API_KEY موجود نہیں: صرف منتخب آیات دکھائی جا رہی ہیں۔",
        "none": "کوئی آیت نہیں ملی۔ مختصر لفظ آزمائیں۔",
        "note": "یہ صرف مطالعے کی مدد ہے، فتویٰ نہیں۔ نیچے حوالے ضرور جانچیں۔",
    },
}


def search_verses(query, edition, limit=6):
    """Return matching verses; try the phrase, then single keywords."""
    words = [w for w in re.findall(r"[^\s?.,!]+", query.lower()) if w not in STOP]
    candidates = [query.strip()] + words[:4]
    seen = set()
    for term in candidates:
        if not term or term in seen:
            continue
        seen.add(term)
        try:
            r = requests.get(f"{API}/search/{quote(term)}/all/{edition}", timeout=15)
            matches = r.json().get("data", {}).get("matches", []) if r.ok else []
        except (requests.RequestException, ValueError):
            matches = []
        if matches:
            return matches[:limit]
    return []


def ref_of(match):
    surah = match.get("surah", {})
    return f"{surah.get('number')}:{match.get('numberInSurah')}"


def show_sources(matches, label, rtl):
    with st.expander(label, expanded=True):
        for m in matches:
            surah = m.get("surah", {})
            edition = (m.get("edition") or {}).get("identifier", "")
            st.markdown(f"**[{ref_of(m)}] {surah.get('englishName', '')}** · `{edition}`")
            text = m.get("text", "")
            if rtl:
                st.markdown(f'<div dir="rtl" style="text-align:right">{text}</div>',
                            unsafe_allow_html=True)
            else:
                st.write(text)


def answer(question, matches, language):
    key = os.environ.get("GROQ_API_KEY")
    if not key:
        try:
            key = st.secrets.get("GROQ_API_KEY")
        except Exception:
            key = None
    if not key:
        return None
    from groq import Groq  # imported lazily so search works without it

    context = "\n".join(f"[{ref_of(m)}] {m.get('text', '')}" for m in matches)
    system = (
        "You are Al-Bayan, a Quran study assistant. Answer ONLY from the "
        "retrieved verses below. Cite every claim inline like [2:153]. "
        "Never invent a verse, translation, hadith or reference. If the "
        "verses do not answer the question, say so plainly. Do not issue "
        f"a fatwa. Reply in {language}.\n\nRetrieved verses:\n{context}"
    )
    client = Groq(api_key=key)
    resp = client.chat.completions.create(
        model=os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile"),
        messages=[{"role": "system", "content": system},
                  {"role": "user", "content": question}],
        temperature=0.2, max_tokens=800,
    )
    return resp.choices[0].message.content


st.set_page_config(page_title="Al-Bayan", page_icon="📖")
st.title("📖 Al-Bayan — البیان")
language = st.radio("Language / زبان", list(EDITIONS), horizontal=True)
L = LABELS[language]
rtl = language == "اردو"
st.caption(L["note"])

tab_ask, tab_search = st.tabs([L["ask"], L["search"]])
with tab_ask:
    question = st.text_input(L["q"], key="question")
    if st.button(L["ask"], key="ask_btn") and question.strip():
        matches = search_verses(question, EDITIONS[language])
        if not matches:
            st.warning(L["none"])
        else:
            try:
                text = answer(question, matches, language)
            except Exception as exc:  # keep sources visible on LLM failure
                text = None
                st.error(f"Answer service unavailable: {type(exc).__name__}")
            if text:
                st.markdown(text)
            elif text is None:
                st.info(L["no_key"])
            show_sources(matches, L["sources"], rtl)
with tab_search:
    keyword = st.text_input(L["kw"], key="keyword")
    if st.button(L["go"], key="search_btn") and keyword.strip():
        matches = search_verses(keyword, EDITIONS[language], limit=20)
        if not matches:
            st.warning(L["none"])
        else:
            show_sources(matches, L["sources"], rtl)

# --- Namaz timings, live countdown + reminders (free AlAdhan, no key) ---
# Streamlit cannot push when the tab is closed, so reminders are an
# in-app alert while open plus a downloadable .ics calendar file.
# Later free phase: opt-in Telegram/email reminders.
PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"]
URDU = {"Fajr": "فجر", "Dhuhr": "ظہر", "Asr": "عصر",
        "Maghrib": "مغرب", "Isha": "عشاء", "Sunrise": "طلوع آفتاب"}


@st.cache_data(ttl=3600)
def fetch_prayers(city, country, method, date=""):
    url = "https://api.aladhan.com/v1/timingsByCity"
    if date:
        url += f"/{date}"
    r = requests.get(url, params={"city": city, "country": country,
                                   "method": method}, timeout=15)
    r.raise_for_status()
    return r.json()["data"]


def schedule(data, day):
    tz = ZoneInfo(data["meta"].get("timezone", "Asia/Karachi"))
    out = []
    for name in PRAYERS:
        hhmm = data["timings"][name].split()[0]
        when = datetime.strptime(hhmm, "%H:%M").replace(
            year=day.year, month=day.month, day=day.day, tzinfo=tz)
        out.append((name, when))
    return out


st.divider()
st.header("🕌 Namaz timings / نماز کے اوقات")
city = st.text_input("City / شہر", value="Karachi", key="city")
country = st.text_input("Country / ملک", value="Pakistan", key="country")
method = st.selectbox("Calculation method", [1, 2, 3, 4, 5], index=0,
                      help="1 = Univ. of Islamic Sciences, Karachi")
remind_min = st.slider("Remind me (minutes before, in-app)", 0, 60, 10)
try:
    prayer_data = fetch_prayers(city, country, method)
except Exception as exc:
    prayer_data = None
    st.error(f"Prayer times unavailable: {type(exc).__name__}")

if prayer_data:
    meta = prayer_data["meta"]
    st.caption(f"{prayer_data['date']['readable']} · {meta.get('timezone')} · "
               f"{meta['method']['name']} · Sunrise "
               f"{prayer_data['timings']['Sunrise'].split()[0]} · aladhan.com")

    @st.fragment(run_every="1s")
    def countdown():
        tz = ZoneInfo(meta.get("timezone", "Asia/Karachi"))
        now = datetime.now(tz)
        today = schedule(prayer_data, now.date())
        past = [(n, t) for n, t in today if t <= now]
        future = [(n, t) for n, t in today if t > now]
        if future:
            next_name, next_at = future[0]
            current_name, current_at = past[-1] if past else ("Isha", None)
        else:  # after Isha: next is tomorrow's Fajr
            current_name, current_at = past[-1]
            tomorrow = now.date() + timedelta(days=1)
            try:
                tdata = fetch_prayers(city, country, method,
                                      tomorrow.strftime("%d-%m-%Y"))
                next_name, next_at = schedule(tdata, tomorrow)[0]
            except Exception:
                next_name, next_at = "Fajr", today[0][1] + timedelta(days=1)
        left = max(int((next_at - now).total_seconds()), 0)
        hh, rem = divmod(left, 3600)
        mm, ss = divmod(rem, 60)
        c1, c2, c3 = st.columns(3)
        c1.metric("Current prayer / موجودہ نماز",
                  f"{current_name} {URDU[current_name]}")
        c2.metric("Next / اگلی نماز", f"{next_name} {URDU[next_name]}",
                  f"{next_at:%H:%M}")
        c3.metric("Time remaining / باقی وقت", f"{hh:02d}:{mm:02d}:{ss:02d}")
        if current_at:
            total = (next_at - current_at).total_seconds()
            done = (now - current_at).total_seconds()
            st.progress(min(max(done / total, 0.0), 1.0) if total else 0.0)
        for name, when in today:
            mark = "▶ current" if name == current_name and past else ""
            if name == next_name and future:
                mark = "⏳ next"
            st.write(f"**{name} {URDU[name]}** — {when:%H:%M} {mark}")
        if 0 < left <= remind_min * 60:
            flag = f"reminded-{next_name}-{next_at:%Y%m%d%H%M}"
            if not st.session_state.get(flag):
                st.session_state[flag] = True
                st.toast(f"🕌 {next_name} in {mm + 1} minutes")
            st.warning(f"Reminder: {next_name} at {next_at:%H:%M}.")

    countdown()
    tz_name = meta.get("timezone")
    ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Al-Bayan//EN"]
    for name, when in schedule(prayer_data, datetime.now(ZoneInfo(tz_name)).date()):
        stamp = f"{when:%Y%m%dT%H%M%S}"
        ics += ["BEGIN:VEVENT", f"UID:{name}-{stamp}@al-bayan",
                f"DTSTART;TZID={tz_name}:{stamp}",
                f"SUMMARY:{name} prayer", "BEGIN:VALARM",
                f"TRIGGER:-PT{remind_min}M", "ACTION:DISPLAY",
                f"DESCRIPTION:{name} in {remind_min} minutes",
                "END:VALARM", "END:VEVENT"]
    ics.append("END:VCALENDAR")
    st.download_button("Download calendar reminders (.ics)",
                       "\r\n".join(ics), file_name="al-bayan-prayers.ics",
                       mime="text/calendar")
