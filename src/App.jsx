import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import Memories from './pages/Memories'
import Gift from './pages/Gift'
import ThankYou from './pages/ThankYou'
import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'
import { getAdminSession, onAuthStateChange } from './lib/admin'

function ProtectedAdminRoute({ children }) {
  const [status, setStatus] = useState('loading') // 'loading' | 'authed' | 'unauthed'

  useEffect(() => {
    // Check session on mount — treat config errors as unauthenticated
    getAdminSession()
      .then(session => { setStatus(session ? 'authed' : 'unauthed') })
      .catch(() => { setStatus('unauthed') })

    // Keep in sync with auth state changes (login / logout in another tab)
    let unsub = () => {}
    try {
      unsub = onAuthStateChange(session => {
        setStatus(session ? 'authed' : 'unauthed')
      })
    } catch {
      setStatus('unauthed')
    }
    return unsub
  }, [])

  if (status === 'loading') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(145deg,#fff0f5,#ece0ff)' }}>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem', color: 'var(--color-ink-mute)' }}>Checking session…</p>
      </div>
    )
  }

  if (status === 'unauthed') {
    return <Navigate to="/admin/login" replace />
  }

  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/"            element={<Home />} />
      <Route path="/memories"    element={<Memories />} />
      <Route path="/gift"        element={<Gift />} />
      <Route path="/thank-you"   element={<ThankYou />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={
        <ProtectedAdminRoute>
          <AdminDashboard />
        </ProtectedAdminRoute>
      } />
    </Routes>
  )
}
