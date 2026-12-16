import { Link, useLocation } from 'react-router-dom'
import { useState } from 'react'

const NAV = [
  { path:'/',          label:'Home',          labelUr:'ہوم',         icon:HomeIcon },
  { path:'/chat',      label:'Cited Verse Chat',  labelUr:'تفسیر چیٹ',  icon:ChatIcon },
  { path:'/topics',    label:'Topics',        labelUr:'موضوعات',    icon:TagIcon },
  { path:'/quran',     label:'Quran Browser', labelUr:'قرآن براؤزر',icon:BookIcon },
  { path:'/bookmarks', label:'Bookmarks',     labelUr:'بُک مارکس',  icon:BookmarkIcon },
]

export default function Layout({ children }) {
  const loc = useLocation()
  const [open, setOpen] = useState(false)

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden', background:'var(--bg)' }} className="geo-bg">
      {/* Sidebar */}
      <aside style={{
        width: '260px', flexShrink: 0,
        background: 'var(--surf)', borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column',
        position: window.innerWidth < 768 ? 'fixed' : 'relative',
        inset: window.innerWidth < 768 ? '0 auto 0 0' : 'auto',
        zIndex: 40,
        transform: window.innerWidth < 768 ? (open ? 'translateX(0)' : 'translateX(-100%)') : 'none',
        transition: 'transform 0.3s ease'
      }}>
        {/* Logo */}
        <div style={{ padding:'1.25rem 1.5rem', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', gap:'0.75rem' }}>
          <div style={{ width:40, height:40, borderRadius:12, background:'var(--em)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontSize:'1.2rem', fontFamily:'Amiri, serif', fontWeight:700 }}>
            ب
          </div>
          <div>
            <div style={{ fontWeight:700, fontSize:'1rem', color:'var(--text)' }}>Al-Bayan</div>
            <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Amiri, serif', direction:'rtl' }}>البيان • القرآن الكريم</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:'0.75rem', overflowY:'auto', display:'flex', flexDirection:'column', gap:'2px' }}>
          {NAV.map(({ path, label, labelUr, icon: Icon }) => {
            const active = loc.pathname === path
            return (
              <Link key={path} to={path} onClick={() => setOpen(false)}
                style={{
                  display:'flex', alignItems:'center', gap:'0.75rem',
                  padding:'0.65rem 0.875rem', borderRadius:'0.75rem',
                  textDecoration:'none', transition:'all 0.2s',
                  background: active ? 'var(--em)' : 'transparent',
                  color: active ? '#fff' : 'var(--muted)',
                }}>
                <Icon size={18} />
                <div>
                  <div style={{ fontSize:'0.85rem', fontWeight:500, color: active ? '#fff' : 'var(--text)' }}>{label}</div>
                  <div style={{ fontSize:'0.62rem', fontFamily:'Noto Nastaliq Urdu, serif', direction:'rtl', lineHeight:1.4, color: active ? 'rgba(255,255,255,0.7)' : 'var(--muted)' }}>{labelUr}</div>
                </div>
              </Link>
            )
          })}
        <a href="/namaz.html" style={{display:'flex',alignItems:'center',gap:'0.75rem',padding:'0.65rem 0.875rem',borderRadius:'0.75rem',textDecoration:'none',color:'var(--muted)',fontSize:'0.85rem',fontWeight:500}}>Namaz Timings & Countdown</a></nav>

        {/* Bismillah footer */}
        <div style={{ padding:'1rem', borderTop:'1px solid var(--border)' }}>
          <div style={{ textAlign:'center', fontSize:'0.75rem', padding:'0.5rem', borderRadius:'0.5rem', background:'var(--surf2)', fontFamily:'Amiri, serif', color:'var(--muted)', direction:'rtl' }}>
            بِسۡمِ اللّٰہِ الرَّحۡمٰنِ الرَّحِیۡمِ
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {open && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.6)', zIndex:30 }}
             onClick={() => setOpen(false)} />
      )}

      {/* Main */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', minWidth:0, overflow:'hidden' }}>
        {/* Mobile topbar */}
        <div style={{ display:'none' }} className="mobile-bar">
          {/* handled via media query below */}
        </div>
        <header style={{
          display:'flex', alignItems:'center', justifyContent:'space-between',
          padding:'0.75rem 1rem', background:'var(--surf)', borderBottom:'1px solid var(--border)',
        }}>
          <button onClick={() => setOpen(!open)} style={{ background:'none', border:'none', color:'var(--text)', cursor:'pointer', padding:'0.25rem' }}>
            <MenuIcon size={20} />
          </button>
          <div style={{ fontFamily:'Amiri, serif', color:'var(--em-l)', fontSize:'1.1rem' }}>البيان | Al-Bayan</div>
          <div style={{ width:28 }} />
        </header>

        <main style={{ flex:1, overflowY:'auto' }}>
          {children}
        </main>
      </div>
    </div>
  )
}

function HomeIcon({ size=20 }) {
  return <svg width={size} height={size} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
    <polyline strokeLinecap="round" strokeLinejoin="round" points="9,22 9,12 15,12 15,22"/>
  </svg>
}
function ChatIcon({ size=20 }) {
  return <svg width={size} height={size} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/>
  </svg>
}
function TagIcon({ size=20 }) {
  return <svg width={size} height={size} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z"/>
  </svg>
}
function BookIcon({ size=20 }) {
  return <svg width={size} height={size} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
  </svg>
}
function BookmarkIcon({ size=20 }) {
  return <svg width={size} height={size} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
  </svg>
}
function MenuIcon({ size=20 }) {
  return <svg width={size} height={size} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
}
