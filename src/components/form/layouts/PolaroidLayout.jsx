import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, GripVertical } from 'lucide-react'

const WASHI_COLORS = [
  'linear-gradient(135deg,#ffb8cf99,#ffb8cf55)',
  'linear-gradient(135deg,#d8bfff99,#d8bfff55)',
  'linear-gradient(135deg,#fde8b499,#fde8b455)',
  'linear-gradient(135deg,#b8e0ff99,#b8e0ff55)',
  'linear-gradient(135deg,#b8ffcc99,#b8ffcc55)',
]

// Deterministic tilt from index so it doesn't change on re-render
function tilt(i) { return ((i * 137) % 11) - 5 }
function washiAngle(i) { return ((i * 53) % 9) - 4 }

function PolaroidCard({
  photo, index, total,
  onRemove, onCaption,
  onDragStart, onDragEnter, onDragEnd,
  isDragOver,
}) {
  const [editing, setEditing] = useState(false)

  return (
    <motion.div
      layout
      draggable
      onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; onDragStart(index) }}
      onDragEnter={() => onDragEnter(index)}
      onDragEnd={onDragEnd}
      onDragOver={(e) => e.preventDefault()}
      whileHover={{ scale: 1.04, zIndex: 10, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      style={{
        background: 'white',
        padding: '10px 10px 38px',
        borderRadius: 2,
        boxShadow: isDragOver
          ? '0 0 0 3px var(--color-petal-400), 0 8px 24px rgba(61,42,53,0.2)'
          : '2px 4px 14px rgba(61,42,53,0.14), 0 1px 3px rgba(61,42,53,0.08)',
        transform: `rotate(${tilt(index)}deg)`,
        cursor: 'grab',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        userSelect: 'none',
        transition: 'box-shadow 0.15s ease',
        opacity: 1,
      }}
    >
      {/* Washi tape */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: -11,
          left: '50%',
          width: 60,
          height: 20,
          borderRadius: 2,
          background: WASHI_COLORS[index % WASHI_COLORS.length],
          transform: `translateX(-50%) rotate(${washiAngle(index)}deg)`,
          zIndex: 2,
        }}
      />

      {/* Image */}
      <div style={{ position: 'relative', overflow: 'hidden' }}>
        <img
          src={photo.preview}
          alt="Memory"
          draggable={false}
          style={{
            width: '100%',
            aspectRatio: '1',
            objectFit: 'cover',
            display: 'block',
            borderRadius: 1,
          }}
        />
        {/* Upload progress */}
        {photo.progress < 100 && (
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, background: 'rgba(255,255,255,0.3)' }}>
            <motion.div
              style={{ height: '100%', background: 'var(--color-petal-400)', borderRadius: 2 }}
              initial={{ width: 0 }}
              animate={{ width: `${photo.progress}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
        )}
        {/* Remove button */}
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(photo.id) }}
          style={{
            position: 'absolute', top: 6, right: 6,
            width: 24, height: 24, borderRadius: '50%',
            background: 'rgba(0,0,0,0.6)', border: 'none',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <X size={12} color="white" />
        </button>
        {/* Drag handle */}
        <div
          style={{
            position: 'absolute', top: 6, left: 6,
            background: 'rgba(0,0,0,0.4)', borderRadius: 4,
            padding: '2px 4px', display: 'flex', alignItems: 'center',
          }}
          title="Drag to reorder"
        >
          <GripVertical size={12} color="white" />
        </div>
      </div>

      {/* Caption */}
      <div style={{ marginTop: 8, textAlign: 'center', paddingInline: 2 }}>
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
              width: '100%',
              border: 'none',
              borderBottom: '1px solid var(--color-blush-200)',
              outline: 'none',
              textAlign: 'center',
              fontFamily: 'var(--font-heading)',
              fontStyle: 'italic',
              fontSize: '0.75rem',
              color: 'var(--color-ink-soft)',
              background: 'transparent',
              padding: '2px 0',
              cursor: 'text',
            }}
          />
        ) : (
          <p
            onClick={(e) => { e.stopPropagation(); setEditing(true) }}
            style={{
              fontFamily: 'var(--font-heading)',
              fontStyle: 'italic',
              fontSize: '0.75rem',
              color: photo.caption ? 'var(--color-ink-soft)' : 'var(--color-ink-mute)',
              cursor: 'text',
              margin: 0,
              minHeight: 18,
            }}
            title="Click to add caption"
          >
            {photo.caption || 'add a caption...'}
          </p>
        )}
      </div>
    </motion.div>
  )
}

export default function PolaroidLayout({ photos, onRemove, onCaption, onDragStart, onDragEnter, onDragEnd, dragOverIndex }) {
  return (
    <div
      style={{
        background: 'linear-gradient(135deg, var(--color-blush-50), var(--color-cream-100))',
        borderRadius: 16,
        padding: 'clamp(1.5rem, 4vw, 2.5rem)',
        minHeight: 280,
      }}
    >
      <AnimatePresence>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
            gap: '2rem 1.5rem',
            padding: '1rem 0.5rem',
          }}
        >
          {photos.map((photo, index) => (
            <PolaroidCard
              key={photo.id}
              photo={photo}
              index={index}
              total={photos.length}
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
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', color: 'var(--color-ink-mute)', textAlign: 'center', marginTop: '1rem' }}>
        ✦ Drag polaroids to rearrange · Click caption to edit
      </p>
    </div>
  )
}
