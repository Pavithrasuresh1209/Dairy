import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const CONFETTI = ['🌸','💕','✨','🌟','🎊','💛','🎀','💜','🌈','⭐']

function Confetti({ isOpen }) {
  if (!isOpen) return null
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {CONFETTI.flatMap((e, i) =>
        [0, 1].map(j => (
          <motion.div
            key={`${i}-${j}`}
            initial={{ y: '60%', x: `${10 + i * 8 + j * 4}%`, scale: 0, opacity: 0 }}
            animate={{ y: '-20%', x: `${5 + i * 9 + j * 5 + (j ? -15 : 15)}%`, scale: [0, 1.2, 0.8, 1], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.4, delay: i * 0.08 + j * 0.15, ease: 'easeOut' }}
            style={{ position: 'absolute', fontSize: '1.4rem', lineHeight: 1 }}
          >
            {e}
          </motion.div>
        ))
      )}
    </div>
  )
}

export default function SurpriseBox({ value, onChange }) {
  const [state, _setState] = useState(value || {
    message: "You are one of my favourite people in the world. Thank you for every laugh, every late night and every memory we made together. I'll carry this friendship with me always. 🌸",
    opened: false,
  })

  const setState = (patch) => {
    const next = { ...state, ...patch }
    _setState(next)
    onChange?.(next)
  }

  const [isOpen, setIsOpen] = useState(false)
  const [phase, setPhase] = useState('idle') // idle | opening | open

  const openBox = () => {
    if (phase !== 'idle') return
    setPhase('opening')
    setTimeout(() => setPhase('open'), 900)
  }

  const reset = () => { setIsOpen(false); setPhase('idle') }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Message editor */}
      <div style={{ background: 'var(--color-blush-50)', borderRadius: 16, padding: '1.5rem', border: '1px solid var(--color-blush-100)' }}>
        <h4 style={{ fontFamily: 'var(--font-heading)', fontStyle: 'italic', fontSize: '1.1rem', color: 'var(--color-ink)', margin: '0 0 0.75rem' }}>
          ✍️ Your surprise message
        </h4>
        <textarea
          value={state.message}
          onChange={e => setState({ message: e.target.value })}
          rows={5}
          maxLength={500}
          placeholder="Write your heartfelt surprise message here..."
          className="input-soft"
          style={{ width: '100%', boxSizing: 'border-box', resize: 'vertical' }}
        />
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', color: 'var(--color-ink-mute)', margin: '0.4rem 0 0', textAlign: 'right' }}>
          {state.message.length} / 500
        </p>
      </div>

      {/* Gift box animation */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem', color: 'var(--color-ink-mute)', margin: 0 }}>
          Preview — click the gift box to open it!
        </p>

        <div
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: 480,
            minHeight: 320,
            background: 'linear-gradient(145deg,#fff0f5,#ece0ff)',
            borderRadius: 20,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            overflow: 'hidden',
          }}
        >
          <Confetti isOpen={phase === 'open'} />

          <AnimatePresence mode="wait">
            {phase !== 'open' ? (
              <motion.div
                key="box"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.1, opacity: 0 }}
                transition={{ duration: 0.4 }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
                onClick={openBox}
              >
                {/* Box SVG */}
                <svg width="140" height="130" viewBox="0 0 140 130" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {/* Lid */}
                  <motion.g
                    animate={phase === 'opening' ? { y: -40, rotate: -18 } : { y: 0, rotate: 0 }}
                    transition={{ duration: 0.7, ease: [0.34, 1.56, 0.64, 1] }}
                    style={{ originX: '70px', originY: '30px', transformBox: 'fill-box' }}
                  >
                    <rect x="10" y="30" width="120" height="22" rx="4" fill="#f04e7a" />
                    <rect x="30" y="30" width="20" height="22" fill="rgba(255,255,255,0.3)" />
                    <rect x="90" y="30" width="20" height="22" fill="rgba(255,255,255,0.3)" />
                    {/* Ribbon on lid */}
                    <rect x="60" y="28" width="20" height="26" rx="3" fill="#fff" opacity="0.4" />
                    {/* Bow */}
                    <motion.g
                      animate={phase === 'opening' ? { scale: 1.3, opacity: 0.8 } : { scale: 1, opacity: 1 }}
                      transition={{ duration: 0.5 }}
                      style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                    >
                      <ellipse cx="58" cy="28" rx="12" ry="8" fill="#ff80ab" transform="rotate(-20 58 28)" />
                      <ellipse cx="82" cy="28" rx="12" ry="8" fill="#ff80ab" transform="rotate(20 82 28)" />
                      <circle cx="70" cy="28" r="6" fill="#f04e7a" />
                    </motion.g>
                  </motion.g>

                  {/* Box body */}
                  <rect x="15" y="52" width="110" height="72" rx="4" fill="#f8bbd9" />
                  <rect x="35" y="52" width="20" height="72" fill="rgba(255,255,255,0.3)" />
                  <rect x="85" y="52" width="20" height="72" fill="rgba(255,255,255,0.3)" />
                  {/* Vertical ribbon on body */}
                  <rect x="62" y="52" width="16" height="72" rx="2" fill="rgba(255,255,255,0.4)" />
                  {/* Stars */}
                  <text x="30" y="90" fontSize="12" opacity="0.5">✦</text>
                  <text x="97" y="105" fontSize="10" opacity="0.4">✦</text>
                </svg>

                <motion.p
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  style={{ fontFamily: 'var(--font-heading)', fontStyle: 'italic', fontSize: '1rem', color: 'var(--color-petal-500)', margin: 0 }}
                >
                  {phase === 'idle' ? '🎀 Click to open your gift!' : '✨ Opening...'}
                </motion.p>
              </motion.div>
            ) : (
              <motion.div
                key="message"
                initial={{ scale: 0.6, opacity: 0, y: 30 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 18 }}
                style={{ textAlign: 'center', maxWidth: 340, position: 'relative', zIndex: 1 }}
              >
                <motion.div
                  animate={{ rotate: [0, -5, 5, -3, 3, 0] }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  style={{ fontSize: '3rem', marginBottom: '1rem' }}
                >
                  💌
                </motion.div>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontStyle: 'italic', fontSize: '1.4rem', color: 'var(--color-ink)', margin: '0 0 1rem' }}>
                  A surprise from your friend!
                </h3>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.95rem', color: 'var(--color-ink-soft)', lineHeight: 1.7, margin: '0 0 1.5rem' }}>
                  {state.message}
                </p>
                <div style={{ display: 'flex', gap: 6, justifyContent: 'center', fontSize: '1.3rem' }}>
                  {['💕','🌸','✨','💕','🌸'].map((e, i) => (
                    <motion.span
                      key={i}
                      animate={{ scale: [1, 1.3, 1], opacity: [0.6, 1, 0.6] }}
                      transition={{ duration: 2, delay: i * 0.3, repeat: Infinity }}
                    >{e}</motion.span>
                  ))}
                </div>
                <button
                  onClick={reset}
                  style={{
                    marginTop: '1.25rem',
                    background: 'white', border: '1.5px solid var(--color-blush-200)',
                    borderRadius: 20, padding: '6px 16px',
                    fontFamily: 'var(--font-sans)', fontSize: '0.78rem',
                    color: 'var(--color-ink-soft)', cursor: 'pointer',
                  }}
                >
                  ↩ Reset preview
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
