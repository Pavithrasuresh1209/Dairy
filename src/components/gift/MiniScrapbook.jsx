import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Trash2, Type, Smile, Image as ImageIcon, ChevronLeft, ChevronRight, Copy } from 'lucide-react'

const BG_OPTIONS = [
  'linear-gradient(145deg,#fff0f5,#fce4ec)',
  'linear-gradient(145deg,#f3e5ff,#ffe4f0)',
  'linear-gradient(145deg,#e8f5e9,#f1f8e9)',
  'linear-gradient(145deg,#e3f2fd,#e8eaf6)',
  'linear-gradient(145deg,#fff9c4,#fff3cd)',
  'linear-gradient(145deg,#1a1a2e,#16213e)',
  'linear-gradient(145deg,#fbe9e7,#fff3e0)',
  'linear-gradient(145deg,#fffdf9,#fdf6ec)',
]

const STICKERS = ['🌸','💕','✨','🌟','🎀','❤️','💜','🌊','🦋','🍀','🌈','⭐','🎊','🌻','🌹','🧁','🍓','🌙','☀️','🎵']
const FONTS = ["'Playfair Display',serif", "'Lora',serif", "'DM Sans',sans-serif", "Georgia,serif"]
const TEXT_COLORS = ['#3d2a35','#1a1a2e','#f04e7a','#9c4dcc','#ffffff','#c8956c','#2e7d32','#1565c0']

function newPage() {
  return {
    id: `pg_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,
    bg: BG_OPTIONS[0],
    elements: [],
  }
}

function newTextEl() {
  return {
    id: `el_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,
    type: 'text',
    x: 20, y: 30,
    content: 'Write something here...',
    font: "'Playfair Display',serif",
    color: '#3d2a35',
    size: 16,
  }
}

function newStickerEl(emoji) {
  return {
    id: `el_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,
    type: 'sticker',
    x: 20 + Math.random() * 60,
    y: 20 + Math.random() * 60,
    emoji,
    size: 32,
  }
}

function newPhotoEl(preview) {
  return {
    id: `el_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,
    type: 'photo',
    x: 15, y: 15,
    preview,
    width: 40, // percent
    tilt: ((Math.floor(Math.random() * 7)) - 3),
  }
}

// ─── draggable element wrapper ────────────────────────────────────────────────
function DragEl({ el, selected, onSelect, onMove, children, containerRef }) {
  const start = useRef(null)

  const onMouseDown = (e) => {
    e.stopPropagation()
    onSelect()
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    start.current = { mx: e.clientX, my: e.clientY, ox: el.x, oy: el.y }
    const move = (ev) => {
      const dx = ((ev.clientX - start.current.mx) / rect.width) * 100
      const dy = ((ev.clientY - start.current.my) / rect.height) * 100
      onMove(
        Math.min(85, Math.max(0, start.current.ox + dx)),
        Math.min(85, Math.max(0, start.current.oy + dy)),
      )
    }
    const up = () => { start.current = null; window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up) }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
  }

  return (
    <div
      onMouseDown={onMouseDown}
      style={{
        position: 'absolute',
        left: `${el.x}%`,
        top: `${el.y}%`,
        cursor: 'grab',
        userSelect: 'none',
        outline: selected ? '2px dashed rgba(240,78,122,0.6)' : 'none',
        borderRadius: 4,
        padding: selected ? 2 : 0,
      }}
    >
      {children}
    </div>
  )
}

