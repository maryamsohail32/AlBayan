import { useState } from 'react'
import { addBookmark } from '../utils/api'
import toast from 'react-hot-toast'

export default function AyahCard({ ayah, onAskTafseer }) {
  const [bookmarked, setBookmarked] = useState(false)
  const [playing, setPlaying] = useState(false)
  const audioRef = useState(null)

  if (!ayah) return null

  async function handleBookmark() {
    try {
      await addBookmark({
        surah_number: ayah.surah_number,
        ayah_number: ayah.ayah_number || ayah.number,
        surah_name: ayah.surah_name_en,
        arabic_text: ayah.arabic,
        translation_en: ayah.translation_en,
        translation_ur: ayah.translation_ur,
      })
      setBookmarked(true)
      toast.success('Ayah bookmarked!')
    } catch { toast.error('Failed to bookmark') }
  }

  function handleAudio() {
    if (!ayah.audio_url) return
    if (playing) {
      window._albayan_audio?.pause()
      setPlaying(false)
    } else {
      window._albayan_audio?.pause()
      window._albayan_audio = new Audio(ayah.audio_url)
      window._albayan_audio.play()
      window._albayan_audio.onended = () => setPlaying(false)
      setPlaying(true)
    }
  }

  const ayahNum = ayah.ayah_number || ayah.number

  return (
    <div className="card animate-fade-in" style={{ overflow:'hidden' }}>
      {/* Header bar */}
      <div style={{ background:'var(--em)', padding:'0.6rem 1rem', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
          <div style={{ width:30, height:30, borderRadius:'50%', background:'rgba(255,255,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.75rem', fontWeight:700, color:'#fff' }}>
            {ayahNum}
          </div>
          <div>
            <span style={{ color:'#fff', fontWeight:600, fontSize:'0.875rem' }}>{ayah.surah_name_en || `Surah ${ayah.surah_number}`}</span>
            <span style={{ color:'rgba(255,255,255,0.6)', margin:'0 0.4rem' }}>•</span>
            <span style={{ color:'rgba(255,255,255,0.8)', fontSize:'0.8rem' }}>Ayah {ayahNum}</span>
          </div>
        </div>
        <div style={{ display:'flex', gap:'0.4rem', alignItems:'center' }}>
          {ayah.audio_url && (
            <button onClick={handleAudio} style={{ background:'rgba(255,255,255,0.15)', border:'none', borderRadius:'0.5rem', padding:'0.3rem 0.5rem', color:'#fff', cursor:'pointer', fontSize:'0.8rem' }}>
              {playing ? 'Pause' : 'Play'}
            </button>
          )}
          <button onClick={handleBookmark} style={{ background: bookmarked ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.15)', border:'none', borderRadius:'0.5rem', padding:'0.3rem 0.5rem', color:'#fff', cursor:'pointer', fontSize:'0.8rem' }}>
            {bookmarked ? '' : ''}
          </button>
          <div className="arabic-text" style={{ fontSize:'0.85rem', color:'rgba(255,255,255,0.8)', lineHeight:1.2 }}>
            {ayah.surah_name_ar}
          </div>
        </div>
      </div>

      {/* Arabic */}
      <div style={{ padding:'1.25rem 1.5rem', background:'var(--surf2)', borderBottom:'1px solid var(--border)' }}>
        <p className="arabic-text" style={{ fontSize:'1.6rem' }}>{ayah.arabic}</p>
      </div>

      {/* Translations */}
      {ayah.translation_en && (
        <div style={{ padding:'0.875rem 1.25rem', borderBottom:'1px solid var(--border)' }}>
          <span style={{ fontSize:'0.65rem', fontWeight:600, background:'var(--em)', color:'#fff', padding:'0.15rem 0.5rem', borderRadius:'999px', marginBottom:'0.5rem', display:'inline-block' }}>EN</span>
          <p style={{ fontSize:'0.875rem', lineHeight:1.8, color:'var(--text)', marginTop:'0.4rem' }}>{ayah.translation_en}</p>
        </div>
      )}
      {ayah.translation_ur && (
        <div style={{ padding:'0.875rem 1.25rem', borderBottom: onAskTafseer ? '1px solid var(--border)' : 'none' }}>
          <span style={{ fontSize:'0.65rem', fontWeight:600, background:'var(--gold)', color:'#fff', padding:'0.15rem 0.5rem', borderRadius:'999px', marginBottom:'0.5rem', display:'inline-block' }}>UR</span>
          <p className="urdu-text" style={{ fontSize:'0.875rem', color:'var(--text)', marginTop:'0.4rem' }}>{ayah.translation_ur}</p>
        </div>
      )}

      {/* Tafseer button */}
      {onAskTafseer && (
        <div style={{ padding:'0.75rem 1.25rem' }}>
          <button className="btn-em" onClick={() => onAskTafseer(ayah)} style={{ display:'flex', alignItems:'center', gap:'0.4rem' }}>
            <span></span> Get Full Tafseer
          </button>
        </div>
      )}
    </div>
  )
}
