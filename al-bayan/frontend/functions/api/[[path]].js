// Maryam Al-Bayan — free Cloudflare Pages Function (Workers) backend.
// Cited retrieval (RAG-style): answers are composed only from verses
// retrieved from the AlQuran Cloud API, each with its Qur'an reference.
// No paid AI model and no uncited generated claims are used.
const API = 'https://api.alquran.cloud/v1';
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS },
  });
async function getJSON(url) {
  const r = await fetch(url, { cf: { cacheTtl: 86400, cacheEverything: true } });
  if (!r.ok) throw new Error('Upstream ' + r.status);
  return r.json();
}
const EDITIONS = { en: 'en.asad', ur: 'ur.jalandhry', hi: 'hi.farooq', ms: 'ms.basmeih', tr: 'tr.diyanet', fa: 'fa.fooladvand', bn: 'bn.bengali', id: 'id.indonesian', fr: 'fr.hamidullah', es: 'es.cortes', de: 'de.bubenheim', ar: 'quran-uthmani' };
function ayahShape(editions) {
  const byLang = {};
  for (const e of editions) byLang[e.edition.language] = e;
  const ar = byLang.ar || editions[0];
  const en = byLang.en || {};
  const ur = byLang.ur || {};
  const translations = {};
  for (const [lang, e] of Object.entries(byLang)) if (lang !== 'ar') translations[lang] = e.text;
  return {
    surah_number: ar.surah.number,
    ayah_number: ar.numberInSurah,
    number_in_surah: ar.numberInSurah,
    global_number: ar.number,
    surah_name_en: ar.surah.englishName,
    surah_name_ar: ar.surah.name,
    name_en: ar.surah.englishName,
    name_ar: ar.surah.name,
    arabic: ar.text,
    text_ar: ar.text,
    translation_en: en.text || '',
    translation_ur: ur.text || '',
    translations,
    audio_url: 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/' + ar.number + '.mp3',
    tafseer_en: '',
    tafseer_ur: '',
    reference: ar.surah.number + ':' + ar.numberInSurah,
  };
}
async function fetchAyah(ref) {
  const j = await getJSON(API + '/ayah/' + ref + '/editions/quran-uthmani,en.asad,ur.jalandhry');
  return ayahShape(j.data);
}
async function searchVerses(keyword) {
  try {
    const j = await getJSON(API + '/search/' + encodeURIComponent(keyword) + '/all/en');
    return (j.data && j.data.matches) || [];
  } catch { return []; }
}
const TOPICS = [
  { id: 'patience', title_en: 'Patience (Sabr)', title_ur: 'صبر', subtitle_en: 'Verses on patience and perseverance', subtitle_ur: 'صبر اور استقامت کی آیات', icon: '', ayaat: [[2,153],[2,155],[3,200],[39,10],[94,5]] },
  { id: 'gratitude', title_en: 'Gratitude (Shukr)', title_ur: 'شکر', subtitle_en: 'Verses on thankfulness', subtitle_ur: 'شکر گزاری کی آیات', icon: '', ayaat: [[2,152],[14,7],[31,12],[55,13]] },
  { id: 'prayer', title_en: 'Prayer (Salah)', title_ur: 'نماز', subtitle_en: 'Verses on establishing prayer', subtitle_ur: 'نماز قائم کرنے کی آیات', icon: '', ayaat: [[2,43],[2,153],[11,114],[29,45]] },
  { id: 'charity', title_en: 'Charity (Sadaqah)', title_ur: 'صدقہ', subtitle_en: 'Verses on giving', subtitle_ur: 'صدقہ و خیرات کی آیات', icon: '', ayaat: [[2,261],[2,274],[9,60],[57,18]] },
  { id: 'mercy', title_en: 'Mercy (Rahmah)', title_ur: 'رحمت', subtitle_en: 'Verses on Allah\'s mercy', subtitle_ur: 'اللہ کی رحمت کی آیات', icon: '', ayaat: [[2,218],[7,156],[21,107],[39,53]] },
  { id: 'forgiveness', title_en: 'Forgiveness', title_ur: 'مغفرت', subtitle_en: 'Verses on seeking forgiveness', subtitle_ur: 'مغفرت کی آیات', icon: '', ayaat: [[3,135],[4,110],[39,53],[71,10]] },
  { id: 'knowledge', title_en: 'Knowledge', title_ur: 'علم', subtitle_en: 'Verses on seeking knowledge', subtitle_ur: 'علم حاصل کرنے کی آیات', icon: '', ayaat: [[2,269],[20,114],[39,9],[96,1]] },
];
const STOP = new Set('what does quran say about the a an and or of to in on for is are was were tell me please explain meaning verse verses ayah surah islam islamic allah prophet muhammad how why when who which can i we you he she they it this that with from into do did done have has had be been being will would should could may might must shall'.split(' '));
const SYNONYMS = { sabr: 'patience', shukr: 'gratitude', namaz: 'prayer', salah: 'prayer', salat: 'prayer', roza: 'fasting', sawm: 'fasting', zakat: 'charity', sadaqah: 'charity', rahmah: 'mercy', ilm: 'knowledge', dua: 'supplication', jannah: 'paradise', akhirah: 'hereafter', parents: 'parents', mother: 'mother', father: 'father', honesty: 'truth', truthfulness: 'truth' };
function keywords(message) {
  const words = message.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
  const out = [];
  for (const w of words) {
    const k = SYNONYMS[w] || w;
    if (!STOP.has(k) && k.length > 2 && !out.includes(k)) out.push(k);
  }
  return out;
}
async function chatAnswer(message) {
  const refMatch = message.match(/(\d{1,3})\s*:\s*(\d{1,3})/);
  if (refMatch) {
    try {
      const a = await fetchAyah(refMatch[1] + ':' + refMatch[2]);
      return '## Qur\'an ' + a.reference + ' — Surah ' + a.surah_name_en + '\n\n' + a.arabic + '\n\n> ' + a.translation_en + '\n> — Qur\'an ' + a.reference + ' (Surah ' + a.surah_name_en + ')\n\n' + (a.translation_ur ? '**Urdu translation:** ' + a.translation_ur + '\n\n' : '') + '### References\n- Qur\'an ' + a.reference + ' (Surah ' + a.surah_name_en + ') — AlQuran Cloud (Muhammad Asad translation)';
    } catch { /* fall through to search */ }
  }
  const keys = keywords(message);
  let matches = [];
  let used = '';
  for (const k of keys) {
    matches = await searchVerses(k);
    if (matches.length) { used = k; break; }
  }
  if (!matches.length) {
    return 'I could not find verses matching that question in the retrieved Qur\'an text, so I will not guess an answer. Please try a keyword such as **patience**, **gratitude**, **prayer**, **charity**, **mercy**, or ask for a specific verse like **2:153**.';
  }
  const seen = new Set();
  const top = [];
  for (const m of matches) {
    const ref = m.surah.number + ':' + m.numberInSurah;
    if (!seen.has(ref)) { seen.add(ref); top.push(m); }
    if (top.length >= 5) break;
  }
  const verses = top.map(m => '> ' + m.text + '\n> — Qur\'an ' + m.surah.number + ':' + m.numberInSurah + ' (Surah ' + m.surah.englishName + ')').join('\n\n');
  const refs = top.map(m => '- Qur\'an ' + m.surah.number + ':' + m.numberInSurah + ' (Surah ' + m.surah.englishName + ')').join('\n');
  return '## What the Qur\'an says about “' + used + '”\n\n' +
    'These verses were retrieved for your question. Read them in context and reflect on how they address “' + used + '”:\n\n' +
    verses + '\n\n' +
    '**Note:** This answer is composed only from the cited verses above (retrieval-based, AlQuran Cloud, Muhammad Asad translation). For personal rulings or detailed tafseer, please consult a qualified scholar.\n\n' +
    '### References\n' + refs;
}
export async function onRequest(context) {
  const { request, params } = context;
  if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });
  const url = new URL(request.url);
  const path = (Array.isArray(params.path) ? params.path.join('/') : params.path || '').replace(/\/+$/, '');
  try {
    if (path === 'health' || path === '') return json({ ok: true, service: 'maryam-al-bayan-worker', cited_rag: true });
    if (path === 'quran/stats') return json({ total_surahs: 114, total_ayahs: 6236, total_ayaat: 6236, surahs: 114, ayaat: 6236, topics: TOPICS.length, languages: 8, juz: 30, words: 77430, letters: 323015 });
    if (path === 'quran/votd') {
      const day = Math.floor(Date.now() / 86400000);
      return json(await fetchAyah(String((day % 6236) + 1)));
    }
    if (path === 'quran/surah/list') {
      const j = await getJSON(API + '/surah');
      return json(j.data.map(s => ({
        number: s.number, name_en: s.englishName, name_ar: s.name,
        name_meaning: s.englishNameTranslation, english_name: s.englishName,
        revelation_type: s.revelationType, number_of_ayahs: s.numberOfAyahs, ayah_count: s.numberOfAyahs,
      })));
    }
    let m = path.match(/^quran\/surah\/(\d{1,3})$/);
    if (m) {
      const langs = (url.searchParams.get('translations') || 'en,ur').split(',').map(s => s.trim()).filter(Boolean);
      const editions = ['quran-uthmani', ...langs.map(l => EDITIONS[l] || 'en.asad')].join(',');
      const j = await getJSON(API + '/surah/' + m[1] + '/editions/' + editions);
      const [first, ...rest] = j.data;
      const ayahs = first.ayahs.map((a, i) => ayahShape([a, ...rest.map(e => e.ayahs[i])].map((x, k) => ({ ...x, surah: { number: j.data[k].number, englishName: j.data[k].englishName, name: j.data[k].name }, edition: j.data[k].edition }))));
      return json({
        number: first.number, name_en: first.englishName, name_ar: first.name,
        name_meaning: first.englishNameTranslation, revelation_type: first.revelationType,
        number_of_ayahs: first.numberOfAyahs, ayahs,
      });
    }
    m = path.match(/^quran\/ayah\/(\d{1,3})\/(\d{1,3})$/);
    if (m) return json(await fetchAyah(m[1] + ':' + m[2]));
    if (path === 'quran/search') {
      const q = url.searchParams.get('q') || '';
      const matches = q ? await searchVerses(q) : [];
      const results = matches.slice(0, 30).map(x => ({
        surah_number: x.surah.number, ayah_number: x.numberInSurah,
        surah_name_en: x.surah.englishName, surah_name_ar: x.surah.name,
        text: x.text, translation_en: x.text, reference: x.surah.number + ':' + x.numberInSurah,
      }));
      return json({ query: q, count: results.length, results, matches: results });
    }
    if (path === 'topics/list') return json(TOPICS.map(({ ayaat, ...t }) => ({ ...t, name_en: t.title_en, name_ur: t.title_ur, name: t.title_en, title: t.title_en, description_en: t.subtitle_en, description_ur: t.subtitle_ur, ayah_count: ayaat.length })));
    m = path.match(/^topics\/([a-z-]+)\/ayaat$/);
    if (m) {
      const topic = TOPICS.find(t => t.id === m[1]);
      if (!topic) return json({ detail: 'Topic not found' }, 404);
      return json({ topic: topic.id, ayaat: topic.ayaat.map(([surah, ayah]) => ({ surah, ayah })) });
    }
    if (path === 'topics/discover' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const topic = String(body.topic || '').trim();
      const keys = keywords(topic);
      let matches = [];
      for (const k of keys) { matches = await searchVerses(k); if (matches.length) break; }
      const seen = new Set(); const ayaat = [];
      for (const x of matches) {
        const ref = x.surah.number + ':' + x.numberInSurah;
        if (!seen.has(ref)) { seen.add(ref); ayaat.push({ surah: x.surah.number, ayah: x.numberInSurah }); }
        if (ayaat.length >= 12) break;
      }
      return json({ topic, found: ayaat.length > 0, count: ayaat.length, ayaat });
    }
    if (path === 'chat/bookmarks') {
      if (request.method === 'GET') return json([]);
      if (request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        return json({ id: Date.now(), ...body, note: 'Bookmarks are not persisted by the free Worker yet.' }, 201);
      }
    }
    if (/^chat\/bookmarks\/\d+$/.test(path) && request.method === 'DELETE') return json({ ok: true });
    if (path === 'chat/message' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const message = String(body.message || '').trim();
      const answer = message ? await chatAnswer(message) : 'Please ask a question, for example: “What does the Qur\'an say about patience?”';
      const chunks = answer.match(/[\s\S]{1,80}/g) || [];
      const stream = new ReadableStream({
        start(controller) {
          const enc = new TextEncoder();
          for (const c of chunks) controller.enqueue(enc.encode('data: ' + JSON.stringify({ text: c }) + '\n\n'));
          controller.enqueue(enc.encode('data: ' + JSON.stringify({ done: true }) + '\n\n'));
          controller.close();
        },
      });
      return new Response(stream, { headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', ...CORS } });
    }
    return json({ detail: 'Not found: /api/' + path }, 404);
  } catch (e) {
    return json({ detail: 'Worker error: ' + e.message }, 502);
  }
}
