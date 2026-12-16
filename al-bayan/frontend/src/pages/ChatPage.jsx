import { useState, useEffect, useRef, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { v4 as uuidv4 } from 'uuid'
import toast from 'react-hot-toast'
import { streamChat } from '../utils/api'

const SUGGESTED = [
  "Explain Surah Al-Ikhlas (112) with full tafseer",
  "Tafseer of Ayatul Kursi (2:255) in English and Urdu",
  "What are the 5 pillars of Islam in the Quran?",
  "Ayaat about forgiveness and Allah's mercy",
  "What does the Quran say about rizq (sustenance)?",
  "Surah Yusuf — key lessons and tafseer",
]

export default function ChatPage() {
  const location = useLocation()
  const [messages, setMessages]   = useState([])
  const [input, setInput]         = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const bottomRef = useRef(null)
  const inputRef  = useRef(null)
  const cancelRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (location.state?.initialMessage) {
      sendMessage(location.state.initialMessage)
      window.history.replaceState({}, '')
    }
  }, [])

  const sendMessage = useCallback((text) => {
    const msg = text || input.trim()
    if (!msg || isLoading) return
    setInput('')
    setIsLoading(true)

    const userId  = uuidv4()
    const aiId    = uuidv4()
    const userMsg = { id: userId, role: 'user',      content: msg }
    const aiMsg   = { id: aiId,   role: 'assistant', content: '' }

    setMessages(prev => [...prev, userMsg, aiMsg])

    const history = messages.map(m => ({ role: m.role, content: m.content }))

    cancelRef.current = streamChat({
      message: msg,
      history,
      onText:  chunk => setMessages(prev => prev.map(m => m.id === aiId ? { ...m, content: m.content + chunk } : m)),
      onDone:  ()    => setIsLoading(false),
      onError: err   => { setIsLoading(false); toast.error(err); setMessages(prev => prev.filter(m => m.id !== aiId)) },
    })
  }, [input, isLoading, messages])

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  function newChat() {
    cancelRef.current?.()
    setMessages([])
    setIsLoading(false)
    inputRef.current?.focus()
  }

  function copy(text) {
    navigator.clipboard.writeText(text)
    toast.success('Copied!')
  }

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100%' }}>

      {/* Top bar */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0.75rem 1.25rem', background:'var(--surf)', borderBottom:'1px solid var(--border)', flexShrink:0 }}>
        <div>
          <div style={{ fontWeight:600, fontSize:'0.95rem', color:'var(--text)' }}>Tafseer Chat</div>
          <div className="urdu-text" style={{ fontSize:'0.65rem', color:'var(--muted)' }}>تفسیر و ترجمہ</div>
        </div>
        <button className="btn-ghost" onClick={newChat} style={{ display:'flex', alignItems:'center', gap:'0.4rem', fontSize:'0.8rem' }}>
          <span>＋</span> New Chat
        </button>
      </div>

      {/* Messages */}
      <div style={{ flex:1, overflowY:'auto', padding:'1.5rem 1rem' }}>
        <div style={{ maxWidth:760, margin:'0 auto' }}>

          {/* Empty state */}
          {messages.length === 0 && (
            <div>
              <div style={{ textAlign:'center', marginBottom:'2rem' }}>
                <div className="arabic-text" style={{ fontSize:'2.5rem', color:'var(--em-l)', marginBottom:'0.25rem' }}>البيان</div>
                <p style={{ fontWeight:600, fontSize:'1.1rem', color:'var(--text)', marginBottom:'0.25rem' }}>Ask anything about the Quran</p>
                <p className="urdu-text" style={{ color:'var(--muted)', fontSize:'0.85rem' }}>قرآن کریم کے بارے میں کچھ بھی پوچھیں</p>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.5rem' }}>
                {SUGGESTED.map((s, i) => (
                  <button key={i} onClick={() => sendMessage(s)}
                    className="card"
                    style={{ padding:'0.75rem 1rem', textAlign:'left', cursor:'pointer', fontSize:'0.83rem', color:'var(--muted)', border:'1px solid var(--border)', transition:'all 0.2s' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor='var(--em)'; e.currentTarget.style.color='var(--text)' }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--muted)' }}
                  >
                    <span style={{ color:'var(--em-l)', marginRight:'0.4rem' }}>✦</span>{s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Message list */}
          <div style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
            {messages.map(msg => (
              <div key={msg.id} style={{ display:'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', gap:'0.6rem' }}>

                {/* AI avatar */}
                {msg.role === 'assistant' && (
                  <div style={{ width:32, height:32, borderRadius:'50%', background:'var(--em)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontFamily:'Amiri, serif', fontSize:'1rem', fontWeight:700, flexShrink:0, marginTop:2 }}>
                    ب
                  </div>
                )}

                <div style={{
                  maxWidth:'82%', borderRadius: msg.role === 'user' ? '1rem 1rem 0.25rem 1rem' : '1rem 1rem 1rem 0.25rem',
                  padding:'0.75rem 1rem',
                  background: msg.role === 'user' ? 'var(--em)' : 'var(--surf)',
                  border: msg.role === 'assistant' ? '1px solid var(--border)' : 'none',
                  color: msg.role === 'user' ? '#fff' : 'var(--text)',
                }}>
                  {msg.role === 'user' ? (
                    <p style={{ fontSize:'0.875rem', lineHeight:1.7, margin:0 }}>{msg.content}</p>
                  ) : (
                    <div>
                      {msg.content === '' && isLoading ? (
                        <div style={{ display:'flex', gap:'5px', padding:'4px 0' }}>
                          <span className="dot"/><span className="dot"/><span className="dot"/>
                        </div>
                      ) : (
                        <div className="prose-al" style={{ fontSize:'0.875rem' }}>
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                      )}
                      {msg.content && (
                        <button onClick={() => copy(msg.content)}
                          style={{ marginTop:'0.5rem', background:'none', border:'none', color:'var(--muted)', cursor:'pointer', fontSize:'0.72rem', display:'flex', alignItems:'center', gap:'0.25rem', padding:0 }}>
                          📋 Copy
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <div style={{ flexShrink:0, padding:'0.875rem 1rem', background:'var(--surf)', borderTop:'1px solid var(--border)' }}>
        <div style={{ maxWidth:760, margin:'0 auto', display:'flex', gap:'0.6rem', alignItems:'flex-end' }}>
          <textarea
            ref={inputRef}
            className="input-field"
            style={{ flex:1, resize:'none', fontSize:'0.9rem', minHeight:44, maxHeight:120, overflowY:'auto' }}
            placeholder="Ask about any Surah, Ayah, or Islamic topic… (English یا اردو)"
            value={input}
            onChange={e => { setInput(e.target.value); e.target.style.height='auto'; e.target.style.height=Math.min(e.target.scrollHeight,120)+'px' }}
            onKeyDown={handleKey}
            rows={1}
          />
          <button className="btn-em" onClick={() => sendMessage()} disabled={isLoading || !input.trim()}
            style={{ padding:'0.65rem 1.1rem', flexShrink:0 }}>
            ➤
          </button>
        </div>
        <p style={{ textAlign:'center', fontSize:'0.7rem', color:'var(--muted)', marginTop:'0.4rem' }}>
          Cited verse retrieval via Cloudflare Worker • Tafseer: Ibn Kathir, Ma'ariful Quran
        </p>
      </div>
    </div>
  )
}
