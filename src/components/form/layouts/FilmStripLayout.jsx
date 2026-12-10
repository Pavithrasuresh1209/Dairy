import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'

const SPROCKET_COUNT = 24

function Sprockets() {
  return (
    <div style={{ display: 'flex', gap: 10, padding: '0 12px', overflowX: 'hidden' }}>
      {[...Array(SPROCKET_COUNT)].map((_, i) => (
        <div
          key={i}
          style={{
            width: 14, height: 10, flexShrink: 0,
            borderRadius: 2,
            background: '#111',
            border: '1.5px solid #333',
          }}
        />
      ))}
    </div>
  )
}

export default function FilmStripLayout({ photos, onRemove, onCaption }) {
  const scrollRef = useRef(null)
  const [activeIdx, setActiveIdx] = useState(0)

  const scrollBy = (dir) => {
    scrollRef.current?.scrollBy({ left: dir * 220, behavior: 'smooth' })
  }

  return (
    <div
      style={{
        background: '#141414',
        borderRadius: 12,
        overflow: 'hidden',
        position: 'relative',
        boxShadow: 'inset 0 0 40px rgba(0,0,0,0.6)',
      }}
    >
      {/* Top sprockets */}
      <div style={{ background: '#1e1e1e', padding: '8px 0 6px' }}>
        <Sprockets />
      </div>

      {/* Film content */}
      <div
        ref={scrollRef}
        style={{
          display: 'flex',
          gap: 12,
          overflowX: 'auto',
          padding: '14px 24px',
          scrollSnapType: 'x mandatory',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch',
        }}
        className="hide-scrollbar"
      >
        {photos.map((photo, index) => (
          <motion.div
            key={photo.id}
            layout
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            whileHover={{ scale: 1.05, zIndex: 5 }}
            onClick={() => setActiveIdx(index)}
            style={{
              flexShrink: 0,
              width: 190,
              scrollSnapAlign: 'start',
              cursor: 'pointer',
              position: 'relative',
            }}
          >
            {/* Frame number */}
            <div style={{
              fontFamily: 'monospace', fontSize: '0.6rem', color: '#555',
              marginBottom: 4, paddingLeft: 2,
            }}>
              {String(index + 1).padStart(2, '0')} ▲
            </div>

            {/* Photo */}
            <div
              style={{
                position: 'relative',
                border: activeIdx === index ? '2px solid #f04e7a' : '2px solid #333',
                borderRadius: 2,
                overflow: 'hidden',
                transition: 'border-color 0.2s',
              }}
            >
              <img
                src={photo.preview}
                alt="Memory"
                draggable={false}
                style={{
                  width: '100%',
                  height: 160,
                  objectFit: 'cover',
                  display: 'block',
                  filter: activeIdx === index ? 'none' : 'sepia(20%) brightness(0.85)',
                  transition: 'filter 0.3s ease',
                }}
              />
              {/* Vignette */}
              <div style={{
                position: 'absolute', inset: 0,
                background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.5) 100%)',
                pointerEvents: 'none',
              }} />
              {/* Upload progress */}
              {photo.progress < 100 && (
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, background: 'rgba(255,255,255,0.1)' }}>
                  <motion.div
                    style={{ height: '100%', background: '#f04e7a' }}
                    initial={{ width: 0 }}
                    animate={{ width: `${photo.progress}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              )}
              {/* Remove */}
              <button
                onClick={(e) => { e.stopPropagation(); onRemove(photo.id) }}
                style={{
                  position: 'absolute', top: 4, right: 4,
                  width: 20, height: 20, borderRadius: '50%',
                  background: 'rgba(0,0,0,0.75)', border: 'none',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                <X size={10} color="white" />
              </button>
            </div>

            {/* Caption */}
            <input
              type="text"
              placeholder="caption..."
              value={photo.caption}
              onChange={(e) => onCaption(photo.id, e.target.value)}
              maxLength={60}
              style={{
                marginTop: 6,
                width: '100%',
                background: 'transparent',
                border: 'none',
                borderBottom: '1px solid #333',
                outline: 'none',
                color: '#aaa',
                fontFamily: 'monospace',
                fontSize: '0.68rem',
                padding: '2px 2px',
                boxSizing: 'border-box',
              }}
            />
          </motion.div>
        ))}
      </div>

      {/* Bottom sprockets */}
      <div style={{ background: '#1e1e1e', padding: '6px 0 8px' }}>
        <Sprockets />
      </div>

      {/* Scroll arrows */}
      {photos.length > 2 && (
        <>
          <button
            onClick={() => scrollBy(-1)}
            style={{
              position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)',
              background: 'rgba(0,0,0,0.6)', border: 'none',
              color: 'white', cursor: 'pointer', padding: '10px 6px',
              display: 'flex', alignItems: 'center',
            }}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => scrollBy(1)}
            style={{
              position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)',
              background: 'rgba(0,0,0,0.6)', border: 'none',
              color: 'white', cursor: 'pointer', padding: '10px 6px',
              display: 'flex', alignItems: 'center',
            }}
          >
            <ChevronRight size={18} />
          </button>
        </>
      )}

      {/* Count */}
      <div style={{
        position: 'absolute', bottom: 36, right: 16,
        fontFamily: 'monospace', fontSize: '0.65rem', color: '#555',
      }}>
        {photos.length} FRAME{photos.length !== 1 ? 'S' : ''}
      </div>

      <style>{`.hide-scrollbar::-webkit-scrollbar { display: none; }`}</style>
    </div>
  )
}
