import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Lock, Mail, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { adminSignIn } from '../../lib/admin'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd]   = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    setError('')
    setLoading(true)

    const result = await adminSignIn(email.trim(), password)
    if (!result.success) {
      setError(result.error || 'Sign-in failed. Check your credentials.')
      setLoading(false)
      return
    }
    navigate('/admin')
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(145deg,#fff0f5,#ece0ff)',
      padding: '1.5rem',
    }}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 180, damping: 22 }}
        style={{
          background: 'white',
          borderRadius: 24,
          padding: 'clamp(2rem,6vw,3rem)',
          boxShadow: '0 8px 40px rgba(61,42,53,0.12)',
          width: '100%',
          maxWidth: 420,
        }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            background: 'linear-gradient(135deg,#fce4ec,#f3e5ff)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1rem',
          }}>
            <Lock size={24} color="#c2185b" />
          </div>
          <h1 style={{
            fontFamily: 'var(--font-heading)', fontStyle: 'italic',
            fontSize: '1.75rem', color: 'var(--color-ink)', margin: '0 0 0.4rem',
          }}>
            Admin access
          </h1>
          <p style={{
            fontFamily: 'var(--font-sans)', fontSize: '0.85rem',
            color: 'var(--color-ink-soft)', margin: 0,
          }}>
            Pavi's Little Book of Us
          </p>
        </div>

        {/* Error */}
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            style={{
              display: 'flex', alignItems: 'flex-start', gap: 8,
              background: '#fff0f0', border: '1px solid #ffcdd2',
              borderRadius: 10, padding: '0.75rem 1rem', marginBottom: '1.25rem',
            }}
          >
            <AlertCircle size={16} color="#c62828" style={{ flexShrink: 0, marginTop: 2 }} />
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.83rem', color: '#c62828', margin: 0, lineHeight: 1.5 }}>
              {error}
            </p>
          </motion.div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Email */}
          <div>
            <label style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-ink-soft)', display: 'block', marginBottom: 6 }}>
              Email
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={15} color="#999" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="admin@example.com"
                style={{
                  width: '100%', boxSizing: 'border-box',
                  padding: '10px 12px 10px 36px',
                  border: '1.5px solid #e0e0e0', borderRadius: 10,
                  fontFamily: 'var(--font-sans)', fontSize: '0.9rem',
                  outline: 'none', transition: 'border-color 0.15s',
                }}
                onFocus={e => e.target.style.borderColor = '#c2185b'}
                onBlur={e => e.target.style.borderColor = '#e0e0e0'}
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-ink-soft)', display: 'block', marginBottom: 6 }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} color="#999" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              <input
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                style={{
                  width: '100%', boxSizing: 'border-box',
                  padding: '10px 40px 10px 36px',
                  border: '1.5px solid #e0e0e0', borderRadius: 10,
                  fontFamily: 'var(--font-sans)', fontSize: '0.9rem',
                  outline: 'none', transition: 'border-color 0.15s',
                }}
                onFocus={e => e.target.style.borderColor = '#c2185b'}
                onBlur={e => e.target.style.borderColor = '#e0e0e0'}
              />
              <button
                type="button"
                onClick={() => setShowPwd(v => !v)}
                style={{
                  position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: '#999',
                }}
                aria-label={showPwd ? 'Hide password' : 'Show password'}
              >
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <motion.button
            type="submit"
            disabled={loading}
            whileHover={loading ? {} : { scale: 1.02 }}
            whileTap={loading ? {} : { scale: 0.98 }}
            style={{
              marginTop: '0.5rem',
              background: loading
                ? 'linear-gradient(135deg,#e0e0e0,#bdbdbd)'
                : 'linear-gradient(135deg,#c2185b,#ad1457)',
              border: 'none', borderRadius: 12, padding: '12px',
              fontFamily: 'var(--font-sans)', fontSize: '0.95rem', fontWeight: 700,
              color: 'white', cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background 0.2s',
            }}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </motion.button>
        </form>
      </motion.div>
    </div>
  )
}
