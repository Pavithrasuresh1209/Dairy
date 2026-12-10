import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, GripVertical } from 'lucide-react'

const WASHI = [
  { bg: 'rgba(255,184,207,0.75)', angle: -2 },
  { bg: 'rgba(216,191,255,0.75)', angle: 3 },
  { bg: 'rgba(253,232,180,0.75)', angle: -1 },
  { bg: 'rgba(184,224,255,0.75)', angle: 2 },
  { bg: 'rgba(255,230,186,0.75)', angle: -3 },
]
const STICKERS = ['🌸', '⭐', '💕', '✨', '🌼', '🎀', '💛', '🌟']
const CORNER_STICKERS = ['📌', '🖇️', '📎', '🔖']

function tilt(i) { return ((i * 83) % 7) - 3 }

function ScrapCard({ photo, index, onRemove, onCaption, onDragStart, onDragEnter, onDragEnd, isDragOver }) {
  const [editing, setEditing] = useState(false)
  const w = WASHI[index % WASHI.length]
  const sticker = STICKERS[index % STICKERS.length]
  const cornerSticker = CORNER_STICKERS[index % CORNER_STICKERS.length]

  return (
    <motion.div
      layout
      draggable
      onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; onDragStart(index) }}
      onDragEnter={() => onDragEnter(index)}
      onDragEnd={onDragEnd}
      onDragOver={(e) => e.preventDefault()}
      whileHover={{ scale: 1.03, zIndex: 10, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 240, damping: 20 }}
      style={{
        background: 'white',
        borderRadius: 4,
        padding: '8px 8px 32px',
        boxShadow: isDragOver
          ? '0 0 0 3px var(--color-petal-400), 0 10px 30px rgba(61,42,53,0.2)'
          : '3px 5px 18px rgba(61,42,53,0.13)',
        transform: `rotate(${tilt(index)}deg)`,
        cursor: 'grab',
        position: 'relative',
        userSelect: 'none',
      }}
    >
      {/* Washi tape strip */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: -10, left: '50%',
          width: 56, height: 18, borderRadius: 2,
          background: w.bg,
          transform: `translateX(-50%) rotate(${w.angle}deg)`,
          zIndex: 2,
        }}
      />

      {/* Corner sticker */}
      <div
        aria-hidden="true"
        style={{ position: 'absolute', top: 2, right: 2, fontSize: 12, lineHeight: 1 }}
      >
        {cornerSticker}
      </div>

      {/* Image */}
      <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 1 }}>
        <img
          src={photo.preview}
          alt="Memory"
          draggable={false}
          style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', display: 'block' }}
        />
        {/* Upload progress */}
        {photo.progress < 100 && (
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, background: 'rgba(255,255,255,0.3)' }}>
            <motion.div
              style={{ height: '100%', background: 'var(--color-petal-400)' }}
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
            position: 'absolute', top: 5, right: 5,
            width: 22, height: 22, borderRadius: '50%',
            background: 'rgba(0,0,0,0.6)', border: 'none',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <X size={11} color="white" />
        </button>
        {/* Drag handle */}
        <div style={{
          position: 'absolute', top: 5, left: 5,
          background: 'rgba(0,0,0,0.4)', borderRadius: 3,
          padding: '2px 3px',
        }}>
          <GripVertical size={11} color="white" />
        </div>
      </div>

      {/* Sticker decoration */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: 8, right: 6,
          fontSize: 14, lineHeight: 1,
        }}
      >
        {sticker}
      </div>

      {/* Caption */}
      <div style={{ marginTop: 6, textAlign: 'center', paddingInline: 2 }}>
        {editing ? (
          <input
            autoFocus
            type="text"
            value={photo.caption}
            onChange={(e) => onCaption(photo.id, e.target.value)}
            onBlur={() => setEditing(false)}
            onKeyDown={(e) => { if (e.key === 'Enter') setEditing(false) }}
            maxLength={80}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%', border: 'none',
              borderBottom: '1px solid var(--color-blush-200)',
              outline: 'none', textAlign: 'center',
              fontFamily: 'var(--font-heading)', fontStyle: 'italic',
              fontSize: '0.72rem', color: 'var(--color-ink-soft)',
              background: 'transparent', padding: '2px 0', cursor: 'text',
            }}
          />
        ) : (
          <p
            onClick={(e) => { e.stopPropagation(); setEditing(true) }}
            style={{
              fontFamily: 'var(--font-heading)', fontStyle: 'italic',
              fontSize: '0.72rem',
              color: photo.caption ? 'var(--color-ink-soft)' : 'var(--color-ink-mute)',
              cursor: 'text', margin: 0, minHeight: 16,
            }}
          >
            {photo.caption || 'add caption...'}
          </p>
        )}
      </div>
    </motion.div>
  )
}

export default function ScrapbookLayout({ photos, onRemove, onCaption, onDragStart, onDragEnter, onDragEnd, dragOverIndex }) {
  return (
    <div
      style={{
        background: 'var(--color-cream-100)',
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='20' cy='20' r='1' fill='%23fde8b4' opacity='0.5'/%3E%3C/svg%3E")`,
        borderRadius: 16,
        padding: 'clamp(1.5rem, 4vw, 2.5rem)',
        minHeight: 280,
        border: '1px solid var(--color-cream-200)',
      }}
    >
      <AnimatePresence>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(145px, 1fr))',
          gap: '2rem 1.5rem',
          padding: '1.2rem 0.5rem',
        }}>
          {photos.map((photo, index) => (
            <ScrapCard
              key={photo.id}
              photo={photo}
              index={index}
              onRemove={onRemove}
              onCaption={onCaption}
              onDragStart={onDragStart}
              onDragEnter={onDragEnter}
              onDragEnd={onDragEnd}
              isDragOver={dragOverIndex === index}
            />
          ))}
        </div>
      </AnimatePresence>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', color: 'var(--color-ink-mute)', textAlign: 'center', marginTop: '0.75rem' }}>
        🖇 Drag photos to rearrange · Click caption to edit
      </p>
    </div>
  )
}
