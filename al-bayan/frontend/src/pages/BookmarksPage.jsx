import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getBookmarks, deleteBookmark } from '../utils/api'

export default function BookmarksPage() {
  const navigate  = useNavigate()
  const [bms, setBms] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getBookmarks()
      .then(setBms)
      .catch(() => toast.error('Failed to load bookmarks'))
      .finally(() => setLoading(false))
  }, [])

  async function remove(id) {
    try {
      await deleteBookmark(id)
      setBms(prev => prev.filter(b => b.id !== id))
      toast.success('Bookmark removed')
    } catch { toast.error('Failed to remove') }
  }

  return (
    <div style={{ maxWidth:720, margin:'0 auto', padding:'1.5rem 1rem' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem' }}>
        <div>
          <h1 style={{ fontSize:'1.3rem', fontWeight:700, color:'var(--text)', margin:0 }}>Bookmarks</h1>
          <p className="urdu-text" style={{ color:'var(--muted)', fontSize:'0.75rem' }}>محفوظ آیات</p>
        </div>
        <span style={{ fontSize:'0.8rem', color:'var(--muted)' }}>{bms.length} saved</span>
      </div>

      {loading && (
        <div style={{ textAlign:'center', paddingTop:'3rem' }}>
          <div style={{ display:'flex', gap:6, justifyContent:'center' }}>
            <span className="dot"/><span className="dot"/><span className="dot"/>
          </div>
        </div>
      )}

      {!loading && bms.length === 0 && (
        <div style={{ textAlign:'center', paddingTop:'4rem' }}>
          <div style={{ fontSize:'3rem', marginBottom:'1rem' }}></div>
          <h2 style={{ color:'var(--text)', marginBottom:'0.5rem' }}>No Bookmarks Yet</h2>
          <p style={{ color:'var(--muted)', fontSize:'0.875rem', marginBottom:'1.5rem' }}>
            Open any Ayah in the Quran Browser and select Bookmark to save it here.
          </p>
          <button className="btn-em" onClick={() => navigate('/quran')}>Browse Quran</button>
        </div>
      )}

      <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
        {bms.map(b => (
          <div key={b.id} className="card animate-fade-in" style={{ overflow:'hidden' }}>
            {/* Header */}
            <div style={{ background:'var(--em)', padding:'0.6rem 1rem', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                <div style={{ width:28, height:28, borderRadius:'50%', background:'rgba(255,255,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.72rem', fontWeight:700, color:'#fff' }}>
                  {b.ayah_number}
                </div>
                <span style={{ color:'#fff', fontWeight:600, fontSize:'0.85rem' }}>
                  {b.surah_name} {b.surah_number}:{b.ayah_number}
                </span>
              </div>
              <button onClick={() => remove(b.id)}
                style={{ background:'rgba(255,255,255,0.15)', border:'none', borderRadius:'0.5rem', padding:'0.25rem 0.6rem', color:'#fff', cursor:'pointer', fontSize:'0.75rem' }}>
                 Remove
              </button>
            </div>

            {/* Arabic */}
            {b.arabic_text && (
              <div style={{ padding:'1rem 1.25rem', background:'var(--surf2)', borderBottom:'1px solid var(--border)' }}>
                <p className="arabic-text" style={{ fontSize:'1.5rem' }}>{b.arabic_text}</p>
              </div>
            )}

            {/* EN */}
            {b.translation_en && (
              <div style={{ padding:'0.75rem 1.25rem', borderBottom:'1px solid var(--border)' }}>
                <span style={{ fontSize:'0.62rem', fontWeight:600, background:'var(--em)', color:'#fff', padding:'0.1rem 0.45rem', borderRadius:'999px', marginBottom:'0.4rem', display:'inline-block' }}>EN</span>
                <p style={{ fontSize:'0.85rem', lineHeight:1.8, color:'var(--text)', marginTop:'0.35rem' }}>{b.translation_en}</p>
              </div>
            )}

            {/* UR */}
            {b.translation_ur && (
              <div style={{ padding:'0.75rem 1.25rem', borderBottom:'1px solid var(--border)' }}>
                <span style={{ fontSize:'0.62rem', fontWeight:600, background:'var(--gold)', color:'#fff', padding:'0.1rem 0.45rem', borderRadius:'999px', marginBottom:'0.4rem', display:'inline-block' }}>UR</span>
                <p className="urdu-text" style={{ fontSize:'0.85rem', color:'var(--text)', marginTop:'0.35rem' }}>{b.translation_ur}</p>
              </div>
            )}

            {/* Actions */}
            <div style={{ padding:'0.65rem 1.25rem' }}>
              <button className="btn-em" style={{ fontSize:'0.78rem' }}
                onClick={() => navigate('/chat', { state: { initialMessage: `Full tafseer of Surah ${b.surah_name} ${b.surah_number}:${b.ayah_number} in English and Urdu` } })}>
                 Get Tafseer
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
