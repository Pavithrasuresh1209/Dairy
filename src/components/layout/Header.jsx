import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Heart, Menu, X } from 'lucide-react'

const navLinks = [
  { to: '/',         label: 'Home' },
  { to: '/memories', label: 'Leave a Memory' },
  { to: '/gift',     label: 'Send a Gift' },
]

export default function Header() {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  // Close menu on route change
  useEffect(() => { setMenuOpen(false) }, [pathname])

  return (
    <header
      style={{
        background: 'rgba(255,255,255,0.92)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--color-blush-100)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}
    >
      <div
        style={{
          maxWidth: 1100,
          margin: '0 auto',
          padding: '0 1.5rem',
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Logo */}
        <Link
          to="/"
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.2rem',
            fontStyle: 'italic',
            color: 'var(--color-petal-500)',
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            flexShrink: 0,
          }}
        >
          <Heart size={18} fill="currentColor" />
          Pavi's Book of Us
        </Link>

        {/* Desktop nav */}
        <nav className="hidden-mobile" style={{ display: 'flex', gap: '0.25rem' }}>
          {navLinks.map(({ to, label }) => {
            const active = pathname === to
            return (
              <Link
                key={to}
                to={to}
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.875rem',
                  fontWeight: active ? 500 : 400,
                  color: active ? 'var(--color-petal-500)' : 'var(--color-ink-soft)',
                  textDecoration: 'none',
                  padding: '0.4rem 0.9rem',
                  borderRadius: 999,
                  background: active ? 'var(--color-petal-50)' : 'transparent',
                  transition: 'background 0.15s ease, color 0.15s ease',
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.color = 'var(--color-petal-400)' }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.color = 'var(--color-ink-soft)' }}
              >
                {label}
              </Link>
            )
          })}
        </nav>

        {/* Mobile hamburger */}
        <button
          className="show-mobile"
          onClick={() => setMenuOpen(v => !v)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 6,
            color: 'var(--color-petal-500)',
            display: 'none',
          }}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div
          className="show-mobile"
          style={{
            display: 'none',
            borderTop: '1px solid var(--color-blush-100)',
            background: 'rgba(255,255,255,0.97)',
            padding: '0.75rem 1.5rem 1rem',
          }}
        >
          {navLinks.map(({ to, label }) => {
            const active = pathname === to
            return (
              <Link
                key={to}
                to={to}
                style={{
                  display: 'block',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.95rem',
                  fontWeight: active ? 600 : 400,
                  color: active ? 'var(--color-petal-500)' : 'var(--color-ink)',
                  textDecoration: 'none',
                  padding: '0.65rem 0',
                  borderBottom: '1px solid var(--color-blush-50)',
                }}
              >
                {label}
              </Link>
            )
          })}
        </div>
      )}
    </header>
  )
}
