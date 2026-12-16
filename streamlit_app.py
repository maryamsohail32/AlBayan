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
from urllib.parse import quote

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


# --- Namaz timings + reminders (free AlAdhan API, no key) ---
# Plan/limits: Streamlit cannot push notifications when the tab is
# closed, so reminders are (1) an in-app next-prayer countdown/alert
# while the app is open and (2) a downloadable .ics calendar file.
# A later free phase could add opt-in Telegram/email reminders.
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

PRAYERS = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"]
st.divider()
st.header("🕌 Namaz timings / نماز کے اوقات")
city = st.text_input("City / شہر", value="Karachi", key="city")
country = st.text_input("Country / ملک", value="Pakistan", key="country")
method = st.selectbox("Calculation method", [1, 2, 3, 4, 5], index=0,
                      help="1 = Univ. of Islamic Sciences, Karachi")
remind_min = st.slider("Remind me (minutes before, in-app)", 0, 60, 10)
if st.button("Get prayer times", key="prayer_btn"):
    try:
        r = requests.get("https://api.aladhan.com/v1/timingsByCity",
                         params={"city": city, "country": country,
                                 "method": method}, timeout=15)
        data = r.json()["data"]
        timings, meta = data["timings"], data["meta"]
        tz = ZoneInfo(meta.get("timezone", "Asia/Karachi"))
        now = datetime.now(tz)
        st.caption(f"{data['date']['readable']} · {meta.get('timezone')} · "
                   f"{meta['method']['name']} · source: aladhan.com")
        upcoming = []
        for name in PRAYERS:
            hhmm = timings[name].split()[0]
            st.write(f"**{name}** — {hhmm}")
            when = datetime.strptime(hhmm, "%H:%M").replace(
                year=now.year, month=now.month, day=now.day, tzinfo=tz)
            if when > now:
                upcoming.append((when, name))
        if upcoming:
            when, name = min(upcoming)
            mins = int((when - now).total_seconds() // 60)
            st.success(f"Next: {name} at {when:%H:%M} (in {mins} min)")
            if mins <= remind_min:
                st.toast(f"🕌 {name} in {mins} minutes")
                st.warning(f"Reminder: {name} in {mins} minutes.")
        ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Al-Bayan//EN"]
        for name in PRAYERS:
            hhmm = timings[name].split()[0].replace(":", "")
            stamp = f"{now:%Y%m%d}T{hhmm}00"
            ics += ["BEGIN:VEVENT", f"UID:{name}-{stamp}@al-bayan",
                    f"DTSTART;TZID={meta.get('timezone')}:{stamp}",
                    f"SUMMARY:{name} prayer", "BEGIN:VALARM",
                    f"TRIGGER:-PT{remind_min}M", "ACTION:DISPLAY",
                    f"DESCRIPTION:{name} in {remind_min} minutes",
                    "END:VALARM", "END:VEVENT"]
        ics.append("END:VCALENDAR")
        st.download_button("Download calendar reminders (.ics)",
                           "\r\n".join(ics), file_name="al-bayan-prayers.ics",
                           mime="text/calendar")
    except Exception as exc:
        st.error(f"Prayer times unavailable: {type(exc).__name__}")
