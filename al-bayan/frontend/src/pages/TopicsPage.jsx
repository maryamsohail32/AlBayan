import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { fetchTopics, fetchTopicAyaat, fetchAyah, discoverTopic } from '../utils/api'
import AyahCard from '../components/AyahCard'

const COLORS = {
  teal:'#0f766e', amber:'#b45309', green:'#15803d', blue:'#1d4ed8',
  purple:'#7c3aed', red:'#b91c1c', coral:'#c2410c', pink:'#9d174d',
}

export default function TopicsPage() {
  const navigate = useNavigate()
  const [topics, setTopics]             = useState([])
  const [selected, setSelected]         = useState(null)
  const [topicData, setTopicData]       = useState(null)
  const [ayaatDetails, setAyaatDetails] = useState([])
  const [loadingTopic, setLoadingTopic] = useState(false)
  const [loadingAyaat, setLoadingAyaat] = useState(false)
  const [discoverQ, setDiscoverQ]       = useState('')
  const [discovering, setDiscovering]   = useState(false)
  const [discovered, setDiscovered]     = useState(null)
  const [tab, setTab]                   = useState('browse')

  useEffect(() => { fetchTopics().then(setTopics).catch(() => toast.error('Failed to load topics')) }, [])

  async function selectTopic(topic) {
    setSelected(topic); setTopicData(null); setAyaatDetails([]); setLoadingTopic(true)
    try {
      const data = await fetchTopicAyaat(topic.id)
      setTopicData(data); setLoadingTopic(false); setLoadingAyaat(true)
      const all = data.ayaat || []
      const results = []
      for (let i = 0; i < all.length; i += 5) {
        const batch = all.slice(i, i+5)
        const settled = await Promise.allSettled(batch.map(a => fetchAyah(a.surah, a.ayah)))
        settled.forEach((r, idx) => {
          if (r.status === 'fulfilled') results.push({ ...r.value, note: batch[idx]?.note, note_ur: batch[idx]?.note_ur })
        })
        setAyaatDetails([...results])
      }
    } catch (e) { toast.error('Failed: ' + e.message) }
    finally { setLoadingTopic(false); setLoadingAyaat(false) }
  }

  async function handleDiscover(e) {
    e.preventDefault()
    if (!discoverQ.trim()) return
    setDiscovering(true); setDiscovered(null)
    try { setDiscovered(await discoverTopic(discoverQ)) }
    catch { toast.error('Discovery failed') }
    finally { setDiscovering(false) }
  }

  function tafseer(ayah) {
    navigate('/chat', { state: { initialMessage: `Give full tafseer of Surah ${ayah.surah_name_en} ${ayah.surah_number}:${ayah.ayah_number || ayah.number} in English and Urdu` } })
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
        <div style={{ display:'flex', gap:'4px', padding:'0.5rem', borderBottom:'1px solid var(--border)' }}>
          <BtnTab id="browse" label="📚 Browse" />
          <BtnTab id="discover" label="🔍 Discover" />
        </div>

        {tab === 'browse' ? (
          <div style={{ flex:1, overflowY:'auto', padding:'0.4rem' }}>
            {topics.map(t => {
              const active = selected?.id === t.id
              const col = COLORS[t.color] || COLORS.teal
              return (
                <button key={t.id} onClick={() => selectTopic(t)}
                  style={{ width:'100%', display:'flex', alignItems:'center', gap:'0.6rem', padding:'0.6rem 0.75rem', borderRadius:'0.65rem', border:'none', cursor:'pointer', textAlign:'left', marginBottom:2, transition:'all 0.2s',
                    background: active ? col : 'transparent', color: active ? '#fff' : 'var(--text)' }}>
                  <span style={{ fontSize:'1.1rem' }}>{t.icon}</span>
                  <div style={{ minWidth:0 }}>
                    <div style={{ fontSize:'0.78rem', fontWeight:500, truncate:'ellipsis', overflow:'hidden', whiteSpace:'nowrap' }}>{t.name}</div>
                    <div className="urdu-text" style={{ fontSize:'0.6rem', color: active ? 'rgba(255,255,255,0.7)' : 'var(--muted)', lineHeight:1.3 }}>{t.name_ur}</div>
                  </div>
                </button>
              )
            })}
          </div>
        ) : (
          <div style={{ padding:'0.75rem', flex:1 }}>
            <p style={{ fontSize:'0.75rem', color:'var(--muted)', marginBottom:'0.75rem', lineHeight:1.6 }}>
              Type any topic — Gemini AI will find all related Ayaat from the entire Quran.
            </p>
            <form onSubmit={handleDiscover} style={{ display:'flex', flexDirection:'column', gap:'0.5rem' }}>
              <input className="input-field" placeholder="e.g. honesty, charity…" value={discoverQ} onChange={e=>setDiscoverQ(e.target.value)} />
              <button className="btn-em" type="submit" disabled={discovering} style={{ width:'100%' }}>
                {discovering ? 'Searching…' : '🔍 Find Ayaat'}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Main */}
      <div style={{ flex:1, overflowY:'auto', padding:'1.5rem 1rem' }}>
        <div style={{ maxWidth:680, margin:'0 auto' }}>

          {/* Browse empty */}
          {tab==='browse' && !selected && (
            <div style={{ textAlign:'center', paddingTop:'5rem' }}>
              <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>🗂️</div>
              <h2 style={{ color:'var(--text)', marginBottom:'0.5rem' }}>Browse Topics</h2>
              <p style={{ color:'var(--muted)', fontSize:'0.875rem' }}>Select a topic from the left panel</p>
              <p className="urdu-text" style={{ color:'var(--muted)', fontSize:'0.8rem', marginTop:'0.5rem' }}>بائیں طرف سے موضوع منتخب کریں</p>
            </div>
          )}

          {/* Loading topic */}
          {tab==='browse' && loadingTopic && (
            <div style={{ textAlign:'center', paddingTop:'5rem' }}>
              <div style={{ display:'flex', gap:6, justifyContent:'center', marginBottom:'1rem' }}>
                <span className="dot"/><span className="dot"/><span className="dot"/>
              </div>
              <p style={{ color:'var(--text)', fontWeight:500 }}>Searching the entire Quran…</p>
              <p style={{ color:'var(--muted)', fontSize:'0.8rem', marginTop:'0.25rem' }}>Gemini is finding all Ayaat about <strong style={{color:'var(--em-l)'}}>{selected?.name}</strong></p>
            </div>
          )}

          {/* Topic results */}
          {tab==='browse' && selected && topicData && !loadingTopic && (
            <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
              {/* Header card */}
              <div className="card" style={{ padding:'1.25rem' }}>
                <div style={{ display:'flex', alignItems:'flex-start', gap:'0.75rem', marginBottom:'0.75rem' }}>
                  <span style={{ fontSize:'2rem' }}>{selected.icon}</span>
                  <div style={{ flex:1 }}>
                    <h2 style={{ color:'var(--text)', fontSize:'1.2rem', margin:'0 0 0.15rem' }}>{selected.name}</h2>
                    <div className="urdu-text" style={{ color:'var(--em-l)', fontSize:'0.95rem' }}>{selected.name_ur}</div>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:'1.75rem', fontWeight:700, color:'var(--gold-l)' }}>{topicData.count}</div>
                    <div style={{ fontSize:'0.65rem', color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.08em' }}>Ayaat</div>
                  </div>
                </div>
                {topicData.topic_summary && <p style={{ color:'var(--muted)', fontSize:'0.85rem', lineHeight:1.7, marginBottom:'0.5rem' }}>{topicData.topic_summary}</p>}
                {topicData.topic_summary_ur && <p className="urdu-text" style={{ color:'var(--muted)', fontSize:'0.82rem', marginBottom:'0.75rem' }}>{topicData.topic_summary_ur}</p>}
                {topicData.key_themes?.length > 0 && (
                  <div style={{ display:'flex', flexWrap:'wrap', gap:'0.4rem', marginBottom:'0.75rem' }}>
                    {topicData.key_themes.map((t,i) => (
                      <span key={i} style={{ fontSize:'0.72rem', padding:'0.2rem 0.6rem', borderRadius:'999px', background:'var(--surf2)', color:'var(--muted)' }}>{t}</span>
                    ))}
                  </div>
                )}
                {topicData.suggested_reading_order && (
                  <p style={{ fontSize:'0.8rem', color:'var(--muted)', borderLeft:'3px solid var(--em)', paddingLeft:'0.75rem', fontStyle:'italic', marginBottom:'0.75rem' }}>
                    📖 {topicData.suggested_reading_order}
                  </p>
                )}
                <button className="btn-em" onClick={() => navigate('/chat', { state: { initialMessage: `Comprehensive tafseer of all Ayaat about ${selected.name} (${selected.name_ur}) in English and Urdu` } })}>
                  💬 Full Tafseer of All Ayaat
                </button>
              </div>

              {loadingAyaat && (
                <p style={{ textAlign:'center', fontSize:'0.8rem', color:'var(--muted)' }}>
                  Loading Ayah texts… {ayaatDetails.length}/{topicData.count}
                </p>
              )}

              {ayaatDetails.map((ayah, i) => (
                <div key={i} className="animate-fade-in">
                  {ayah.note && <p style={{ fontSize:'0.75rem', color:'var(--muted)', marginBottom:'0.4rem', paddingLeft:'0.25rem' }}>📌 {ayah.note}</p>}
                  <AyahCard ayah={ayah} onAskTafseer={tafseer} />
                </div>
              ))}
            </div>
          )}

          {/* Discover results */}
          {tab==='discover' && !discovered && !discovering && (
            <div style={{ textAlign:'center', paddingTop:'5rem' }}>
              <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>🔍</div>
              <h2 style={{ color:'var(--text)', marginBottom:'0.5rem' }}>Discover Ayaat</h2>
              <p style={{ color:'var(--muted)', fontSize:'0.875rem' }}>Enter any topic in the left panel</p>
            </div>
          )}

          {tab==='discover' && discovering && (
            <div style={{ textAlign:'center', paddingTop:'5rem' }}>
              <div style={{ display:'flex', gap:6, justifyContent:'center', marginBottom:'1rem' }}>
                <span className="dot"/><span className="dot"/><span className="dot"/>
              </div>
              <p style={{ color:'var(--text)', fontWeight:500 }}>Searching entire Quran for "<strong style={{color:'var(--em-l)'}}>{discoverQ}</strong>"…</p>
            </div>
          )}

          {tab==='discover' && discovered && !discovering && (
            <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
              <div className="card" style={{ padding:'1.25rem' }}>
                <h2 style={{ color:'var(--text)', margin:'0 0 0.5rem' }}>"{discoverQ}" — {discovered.total_count} Ayaat Found</h2>
                {discovered.topic_summary && <p style={{ color:'var(--muted)', fontSize:'0.875rem', lineHeight:1.7, marginBottom:'0.5rem' }}>{discovered.topic_summary}</p>}
                {discovered.topic_summary_ur && <p className="urdu-text" style={{ color:'var(--muted)', fontSize:'0.85rem' }}>{discovered.topic_summary_ur}</p>}
              </div>
              {discovered.ayaat?.map((a, i) => (
                <div key={i} className="card animate-fade-in" style={{ padding:'0.875rem 1rem', display:'flex', alignItems:'center', justifyContent:'space-between', gap:'0.75rem' }}>
                  <div>
                    <div style={{ fontWeight:600, fontSize:'0.875rem', color:'var(--text)' }}>Surah {a.surah} : Ayah {a.ayah}</div>
                    {a.note && <p style={{ fontSize:'0.75rem', color:'var(--muted)', marginTop:'0.2rem' }}>{a.note}</p>}
                    {a.note_ur && <p className="urdu-text" style={{ fontSize:'0.65rem', color:'var(--muted)' }}>{a.note_ur}</p>}
                  </div>
                  <button className="btn-em" style={{ fontSize:'0.75rem', flexShrink:0 }}
                    onClick={() => navigate('/chat', { state: { initialMessage: `Tafseer of Surah ${a.surah}:${a.ayah} in English and Urdu` } })}>
                    Tafseer
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
