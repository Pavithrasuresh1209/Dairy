import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

function tilt(i) { return ((i * 61) % 13) - 6 }

export default function StackedLayout({ photos, onRemove, onCaption }) {
  const [current, setCurrent] = useState(0)
  const [direction, setDirection] = useState(1)

  const go = (dir) => {
    setDirection(dir)
    setCurrent((prev) => (prev + dir + photos.length) % photos.length)
  }

  if (photos.length === 0) return null

  const photo = photos[current]

  const variants = {
    enter: (d) => ({ x: d > 0 ? 120 : -120, opacity: 0, rotate: d > 0 ? 6 : -6, scale: 0.85 }),
    center: { x: 0, opacity: 1, rotate: 0, scale: 1 },
    exit: (d) => ({ x: d > 0 ? -120 : 120, opacity: 0, rotate: d > 0 ? -6 : 6, scale: 0.85 }),
  }

  return (
    <div
      style={{
        background: 'var(--color-cream-50)',
        borderRadius: 16,
        padding: '2.5rem 1.5rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1.5rem',
        minHeight: 380,
        border: '1px solid var(--color-cream-200)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background stacked photos (decorative) */}
      {photos.slice(0, 4).map((p, i) => {
        if (p.id === photo.id) return null
        const offset = (i + 1) * 5
        return (
          <div
            key={p.id}
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: `calc(2.5rem + ${offset}px)`,
              left: '50%',
              width: 240,
              transform: `translateX(-50%) rotate(${tilt(i + 1)}deg)`,
              background: 'white',
              padding: '8px 8px 32px',
              boxShadow: '2px 4px 10px rgba(61,42,53,0.1)',
              borderRadius: 2,
              zIndex: 4 - i,
              pointerEvents: 'none',
            }}
          >
            <img
              src={p.preview}
              alt=""
              style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', display: 'block', opacity: 0.6, filter: 'sepia(20%)' }}
            />
          </div>
        )
      })}

      {/* Active photo */}
      <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 280 }}>
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={photo.id}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            style={{
              background: 'white',
              padding: '10px 10px 44px',
              borderRadius: 2,
              boxShadow: '4px 8px 24px rgba(61,42,53,0.18), 1px 2px 6px rgba(61,42,53,0.1)',
              position: 'relative',
            }}
          >
            {/* Washi tape */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute', top: -11, left: '50%',
                width: 64, height: 20, borderRadius: 2,
                background: 'rgba(255,184,207,0.75)',
                transform: 'translateX(-50%) rotate(-2deg)', zIndex: 2,
              }}
            />

            <img
              src={photo.preview}
              alt="Memory"
              draggable={false}
              style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', display: 'block', borderRadius: 1 }}
            />

            {/* Upload progress */}
            {photo.progress < 100 && (
              <div style={{ position: 'absolute', bottom: 44, left: 10, right: 10, height: 3, background: 'rgba(0,0,0,0.1)', borderRadius: 2 }}>
                <motion.div
                  style={{ height: '100%', background: 'var(--color-petal-400)', borderRadius: 2 }}
                  initial={{ width: 0 }}
                  animate={{ width: `${photo.progress}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            )}

            {/* Remove */}
            <button
              onClick={() => onRemove(photo.id)}
              style={{
                position: 'absolute', top: 14, right: 14,
                width: 24, height: 24, borderRadius: '50%',
                background: 'rgba(0,0,0,0.5)', border: 'none',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                zIndex: 3,
              }}
            >
              <X size={12} color="white" />
            </button>

            {/* Caption */}
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '6px 12px', textAlign: 'center' }}>
              <input
                type="text"
                value={photo.caption}
                onChange={(e) => onCaption(photo.id, e.target.value)}
                placeholder="caption..."
                maxLength={80}
                style={{
                  width: '100%', border: 'none', outline: 'none',
                  textAlign: 'center', fontFamily: 'var(--font-heading)',
                  fontStyle: 'italic', fontSize: '0.8rem',
                  color: 'var(--color-ink-soft)', background: 'transparent',
                }}
              />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', zIndex: 10, marginTop: '0.5rem' }}>
        <motion.button
          onClick={() => go(-1)}
          disabled={photos.length <= 1}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          style={{
            width: 40, height: 40, borderRadius: '50%',
            background: 'white', border: '1.5px solid var(--color-blush-200)',
            cursor: photos.length <= 1 ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(61,42,53,0.1)',
            opacity: photos.length <= 1 ? 0.4 : 1,
          }}
        >
          <ChevronLeft size={18} color="var(--color-ink-soft)" />
        </motion.button>

        {/* Dots */}
        <div style={{ display: 'flex', gap: 6 }}>
          {photos.map((p, i) => (
            <motion.div
              key={p.id}
              onClick={() => { setDirection(i > current ? 1 : -1); setCurrent(i) }}
              animate={{ scale: i === current ? 1.3 : 1, background: i === current ? 'var(--color-petal-500)' : 'var(--color-blush-200)' }}
              style={{ width: 8, height: 8, borderRadius: '50%', cursor: 'pointer' }}
              transition={{ duration: 0.2 }}
            />
          ))}
        </div>

        <motion.button
          onClick={() => go(1)}
          disabled={photos.length <= 1}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          style={{
            width: 40, height: 40, borderRadius: '50%',
            background: 'white', border: '1.5px solid var(--color-blush-200)',
            cursor: photos.length <= 1 ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(61,42,53,0.1)',
            opacity: photos.length <= 1 ? 0.4 : 1,
          }}
        >
          <ChevronRight size={18} color="var(--color-ink-soft)" />
        </motion.button>
      </div>

      {/* Counter */}
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-mute)', zIndex: 10 }}>
        {current + 1} of {photos.length}
      </p>
    </div>
  )
}
