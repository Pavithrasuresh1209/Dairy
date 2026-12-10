import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, ChevronLeft } from 'lucide-react'
import PolaroidLayout from './layouts/PolaroidLayout'
import FilmStripLayout from './layouts/FilmStripLayout'
import ScrapbookLayout from './layouts/ScrapbookLayout'
import StackedLayout from './layouts/StackedLayout'

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 5 * 1024 * 1024
const MAX_FILES = 10

const LAYOUTS = [
  { id: 'polaroid',  label: 'Polaroid Collage', emoji: '📷' },
  { id: 'film',      label: 'Film Strip',        emoji: '🎞️' },
  { id: 'scrapbook', label: 'Scrapbook Grid',    emoji: '📌' },
  { id: 'stacked',   label: 'Stacked Vintage',   emoji: '🗂️' },
]

function EmptyState({ isDragActive }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem',
        padding: '3rem 2rem',
        borderRadius: 16,
        border: `2px dashed ${isDragActive ? 'var(--color-petal-400)' : 'var(--color-blush-200)'}`,
        background: isDragActive
          ? 'linear-gradient(135deg, #fff0f5, #ffe4ee)'
          : 'linear-gradient(135deg, var(--color-blush-50), var(--color-cream-50))',
        transition: 'all 0.2s ease',
        minHeight: 220,
      }}
    >
      <motion.div
        animate={{
          y: isDragActive ? -6 : [0, -5, 0],
          rotate: isDragActive ? 15 : [0, -4, 4, 0],
        }}
        transition={{ duration: isDragActive ? 0.3 : 3, repeat: isDragActive ? 0 : Infinity, ease: 'easeInOut' }}
        style={{ fontSize: '3.5rem', lineHeight: 1 }}
      >
        {isDragActive ? '📂' : '📷'}
      </motion.div>

      <div style={{ textAlign: 'center' }}>
        <p style={{ fontFamily: 'var(--font-heading)', fontStyle: 'italic', fontSize: '1.1rem', color: 'var(--color-ink)', margin: 0 }}>
          {isDragActive ? 'Drop your photos here!' : 'Add your favourite memories'}
        </p>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', color: 'var(--color-ink-mute)', margin: '0.4rem 0 0' }}>
          {isDragActive
            ? '✨ Release to upload'
            : 'Drag & drop or click to browse · up to 10 photos · 5 MB each'}
        </p>
      </div>

      {!isDragActive && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {['🌸', '☀️', '💕', '🌊', '🎉', '✨'].map((emoji, i) => (
            <motion.span
              key={emoji}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.08 }}
              style={{ fontSize: '1.2rem' }}
            >
              {emoji}
            </motion.span>
          ))}
        </div>
      )}
    </motion.div>
  )
}