// ─── page canvas ──────────────────────────────────────────────────────────────
function PageCanvas({ page, selectedId, setSelectedId, onMove, onUpdateEl, onDeleteEl }) {
  const ref = useRef(null)

  return (
    <div
      ref={ref}
      onClick={() => setSelectedId(null)}
      style={{
        width: '100%',
        aspectRatio: '3/4',
        background: page.bg,
        borderRadius: 16,
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 8px 32px rgba(61,42,53,0.15)',
        userSelect: 'none',
      }}
    >
      {page.elements.map(el => (
        <DragEl key={el.id} el={el} selected={selectedId === el.id}
          onSelect={() => setSelectedId(el.id)}
          onMove={(x, y) => onMove(el.id, x, y)}
          containerRef={ref}
        >
          {el.type === 'text' && (
            <div style={{ position: 'relative' }}>
              <p
                contentEditable
                suppressContentEditableWarning
                onBlur={e => onUpdateEl(el.id, { content: e.currentTarget.textContent })}
                onClick={e => e.stopPropagation()}
                style={{
                  fontFamily: el.font,
                  fontSize: el.size,
                  color: el.color,
                  margin: 0,
                  minWidth: 80,
                  maxWidth: 200,
                  outline: 'none',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  fontStyle: el.font.includes('Playfair') || el.font.includes('Lora') ? 'italic' : 'normal',
                  cursor: 'text',
                  textShadow: page.bg.includes('1a1a2e') ? '0 1px 4px rgba(0,0,0,0.5)' : 'none',
                }}
              >
                {el.content}
              </p>
              {selectedId === el.id && (
                <button onMouseDown={e => { e.stopPropagation(); onDeleteEl(el.id) }}
                  style={{ position: 'absolute', top: -10, right: -10, width: 18, height: 18, borderRadius: '50%', background: '#e53e3e', border: 'none', color: 'white', fontSize: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1, zIndex: 10 }}>
                  ×
                </button>
              )}
            </div>
          )}
          {el.type === 'sticker' && (
            <div style={{ position: 'relative', fontSize: el.size, lineHeight: 1 }}>
              {el.emoji}
              {selectedId === el.id && (
                <button onMouseDown={e => { e.stopPropagation(); onDeleteEl(el.id) }}
                  style={{ position: 'absolute', top: -10, right: -10, width: 18, height: 18, borderRadius: '50%', background: '#e53e3e', border: 'none', color: 'white', fontSize: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>
                  ×
                </button>
              )}
            </div>
          )}
          {el.type === 'photo' && (
            <div style={{ position: 'relative' }}>
              <img src={el.preview} alt="" draggable={false}
                style={{ width: `${el.width}vw`, maxWidth: 180, minWidth: 60, display: 'block', borderRadius: 4, boxShadow: '2px 4px 12px rgba(0,0,0,0.2)', transform: `rotate(${el.tilt}deg)`, border: '4px solid white' }}
              />
              {selectedId === el.id && (
                <button onMouseDown={e => { e.stopPropagation(); onDeleteEl(el.id) }}
                  style={{ position: 'absolute', top: -10, right: -10, width: 18, height: 18, borderRadius: '50%', background: '#e53e3e', border: 'none', color: 'white', fontSize: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>
                  ×
                </button>
              )}
            </div>
          )}
        </DragEl>
      ))}
    </div>
  )
}

// ─── main component ───────────────────────────────────────────────────────────
export default function MiniScrapbook({ value, onChange }) {
  const initPages = value?.pages || [newPage()]
  const [pages, _setPages] = useState(initPages)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [selectedId, setSelectedId] = useState(null)
  const [stickerOpen, setStickerOpen] = useState(false)
  const photoRef = useRef(null)

  const page = pages[currentIdx]

  const setPages = (next) => {
    _setPages(next)
    onChange?.({ pages: next })
  }

  const updatePage = (patch) => {
    setPages(pages.map((p, i) => i === currentIdx ? { ...p, ...patch } : p))
  }

  const updateEl = (id, patch) => {
    updatePage({ elements: page.elements.map(el => el.id === id ? { ...el, ...patch } : el) })
  }

  const moveEl = (id, x, y) => {
    _setPages(prev => prev.map((p, i) => i !== currentIdx ? p : {
      ...p,
      elements: p.elements.map(el => el.id === id ? { ...el, x, y } : el),
    }))
  }

  const deleteEl = (id) => {
    updatePage({ elements: page.elements.filter(el => el.id !== id) })
    setSelectedId(null)
  }

  const addText = () => {
    const el = newTextEl()
    updatePage({ elements: [...page.elements, el] })
    setSelectedId(el.id)
  }

  const addSticker = (emoji) => {
    const el = newStickerEl(emoji)
    updatePage({ elements: [...page.elements, el] })
    setStickerOpen(false)
  }

  const handlePhoto = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    const preview = URL.createObjectURL(f)
    const el = newPhotoEl(preview)
    updatePage({ elements: [...page.elements, el] })
    e.target.value = ''
  }

  const addPage = () => {
    const p = newPage()
    const next = [...pages, p]
    setPages(next)
    setCurrentIdx(next.length - 1)
  }

  const removePage = () => {
    if (pages.length === 1) return
    const next = pages.filter((_, i) => i !== currentIdx)
    setPages(next)
    setCurrentIdx(Math.min(currentIdx, next.length - 1))
    setSelectedId(null)
  }

  const selectedEl = page.elements.find(el => el.id === selectedId)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Page nav */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        <button onClick={() => { setCurrentIdx(i => Math.max(0, i - 1)); setSelectedId(null) }}
          disabled={currentIdx === 0}
          style={{ background: 'white', border: '1.5px solid var(--color-blush-200)', borderRadius: 8, padding: '5px 10px', cursor: currentIdx === 0 ? 'not-allowed' : 'pointer', opacity: currentIdx === 0 ? 0.4 : 1, display: 'flex', alignItems: 'center' }}>
          <ChevronLeft size={16} />
        </button>
        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem', color: 'var(--color-ink-soft)', flex: 1, textAlign: 'center' }}>
          Page {currentIdx + 1} of {pages.length}
        </span>
        <button onClick={() => { setCurrentIdx(i => Math.min(pages.length - 1, i + 1)); setSelectedId(null) }}
          disabled={currentIdx >= pages.length - 1}
          style={{ background: 'white', border: '1.5px solid var(--color-blush-200)', borderRadius: 8, padding: '5px 10px', cursor: currentIdx >= pages.length - 1 ? 'not-allowed' : 'pointer', opacity: currentIdx >= pages.length - 1 ? 0.4 : 1, display: 'flex', alignItems: 'center' }}>
          <ChevronRight size={16} />
        </button>
        <button onClick={addPage}
          style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'var(--color-petal-50)', border: '1.5px solid var(--color-petal-200)', borderRadius: 8, padding: '5px 10px', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-petal-600)' }}>
          <Plus size={13} /> Add page
        </button>
        {pages.length > 1 && (
          <button onClick={removePage}
            style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'white', border: '1px solid #e53e3e44', borderRadius: 8, padding: '5px 10px', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: '#e53e3e' }}>
            <Trash2 size={13} /> Remove
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: '1.25rem', alignItems: 'start' }}>
        {/* Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Page background */}
          <div>
            <label style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-soft)', display: 'block', marginBottom: 6 }}>Page background</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 6 }}>
              {BG_OPTIONS.map((bg, i) => (
                <button key={i} onClick={() => updatePage({ bg })}
                  style={{ height: 32, borderRadius: 6, background: bg, border: page.bg === bg ? '3px solid var(--color-petal-400)' : '1.5px solid rgba(0,0,0,0.08)', cursor: 'pointer', boxShadow: page.bg === bg ? '0 0 0 2px white, 0 0 0 4px var(--color-petal-400)' : 'none' }} />
              ))}
            </div>
          </div>

          {/* Add elements */}
          <div>
            <label style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-soft)', display: 'block', marginBottom: 6 }}>Add to page</label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button onClick={addText}
                style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'var(--color-blush-50)', border: '1.5px solid var(--color-blush-200)', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-soft)' }}>
                <Type size={13} /> Text
              </button>
              <div style={{ position: 'relative' }}>
                <button onClick={() => setStickerOpen(o => !o)}
                  style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'var(--color-blush-50)', border: '1.5px solid var(--color-blush-200)', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-soft)' }}>
                  <Smile size={13} /> Sticker
                </button>
                {stickerOpen && (
                  <div style={{ position: 'absolute', top: '100%', left: 0, zIndex: 20, background: 'white', border: '1.5px solid var(--color-blush-200)', borderRadius: 12, padding: 10, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 4, width: 180 }}>
                    {STICKERS.map(e => (
                      <button key={e} onClick={() => addSticker(e)}
                        style={{ fontSize: '1.3rem', background: 'none', border: 'none', cursor: 'pointer', borderRadius: 6, padding: 4, lineHeight: 1 }}>
                        {e}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button onClick={() => photoRef.current?.click()}
                style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'var(--color-blush-50)', border: '1.5px solid var(--color-blush-200)', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-soft)' }}>
                <ImageIcon size={13} /> Photo
              </button>
              <input ref={photoRef} type="file" accept="image/*" onChange={handlePhoto} style={{ display: 'none' }} />
            </div>
          </div>

          {/* Selected element editor */}
          {selectedEl && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ background: 'var(--color-blush-50)', borderRadius: 12, padding: '1rem', border: '1.5px solid var(--color-blush-100)' }}
            >
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-soft)', margin: '0 0 0.75rem', fontWeight: 600 }}>
                Selected: {selectedEl.type}
              </p>

              {selectedEl.type === 'text' && (
                <>
                  <div style={{ marginBottom: '0.75rem' }}>
                    <label style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', color: 'var(--color-ink-mute)', display: 'block', marginBottom: 4 }}>Font</label>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {FONTS.map((f, i) => (
                        <button key={f} onClick={() => updateEl(selectedEl.id, { font: f })}
                          style={{ padding: '3px 8px', borderRadius: 6, border: selectedEl.font === f ? '2px solid var(--color-petal-400)' : '1px solid var(--color-blush-200)', background: selectedEl.font === f ? 'var(--color-petal-50)' : 'white', fontFamily: f, fontSize: '0.72rem', cursor: 'pointer', color: 'var(--color-ink)' }}>
                          {['Playfair','Lora','Sans','Georgia'][i]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div style={{ marginBottom: '0.75rem' }}>
                    <label style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', color: 'var(--color-ink-mute)', display: 'block', marginBottom: 4 }}>Size: {selectedEl.size}px</label>
                    <input type="range" min={10} max={48} value={selectedEl.size} onChange={e => updateEl(selectedEl.id, { size: +e.target.value })} style={{ width: '100%' }} />
                  </div>
                  <div>
                    <label style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', color: 'var(--color-ink-mute)', display: 'block', marginBottom: 4 }}>Color</label>
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                      {TEXT_COLORS.map(c => (
                        <button key={c} onClick={() => updateEl(selectedEl.id, { color: c })}
                          style={{ width: 22, height: 22, borderRadius: '50%', background: c, border: selectedEl.color === c ? '3px solid var(--color-petal-400)' : '1.5px solid rgba(0,0,0,0.12)', cursor: 'pointer', boxShadow: selectedEl.color === c ? '0 0 0 2px white, 0 0 0 3px var(--color-petal-400)' : 'none' }} />
                      ))}
                    </div>
                  </div>
                </>
              )}

              {selectedEl.type === 'sticker' && (
                <div>
                  <label style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', color: 'var(--color-ink-mute)', display: 'block', marginBottom: 4 }}>Size: {selectedEl.size}px</label>
                  <input type="range" min={16} max={80} value={selectedEl.size} onChange={e => updateEl(selectedEl.id, { size: +e.target.value })} style={{ width: '100%' }} />
                </div>
              )}

              {selectedEl.type === 'photo' && (
                <div>
                  <label style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', color: 'var(--color-ink-mute)', display: 'block', marginBottom: 4 }}>Size</label>
                  <input type="range" min={15} max={70} value={selectedEl.width} onChange={e => updateEl(selectedEl.id, { width: +e.target.value })} style={{ width: '100%' }} />
                  <label style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', color: 'var(--color-ink-mute)', display: 'block', marginBottom: 4, marginTop: 8 }}>Rotation: {selectedEl.tilt}°</label>
                  <input type="range" min={-25} max={25} value={selectedEl.tilt} onChange={e => updateEl(selectedEl.id, { tilt: +e.target.value })} style={{ width: '100%' }} />
                </div>
              )}

              <button onClick={() => { deleteEl(selectedEl.id) }}
                style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: '1px solid #e53e3e44', borderRadius: 8, padding: '4px 10px', color: '#e53e3e', fontFamily: 'var(--font-sans)', fontSize: '0.75rem', cursor: 'pointer' }}>
                <Trash2 size={12} /> Delete element
              </button>
            </motion.div>
          )}

          {!selectedEl && page.elements.length > 0 && (
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', color: 'var(--color-ink-mute)', margin: 0 }}>
              Click an element on the canvas to edit it. Drag to reposition. Click text to type directly.
            </p>
          )}
        </div>

        {/* Canvas */}
        <div style={{ position: 'sticky', top: '1rem' }}>
          <PageCanvas
            page={page}
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            onMove={moveEl}
            onUpdateEl={updateEl}
            onDeleteEl={deleteEl}
          />
          {/* Page thumbnails */}
          <div style={{ display: 'flex', gap: 6, marginTop: '0.75rem', flexWrap: 'wrap' }}>
            {pages.map((p, i) => (
              <button key={p.id} onClick={() => { setCurrentIdx(i); setSelectedId(null) }}
                style={{
                  width: 44, height: 58, borderRadius: 6, background: p.bg,
                  border: i === currentIdx ? '2.5px solid var(--color-petal-400)' : '1.5px solid rgba(0,0,0,0.12)',
                  cursor: 'pointer', flexShrink: 0,
                  boxShadow: i === currentIdx ? '0 0 0 1px white, 0 0 0 3px var(--color-petal-400)' : 'none',
                  position: 'relative', overflow: 'hidden',
                }}>
                <span style={{ position: 'absolute', bottom: 2, right: 3, fontFamily: 'monospace', fontSize: '0.6rem', color: 'rgba(0,0,0,0.4)' }}>{i + 1}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
