const BASE = '/api'

export const fetchVOTD       = ()          => fetch(`${BASE}/quran/votd`).then(r=>r.json())
export const fetchStats      = ()          => fetch(`${BASE}/quran/stats`).then(r=>r.json())
export const fetchAyah       = (s,a)       => fetch(`${BASE}/quran/ayah/${s}/${a}`).then(r=>r.json())
export const fetchSurah      = (s)         => fetch(`${BASE}/quran/surah/${s}`).then(r=>r.json())
export const fetchSurahList  = ()          => fetch(`${BASE}/quran/surah/list`).then(r=>r.json())
export const searchQuran     = (q)         => fetch(`${BASE}/quran/search?q=${encodeURIComponent(q)}`).then(r=>r.json())
export const fetchTopics     = ()          => fetch(`${BASE}/topics/list`).then(r=>r.json())
export const fetchTopicAyaat = (id)        => fetch(`${BASE}/topics/${encodeURIComponent(id)}/ayaat`).then(r=>r.json())
export const discoverTopic   = (topic)     => fetch(`${BASE}/topics/discover`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({topic})}).then(r=>r.json())
export const getBookmarks    = ()          => fetch(`${BASE}/chat/bookmarks`).then(r=>r.json())
export const addBookmark     = (data)      => fetch(`${BASE}/chat/bookmarks`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}).then(r=>r.json())
export const deleteBookmark  = (id)        => fetch(`${BASE}/chat/bookmarks/${encodeURIComponent(id)}`,{method:'DELETE'}).then(r=>r.json())

export function streamChat({ message, history, onText, onDone, onError }) {
  const ctrl = new AbortController()
  fetch(`${BASE}/chat/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history }),
    signal: ctrl.signal,
  }).then(async res => {
    if (!res.ok) { onError('Connection failed'); return }
    const reader  = res.body.getReader()
    const decoder = new TextDecoder()
    let buf = ''
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buf += decoder.decode(value, { stream: true })
      const lines = buf.split('\n')
      buf = lines.pop() || ''
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        try {
          const d = JSON.parse(line.slice(6))
          if (d.text)  onText(d.text)
          if (d.done)  onDone()
          if (d.error) onError(d.error)
        } catch {}
      }
    }
  }).catch(e => { if (e.name !== 'AbortError') onError(e.message) })
  return () => ctrl.abort()
}