export default function Step3Photos({ photos, setPhotos, errors, onNext, onBack }) {
  const [layout, setLayout] = useState('polaroid')
  const [isDragActive, setIsDragActive] = useState(false)
  const dragCounter = useRef(0)
  const fileInputRef = useRef(null)

  const dragItem = useRef(null)
  const dragOverItem = useRef(null)
  const [dragOverIndex, setDragOverIndex] = useState(null)

  const simulate = (id) => {
    let p = 0
    const iv = setInterval(() => {
      p += Math.random() * 22 + 10
      if (p >= 100) { p = 100; clearInterval(iv) }
      setPhotos(prev => prev.map(ph => ph.id === id ? { ...ph, progress: Math.round(p) } : ph))
    }, 120)
  }

  const addFiles = (files) => {
    const slots = MAX_FILES - photos.length
    if (slots <= 0) return
    const valid = Array.from(files)
      .filter(f => ACCEPTED.includes(f.type) && f.size <= MAX_SIZE)
      .slice(0, slots)
    const newPhotos = valid.map(file => ({
      id: `photo_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      file,
      preview: URL.createObjectURL(file),
      caption: '',
      progress: 0,
    }))
    setPhotos(prev => [...prev, ...newPhotos])
    newPhotos.forEach(p => simulate(p.id))
  }

  const onDragEnterZone = (e) => {
    if (!e.dataTransfer.types.includes('Files')) return
    dragCounter.current++
    setIsDragActive(true)
  }
  const onDragLeaveZone = () => {
    dragCounter.current--
    if (dragCounter.current === 0) setIsDragActive(false)
  }
  const onDragOverZone = (e) => { e.preventDefault() }
  const onDropZone = (e) => {
    e.preventDefault()
    dragCounter.current = 0
    setIsDragActive(false)
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files)
  }

  const onSortDragStart = (index) => { dragItem.current = index }
  const onSortDragEnter = (index) => { dragOverItem.current = index; setDragOverIndex(index) }
  const onSortDragEnd = () => {
    if (dragItem.current === null || dragOverItem.current === null || dragItem.current === dragOverItem.current) {
      resetDrag(); return
    }
    setPhotos(prev => {
      const arr = [...prev]
      const [moved] = arr.splice(dragItem.current, 1)
      arr.splice(dragOverItem.current, 0, moved)
      return arr
    })
    resetDrag()
  }
  const resetDrag = () => { dragItem.current = null; dragOverItem.current = null; setDragOverIndex(null) }

  const removePhoto = (id) => {
    setPhotos(prev => {
      const ph = prev.find(p => p.id === id)
      if (ph?.preview) URL.revokeObjectURL(ph.preview)
      return prev.filter(p => p.id !== id)
    })
  }

  const updateCaption = (id, caption) => {
    setPhotos(prev => prev.map(p => p.id === id ? { ...p, caption } : p))
  }

  const layoutProps = {
    photos,
    onRemove: removePhoto,
    onCaption: updateCaption,
    onDragStart: onSortDragStart,
    onDragEnter: onSortDragEnter,
    onDragEnd: onSortDragEnd,
    dragOverIndex,
  }

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', padding: '2.5rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--color-petal-50)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
          <span style={{ fontSize: '1.6rem', lineHeight: 1 }}>📷</span>
        </div>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontStyle: 'italic', marginBottom: '0.5rem' }}>
          Add some memories 📷
        </h2>
        <p style={{ fontFamily: 'var(--font-body)', color: 'var(--color-ink-soft)', fontSize: '0.95rem' }}>
          Totally optional — but photos make Pavi's heart so happy 🌸
        </p>
      </div>

      {/* Layout picker — only shown when photos exist */}
      {photos.length > 0 && (
        <div>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-mute)', marginBottom: '0.6rem' }}>
            Preview layout:
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {LAYOUTS.map(l => (
              <motion.button
                key={l.id}
                onClick={() => setLayout(l.id)}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 5,
                  padding: '6px 14px', borderRadius: 20,
                  border: layout === l.id
                    ? '2px solid var(--color-petal-400)'
                    : '1.5px solid var(--color-blush-200)',
                  background: layout === l.id
                    ? 'linear-gradient(135deg, var(--color-petal-50), var(--color-blush-100))'
                    : 'white',
                  fontFamily: 'var(--font-sans)', fontSize: '0.8rem',
                  color: layout === l.id ? 'var(--color-petal-600)' : 'var(--color-ink-soft)',
                  fontWeight: layout === l.id ? 600 : 400,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  boxShadow: layout === l.id ? '0 2px 8px rgba(240,78,122,0.15)' : 'none',
                }}
              >
                <span>{l.emoji}</span>
                <span>{l.label}</span>
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Drop zone */}
      {photos.length < MAX_FILES && (
        <div
          onDragEnter={onDragEnterZone}
          onDragLeave={onDragLeaveZone}
          onDragOver={onDragOverZone}
          onDrop={onDropZone}
          onClick={() => fileInputRef.current?.click()}
          style={{ cursor: 'pointer' }}
        >
          {photos.length === 0 ? (
            <EmptyState isDragActive={isDragActive} />
          ) : (
            <motion.div
              whileHover={{ borderColor: 'var(--color-petal-300)' }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1.25rem',
                borderRadius: 12,
                border: `1.5px dashed ${isDragActive ? 'var(--color-petal-400)' : 'var(--color-blush-200)'}`,
                background: isDragActive ? '#fff0f5' : 'var(--color-blush-50)',
                transition: 'all 0.2s ease',
              }}
            >
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--color-petal-100), var(--color-blush-100))',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <Upload size={16} color="var(--color-petal-500)" />
              </div>
              <div>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.85rem', color: 'var(--color-ink)', margin: 0, fontWeight: 500 }}>
                  Add more photos
                </p>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--color-ink-mute)', margin: 0 }}>
                  {MAX_FILES - photos.length} slot{MAX_FILES - photos.length !== 1 ? 's' : ''} remaining
                </p>
              </div>
            </motion.div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={ACCEPTED.join(',')}
            onChange={(e) => { addFiles(e.target.files); e.target.value = '' }}
            style={{ display: 'none' }}
          />
        </div>
      )}

      {/* Layout preview */}
      <AnimatePresence mode="wait">
        {photos.length > 0 && (
          <motion.div
            key={layout}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
          >
            {layout === 'polaroid'  && <PolaroidLayout  {...layoutProps} />}
            {layout === 'film'      && <FilmStripLayout {...layoutProps} />}
            {layout === 'scrapbook' && <ScrapbookLayout {...layoutProps} />}
            {layout === 'stacked'   && <StackedLayout   {...layoutProps} />}
          </motion.div>
        )}
      </AnimatePresence>

      {photos.length > 0 && (
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-mute)', textAlign: 'right', margin: 0 }}>
          {photos.length} / {MAX_FILES} photos
        </p>
      )}

      {errors?.photos && (
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', color: '#e53e3e', margin: 0 }}>
          {errors.photos}
        </p>
      )}

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
        <motion.button
          className="btn-secondary"
          onClick={onBack}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <ChevronLeft size={16} /> Back
        </motion.button>
        <motion.button
          className="btn-primary"
          onClick={onNext}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
        >
          Next: Gift Designer 🎁
        </motion.button>
      </div>
    </div>
  )
}
