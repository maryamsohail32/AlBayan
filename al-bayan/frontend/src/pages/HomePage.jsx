import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchVOTD, fetchStats } from '../utils/api'

const QUICK = [
  { text: "Read Ayatul Kursi (2:255) with citation",          ur: "آیت الکرسی کی تفسیر" },
  { text: "Read Surah Al-Fatiha (1:1) with citation",            ur: "سورۃ الفاتحہ کی تفسیر" },
  { text: "What does Quran say about patience?",   ur: "صبر کے بارے میں قرآن" },
  { text: "Ayaat about gratitude (Shukr)",         ur: "شکر کی آیات" },
  { text: "What does the Quran say about trust in Allah?",        ur: "توکل قرآن میں" },
  { text: "Day of Judgment — key Ayaat",           ur: "قیامت کی آیات" },
]

export default function HomePage() {
  const navigate = useNavigate()
  const [votd, setVotd]     = useState(null)
  const [stats, setStats]   = useState(null)
  const [query, setQuery]   = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([fetchVOTD(), fetchStats()])
      .then(([v, s]) => { setVotd(v); setStats(s) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  function go(msg) {
    navigate('/chat', { state: { initialMessage: msg } })
  }

  function handleSearch(e) {
    e.preventDefault()
    if (query.trim()) go(query.trim())
  }

  return (
    <div style={{ maxWidth: 860, margin: '0 auto', padding: '1.5rem 1rem 3rem' }}>

      {/* ── Hero ── */}
      <div style={{ textAlign:'center', padding:'2rem 0 1.5rem' }}>
        <div className="arabic-text" style={{ fontSize:'3rem', color:'var(--em-l)', marginBottom:'0.25rem' }}>البيان</div>
        <h1 style={{ fontSize:'1.75rem', fontWeight:700, color:'var(--text)', margin:'0 0 0.4rem' }}>Al-Bayan</h1>
        <p style={{ color:'var(--muted)', marginBottom:'0.25rem' }}>Quranic Translation and Cited Verse Companion</p>
        <p className="urdu-text" style={{ color:'var(--muted)', fontSize:'0.9rem' }}>قرآن کریم کی تفسیر و ترجمہ — اردو اور انگریزی میں</p>
      </div>

      {/* ── Search bar ── */}
      <form onSubmit={handleSearch} style={{ display:'flex', gap:'0.5rem', marginBottom:'2rem' }}>
        <input
          className="input-field"
          style={{ flex:1, fontSize:'0.95rem', padding:'0.75rem 1rem' }}
          placeholder="Ask about any Ayah or topic… (English یا اردو)"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <button className="btn-em" type="submit" style={{ padding:'0.75rem 1.5rem', fontSize:'0.95rem', flexShrink:0 }}>
          Ask →
        </button>
      </form>

      {/* ── Stats cards ── */}
      {loading ? (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem', marginBottom:'2rem' }}>
          {[0,1,2,3].map(i => (
            <div key={i} className="stat-card" style={{ height:90, background:'var(--surf2)' }} />
          ))}
        </div>
      ) : stats && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem', marginBottom:'2rem' }}>
          {[
            { val: stats.surahs.toLocaleString(),  label:'Surahs' },
            { val: stats.ayaat.toLocaleString(),   label:'Ayaat' },
            { val: stats.juz.toLocaleString(),     label:'Juz' },
            { val: stats.words.toLocaleString(),   label:'Words' },
          ].map(({ val, label }) => (
            <div key={label} className="stat-card animate-fade-in">
              <div className="stat-number">{val}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* ── Verse of the Day ── */}
      {votd && (
        <div className="card" style={{ marginBottom:'2rem', overflow:'hidden' }}>
          {/* Header */}
          <div style={{ padding:'0.75rem 1.25rem', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
              <span style={{ fontSize:'1rem' }}></span>
              <span style={{ fontSize:'0.8rem', fontWeight:600, color:'var(--gold-l)', textTransform:'uppercase', letterSpacing:'0.08em' }}>Verse of the Day</span>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
              <span style={{ fontSize:'0.75rem', fontWeight:600, color:'var(--em-l)' }}>{votd.surah_name_en} {votd.surah_number}:{votd.ayah_number}</span>
              <span className="arabic-text" style={{ fontSize:'0.85rem', color:'var(--muted)', lineHeight:1.2 }}>سورۃ {votd.surah_name_ar}</span>
            </div>
          </div>

          {/* Arabic */}
          <div style={{ padding:'1.5rem', background:'var(--surf2)', borderBottom:'1px solid var(--border)' }}>
            <p className="arabic-text" style={{ fontSize:'1.8rem', textAlign:'center', lineHeight:2.4 }}>
              {votd.arabic}
            </p>
          </div>

          {/* English */}
          <div style={{ padding:'1rem 1.25rem', borderBottom:'1px solid var(--border)' }}>
            <p style={{ color:'var(--text)', lineHeight:1.8, fontSize:'0.9rem', fontStyle:'italic' }}>
              {votd.translation_en}
            </p>
          </div>

          {/* Urdu */}
          <div style={{ padding:'1rem 1.25rem', borderBottom:'1px solid var(--border)' }}>
            <p className="urdu-text" style={{ color:'var(--text)', fontSize:'0.9rem' }}>
              {votd.translation_ur}
            </p>
          </div>

          {/* Actions */}
          <div style={{ padding:'0.75rem 1.25rem', display:'flex', gap:'0.5rem' }}>
            <button className="btn-em" style={{ fontSize:'0.8rem' }}
              onClick={() => go(`Give me the Read with citation of ${votd.surah_name_en} ${votd.surah_number}:${votd.ayah_number} in both English and Urdu`)}>
               Read with citation
            </button>
            <button className="btn-ghost" style={{ fontSize:'0.8rem' }}
              onClick={() => navigate('/quran')}>
              Browse Quran →
            </button>
          </div>
        </div>
      )}

      {/* ── Quick prompts ── */}
      <div>
        <h2 style={{ fontSize:'0.7rem', fontWeight:600, letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--muted)', marginBottom:'0.75rem' }}>
          Quick Questions
        </h2>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(240px, 1fr))', gap:'0.6rem' }}>
          {QUICK.map((q, i) => (
            <button key={i} onClick={() => go(q.text)}
              className="card animate-fade-in"
              style={{ padding:'0.875rem', textAlign:'left', cursor:'pointer', border:'1px solid var(--border)', transition:'all 0.2s', background:'var(--surf)' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--em)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
            >
              <span style={{ color:'var(--em-l)', marginRight:'0.4rem' }}></span>
              <span style={{ fontSize:'0.85rem', color:'var(--text)' }}>{q.text}</span>
              <p className="urdu-text" style={{ fontSize:'0.68rem', color:'var(--muted)', marginTop:'0.25rem' }}>{q.ur}</p>
            </button>
          ))}
        </div>
      </div>

      {/* ── Quranic quote ── */}
      <div className="card2" style={{ marginTop:'2rem', padding:'1.5rem', textAlign:'center' }}>
        <p className="arabic-text" style={{ fontSize:'1.4rem', marginBottom:'0.75rem' }}>
          ﴿ وَنُنَزِّلُ مِنَ الۡقُرۡاٰنِ مَا هُوَ شِفَآءٌ وَّرَحۡمَةٌ لِّلۡمُؤۡمِنِيۡنَ ﴾
        </p>
        <p style={{ fontSize:'0.85rem', fontStyle:'italic', color:'var(--muted)' }}>
          "And We send down of the Quran that which is healing and mercy for the believers." — Al-Isra 17:82
        </p>
      </div>
    </div>
  )
}
