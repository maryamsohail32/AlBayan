import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { fetchSurahList, fetchSurah, fetchAyah } from '../utils/api'
import AyahCard from '../components/AyahCard'

const POPULAR = [
  { label:'Ayatul Kursi', s:2, a:255 },
  { label:'Al-Fatiha 1:1', s:1, a:1 },
  { label:'Al-Baqarah 2:286', s:2, a:286 },
  { label:'Al-Ikhlas 112:1', s:112, a:1 },
  { label:'Ya-Sin 36:1', s:36, a:1 },
  { label:'Al-Mulk 67:1', s:67, a:1 },
  { label:'Ar-Rahman 55:1', s:55, a:1 },
  { label:'Al-Kahf 18:1', s:18, a:1 },
]

export default function QuranBrowserPage() {
  const navigate = useNavigate()
  const [surahs, setSurahs]       = useState([])
  const [search, setSearch]       = useState('')
  const [selected, setSelected]   = useState(null)
  const [surahData, setSurahData] = useState(null)
  const [loading, setLoading]     = useState(false)
  const [tab, setTab]             = useState('surah')
  const [jS, setJS]               = useState('')
  const [jA, setJA]               = useState('')
  const [jumped, setJumped]       = useState(null)
  const [jumpLoad, setJumpLoad]   = useState(false)

  useEffect(() => { fetchSurahList().then(setSurahs).catch(() => toast.error('Failed to load surahs')) }, [])

  const filtered = surahs.filter(s =>
    s.name_en.toLowerCase().includes(search.toLowerCase()) ||
    s.name_ar.includes(search) ||
    String(s.number).includes(search)
  )

  async function selectSurah(s) {
    setSelected(s); setSurahData(null); setJumped(null); setLoading(true)
    try { setSurahData(await fetchSurah(s.number)) }
    catch { toast.error('Failed to load Surah') }
    finally { setLoading(false) }
  }

  async function handleJump(e) {
    e.preventDefault()
    const s = parseInt(jS), a = parseInt(jA)
    if (!s || s<1 || s>114) { toast.error('Surah must be 1–114'); return }
    if (!a || a<1) { toast.error('Invalid Ayah number'); return }
    setJumpLoad(true); setJumped(null)
    try { setJumped(await fetchAyah(s, a)) }
    catch { toast.error(`Surah ${s}:${a} not found`) }
    finally { setJumpLoad(false) }
  }

  function tafseer(ayah) {
    navigate('/chat', { state: { initialMessage: `Full tafseer of Surah ${ayah.surah_name_en} ${ayah.surah_number}:${ayah.ayah_number || ayah.number} in English and Urdu` } })
  }

  const BtnTab = ({ id, label }) => (
    <button onClick={() => setTab(id)}
      style={{ flex:1, padding:'0.5rem', fontSize:'0.8rem', fontWeight:500, borderRadius:'0.6rem', border:'none', cursor:'pointer', transition:'all 0.2s',
        background: tab===id ? 'var(--em)' : 'transparent', color: tab===id ? '#fff' : 'var(--muted)' }}>
      {label}
    </button>
  )

  return (
    <div style={{ display:'flex', height:'100%' }}>

      {/* Sidebar */}
      <div style={{ width:240, flexShrink:0, display:'flex', flexDirection:'column', background:'var(--surf)', borderRight:'1px solid var(--border)' }}>
        <div style={{ display:'flex', gap:4, padding:'0.5rem', borderBottom:'1px solid var(--border)' }}>
          <BtnTab id="surah" label="📚 Surahs" />
          <BtnTab id="jump"  label="🔎 Jump" />
        </div>

        {tab==='surah' ? (
          <>
            <div style={{ padding:'0.5rem' }}>
              <input className="input-field" style={{ fontSize:'0.8rem' }} placeholder="Search surahs…" value={search} onChange={e=>setSearch(e.target.value)} />
            </div>
            <div style={{ flex:1, overflowY:'auto' }}>
              {filtered.map(s => {
                const active = selected?.number === s.number
                return (
                  <button key={s.number} onClick={() => selectSurah(s)}
                    style={{ width:'100%', display:'flex', alignItems:'center', gap:'0.6rem', padding:'0.55rem 0.75rem', border:'none', borderBottom:'1px solid var(--border)', cursor:'pointer', textAlign:'left', transition:'all 0.2s',
                      background: active ? 'var(--em)' : 'transparent' }}>
                    <div style={{ width:28, height:28, borderRadius:8, background: active ? 'rgba(255,255,255,0.2)' : 'var(--surf2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.7rem', fontWeight:700, color: active ? '#fff' : 'var(--muted)', flexShrink:0 }}>
                      {s.number}
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:'0.78rem', fontWeight:500, overflow:'hidden', whiteSpace:'nowrap', textOverflow:'ellipsis', color: active ? '#fff' : 'var(--text)' }}>{s.name_en}</div>
                    </div>
                    <div className="arabic-text" style={{ fontSize:'0.85rem', lineHeight:1.2, flexShrink:0, color: active ? 'rgba(255,255,255,0.8)' : 'var(--muted)' }}>{s.name_ar}</div>
                  </button>
                )
              })}
            </div>
          </>
        ) : (
          <div style={{ padding:'0.75rem', flex:1, overflowY:'auto' }}>
            <p style={{ fontSize:'0.75rem', color:'var(--muted)', marginBottom:'0.75rem' }}>Jump to any Ayah directly.</p>
            <form onSubmit={handleJump} style={{ display:'flex', flexDirection:'column', gap:'0.5rem', marginBottom:'1rem' }}>
              <div>
                <label style={{ fontSize:'0.72rem', color:'var(--muted)', display:'block', marginBottom:3 }}>Surah (1–114)</label>
                <input className="input-field" type="number" min={1} max={114} placeholder="e.g. 2" value={jS} onChange={e=>setJS(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize:'0.72rem', color:'var(--muted)', display:'block', marginBottom:3 }}>Ayah Number</label>
                <input className="input-field" type="number" min={1} placeholder="e.g. 255" value={jA} onChange={e=>setJA(e.target.value)} />
              </div>
              <button className="btn-em" type="submit" disabled={jumpLoad} style={{ width:'100%' }}>
                {jumpLoad ? 'Loading…' : '→ Go to Ayah'}
              </button>
            </form>
            <p style={{ fontSize:'0.72rem', fontWeight:600, color:'var(--muted)', marginBottom:'0.5rem', textTransform:'uppercase', letterSpacing:'0.08em' }}>Popular</p>
            {POPULAR.map(({ label, s, a }) => (
              <button key={label} onClick={() => { setJS(String(s)); setJA(String(a)) }}
                style={{ width:'100%', textAlign:'left', fontSize:'0.75rem', padding:'0.4rem 0.6rem', borderRadius:'0.5rem', border:'none', cursor:'pointer', marginBottom:3, background:'var(--surf2)', color:'var(--muted)', transition:'all 0.2s' }}>
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main */}
      <div style={{ flex:1, overflowY:'auto', padding:'1.5rem 1rem' }}>
        <div style={{ maxWidth:680, margin:'0 auto' }}>

          {/* Jump result */}
          {tab==='jump' && jumped && (
            <div>
              <h2 style={{ color:'var(--text)', marginBottom:'1rem' }}>{jumped.surah_name_en} {jumped.surah_number}:{jumped.ayah_number}</h2>
              <AyahCard ayah={jumped} onAskTafseer={tafseer} />
            </div>
          )}
          {tab==='jump' && !jumped && !jumpLoad && (
            <div style={{ textAlign:'center', paddingTop:'5rem' }}>
              <div className="arabic-text" style={{ fontSize:'3rem', color:'var(--em-l)', marginBottom:'0.5rem' }}>القرآن</div>
              <p style={{ color:'var(--muted)' }}>Enter a Surah and Ayah number to jump directly</p>
            </div>
          )}

          {/* Empty surah state */}
          {tab==='surah' && !selected && (
            <div style={{ textAlign:'center', paddingTop:'5rem' }}>
              <div className="arabic-text" style={{ fontSize:'3rem', color:'var(--em-l)', marginBottom:'0.5rem' }}>القرآن الكريم</div>
              <h2 style={{ color:'var(--text)', marginBottom:'0.5rem' }}>Quran Browser</h2>
              <p style={{ color:'var(--muted)', fontSize:'0.875rem' }}>Select any of the 114 Surahs from the left</p>
              <p className="urdu-text" style={{ color:'var(--muted)', fontSize:'0.8rem', marginTop:'0.5rem' }}>بائیں طرف سے کوئی سورۃ منتخب کریں</p>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div style={{ textAlign:'center', paddingTop:'5rem' }}>
              <div style={{ display:'flex', gap:6, justifyContent:'center', marginBottom:'1rem' }}>
                <span className="dot"/><span className="dot"/><span className="dot"/>
              </div>
              <p style={{ color:'var(--muted)' }}>Loading Surah…</p>
            </div>
          )}

          {/* Surah content */}
          {tab==='surah' && selected && surahData && !loading && (
            <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
              {/* Surah header */}
              <div className="card" style={{ padding:'1.5rem', textAlign:'center' }}>
                <div className="arabic-text" style={{ fontSize:'2rem', color:'var(--em-l)', marginBottom:'0.25rem' }}>{surahData.surah_name_ar}</div>
                <h2 style={{ color:'var(--text)', fontSize:'1.3rem', margin:'0 0 0.25rem' }}>{surahData.surah_name_en}</h2>
                <p style={{ color:'var(--muted)', fontSize:'0.85rem', marginBottom:'1rem' }}>Surah {surahData.surah_number} • {surahData.total_ayaat} Ayaat</p>
                {surahData.surah_number !== 1 && surahData.surah_number !== 9 && (
                  <div className="arabic-text" style={{ fontSize:'1.2rem', color:'var(--muted)', marginBottom:'1rem' }}>
                    بِسۡمِ اللّٰہِ الرَّحۡمٰنِ الرَّحِیۡمِ
                  </div>
                )}
                <button className="btn-em" onClick={() => navigate('/chat', { state: { initialMessage: `Overview and tafseer introduction of Surah ${surahData.surah_name_en} in English and Urdu` } })}>
                  💬 Surah Overview & Tafseer
                </button>
              </div>

              {/* All ayaat */}
              {surahData.ayaat.map((ayah, i) => (
                <AyahCard key={i} ayah={{ ...ayah, surah_number:surahData.surah_number, surah_name_en:surahData.surah_name_en, surah_name_ar:surahData.surah_name_ar }} onAskTafseer={tafseer} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
