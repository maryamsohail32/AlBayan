import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import ChatPage from './pages/ChatPage'
import TopicsPage from './pages/TopicsPage'
import QuranBrowserPage from './pages/QuranBrowserPage'
import BookmarksPage from './pages/BookmarksPage'

export default function App() {
  return (
    <>
      <Toaster position="top-right" toastOptions={{
        style: { background:'#111917', color:'#e8f5f0', border:'1px solid #2a3d35' }
      }}/>
      <Layout>
        <Routes>
          <Route path="/"        element={<HomePage />} />
          <Route path="/chat"    element={<ChatPage />} />
          <Route path="/topics"  element={<TopicsPage />} />
          <Route path="/quran"   element={<QuranBrowserPage />} />
          <Route path="/bookmarks" element={<BookmarksPage />} />
        </Routes>
      </Layout>
    </>
  )
}
