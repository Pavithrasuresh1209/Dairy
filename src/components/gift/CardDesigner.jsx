import { useCallback, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Undo2, Redo2, Upload, Trash2, Plus } from 'lucide-react'

// ─── templates ───────────────────────────────────────────────────────────────
const TEMPLATES = [
  { id: 'classic',  label: 'Classic',  bg: 'linear-gradient(145deg,#fff0f5,#fce4ec)',  accent: '#f04e7a' },
  { id: 'floral',   label: 'Floral',   bg: 'linear-gradient(145deg,#f3e5ff,#ffe4f0)',  accent: '#9c4dcc' },
  { id: 'starry',   label: 'Starry',   bg: 'linear-gradient(145deg,#1a1a2e,#16213e)',  accent: '#ffd700' },
  { id: 'minimal',  label: 'Minimal',  bg: 'linear-gradient(145deg,#fffdf9,#fdf6ec)',  accent: '#c8956c' },
]

const BG_COLORS = [
  'linear-gradient(145deg,#fff0f5,#fce4ec)',
  'linear-gradient(145deg,#f3e5ff,#ffe4f0)',
  'linear-gradient(145deg,#e8f5e9,#f1f8e9)',
  'linear-gradient(145deg,#e3f2fd,#e8eaf6)',
  'linear-gradient(145deg,#fff9c4,#fff3cd)',
  'linear-gradient(145deg,#fbe9e7,#fff3e0)',
  'linear-gradient(145deg,#1a1a2e,#16213e)',
  'linear-gradient(145deg,#fffdf9,#fdf6ec)',
  '#fff0f5','#f3e5ff','#e3f2fd','#fff9c4',
  '#fce4ec','#e8f5e9','#ede7f6','#1a1a2e',
]

const FONTS = [
  { label: 'Playfair', value: "'Playfair Display', serif" },
  { label: 'Lora',     value: "'Lora', serif" },
  { label: 'DM Sans',  value: "'DM Sans', sans-serif" },
  { label: 'Georgia',  value: "Georgia, serif" },
  { label: 'Mono',     value: "monospace" },
]

const STICKER_GROUPS = [
  { label: 'Hearts',  items: ['❤️','🧡','💛','💚','💙','💜','🖤','🤍','💕','💞','💓','💗','💖','💝','💘'] },
  { label: 'Flowers', items: ['🌸','🌼','🌻','🌹','🌺','🌷','💐','🌿','🍀','🌱','🪷','🫧','✨','⭐','🌟'] },
  { label: 'Bows',    items: ['🎀','🎁','🎊','🎉','🎈','🎀','🪄','🧸','🍰','🧁','🍭','🌈','☁️','🦋','🕊️'] },
  { label: 'Fun',     items: ['😊','🥰','😍','🤗','😘','🌟','💫','🌙','☀️','🌊','🦄','🌸','🍓','🫶','✌️'] },
]

const TEXT_COLORS = ['#3d2a35','#1a1a2e','#f04e7a','#9c4dcc','#ffd700','#ffffff','#c8956c','#2e7d32','#1565c0','#b71c1c']

const initCard = {
  template: 'classic',
  bg: 'linear-gradient(145deg,#fff0f5,#fce4ec)',
  heading: 'For Pavi 🌸',
  message: 'You are one of the most wonderful people I have ever had the joy of knowing...',
  font: "'Playfair Display', serif",
  headingColor: '#3d2a35',
  messageColor: '#7a5c6a',
  stickers: [],
  photo: null,
}

// ─── sticker on card ─────────────────────────────────────────────────────────
function StickerEl({ sticker, selected, onSelect, onMove, onDelete }) {
  const dragStart = useRef(null)

  const onMouseDown = (e) => {
    e.stopPropagation()
    onSelect()
    const rect = e.currentTarget.parentElement.getBoundingClientRect()
    dragStart.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: sticker.x,
      origY: sticker.y,
    }
    const move = (ev) => {
      const dx = ((ev.clientX - dragStart.current.startX) / rect.width) * 100
      const dy = ((ev.clientY - dragStart.current.startY) / rect.height) * 100
      onMove(
        Math.min(90, Math.max(2, dragStart.current.origX + dx)),
        Math.min(90, Math.max(2, dragStart.current.origY + dy)),
      )
    }
    const up = () => { dragStart.current = null; window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up) }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
  }

  return (
    <div
      onMouseDown={onMouseDown}
      style={{
        position: 'absolute',
        left: `${sticker.x}%`,
        top: `${sticker.y}%`,
        fontSize: sticker.size,
        lineHeight: 1,
        cursor: 'grab',
        userSelect: 'none',
        outline: selected ? '2px dashed rgba(240,78,122,0.7)' : 'none',
        borderRadius: 4,
        padding: 2,
      }}
    >
      {sticker.emoji}
      {selected && (
        <button
          onMouseDown={(e) => { e.stopPropagation(); onDelete() }}
          style={{
            position: 'absolute', top: -10, right: -10,
            width: 18, height: 18, borderRadius: '50%',
            background: '#e53e3e', border: 'none',
            color: 'white', fontSize: 10, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1,
          }}
        >×</button>
      )}
    </div>
  )
}

// ─── card preview ─────────────────────────────────────────────────────────────
function CardPreview({ card, selectedSticker, setSelectedSticker, onMoveSticker, onDeleteSticker }) {
  const isDark = card.bg.includes('#1a1a2e') || card.bg.includes('16213e')

  return (
    <div
      onClick={() => setSelectedSticker(null)}
      style={{
        width: '100%',
        aspectRatio: '3/4',
        background: card.bg,
        borderRadius: 16,
        boxShadow: '0 8px 40px rgba(61,42,53,0.18)',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1.5rem',
        textAlign: 'center',
        userSelect: 'none',
      }}
    >
      {/* Photo */}
      {card.photo && (
        <div style={{
          width: '65%', aspectRatio: '1', borderRadius: '50%',
          overflow: 'hidden', marginBottom: '1rem',
          border: `4px solid ${isDark ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.8)'}`,
          boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
          flexShrink: 0,
        }}>
          <img src={card.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
      )}

      {/* Heading */}
      {card.heading && (
        <h2 style={{
          fontFamily: card.font,
          fontSize: 'clamp(1.1rem,4cqw,1.6rem)',
          color: card.headingColor,
          margin: '0 0 0.75rem',
          lineHeight: 1.25,
          fontStyle: card.font.includes('Playfair') || card.font.includes('Lora') ? 'italic' : 'normal',
        }}>
          {card.heading}
        </h2>
      )}

      {/* Divider */}
      <div style={{ width: 48, height: 2, background: isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.12)', borderRadius: 2, marginBottom: '0.75rem' }} />

      {/* Message */}
      {card.message && (
        <p style={{
          fontFamily: card.font,
          fontSize: 'clamp(0.72rem,2.5cqw,0.9rem)',
          color: card.messageColor,
          lineHeight: 1.65,
          margin: 0,
        }}>
          {card.message}
        </p>
      )}

      {/* Stickers */}
      {card.stickers.map(s => (
        <StickerEl
          key={s.id}
          sticker={s}
          selected={selectedSticker === s.id}
          onSelect={() => setSelectedSticker(s.id)}
          onMove={(x, y) => onMoveSticker(s.id, x, y)}
          onDelete={() => onDeleteSticker(s.id)}
        />
      ))}
    </div>
  )
}

// ─── main component ───────────────────────────────────────────────────────────
export default function CardDesigner({ value, onChange }) {
  const [card, _setCard] = useState(value || initCard)
  const [history, setHistory] = useState([value || initCard])
  const [histIdx, setHistIdx] = useState(0)
  const [selectedSticker, setSelectedSticker] = useState(null)
  const [stickerGroup, setStickerGroup] = useState(0)
  const [tab, setTab] = useState('template')
  const photoRef = useRef(null)

  const push = useCallback((next) => {
    const newHist = [...history.slice(0, histIdx + 1), next]
    setHistory(newHist)
    setHistIdx(newHist.length - 1)
    _setCard(next)
    onChange?.(next)
  }, [history, histIdx, onChange])

  const set = (patch) => push({ ...card, ...patch })

  const undo = () => {
    if (histIdx === 0) return
    const prev = history[histIdx - 1]
    setHistIdx(histIdx - 1)
    _setCard(prev)
    onChange?.(prev)
  }
  const redo = () => {
    if (histIdx >= history.length - 1) return
    const next = history[histIdx + 1]
    setHistIdx(histIdx + 1)
    _setCard(next)
    onChange?.(next)
  }

  const addSticker = (emoji) => {
    const s = {
      id: `s_${Date.now()}`,
      emoji,
      x: 20 + Math.random() * 60,
      y: 10 + Math.random() * 80,
      size: '2rem',
    }
    set({ stickers: [...card.stickers, s] })
    setSelectedSticker(s.id)
  }

  const moveSticker = (id, x, y) => {
    _setCard(c => ({ ...c, stickers: c.stickers.map(s => s.id === id ? { ...s, x, y } : s) }))
  }
  const deleteSticker = (id) => { set({ stickers: card.stickers.filter(s => s.id !== id) }); setSelectedSticker(null) }

  const handlePhoto = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    const url = URL.createObjectURL(f)
    set({ photo: url })
    e.target.value = ''
  }

  const TABS = ['template', 'background', 'text', 'stickers', 'photo']
  const TAB_LABELS = { template: '🎨 Template', background: '🖼 Background', text: '✍️ Text', stickers: '✨ Stickers', photo: '📷 Photo' }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Undo/Redo */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <button onClick={undo} disabled={histIdx === 0} title="Undo"
          style={{ background: 'white', border: '1px solid var(--color-blush-200)', borderRadius: 8, padding: '5px 10px', cursor: histIdx === 0 ? 'not-allowed' : 'pointer', opacity: histIdx === 0 ? 0.4 : 1, display: 'flex', alignItems: 'center', gap: 4 }}>
          <Undo2 size={14} /> <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem' }}>Undo</span>
        </button>
        <button onClick={redo} disabled={histIdx >= history.length - 1} title="Redo"
          style={{ background: 'white', border: '1px solid var(--color-blush-200)', borderRadius: 8, padding: '5px 10px', cursor: histIdx >= history.length - 1 ? 'not-allowed' : 'pointer', opacity: histIdx >= history.length - 1 ? 0.4 : 1, display: 'flex', alignItems: 'center', gap: 4 }}>
          <Redo2 size={14} /> <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem' }}>Redo</span>
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: '1.5rem', alignItems: 'start' }}>
        {/* Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Tab bar */}
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {TABS.map(t => (
              <button key={t} onClick={() => setTab(t)}
                style={{
                  padding: '5px 11px', borderRadius: 20,
                  border: tab === t ? '2px solid var(--color-petal-400)' : '1.5px solid var(--color-blush-200)',
                  background: tab === t ? 'var(--color-petal-50)' : 'white',
                  fontFamily: 'var(--font-sans)', fontSize: '0.75rem',
                  color: tab === t ? 'var(--color-petal-600)' : 'var(--color-ink-soft)',
                  fontWeight: tab === t ? 600 : 400,
                  cursor: 'pointer',
                }}>
                {TAB_LABELS[t]}
              </button>
            ))}
          </div>

          {/* Template */}
          {tab === 'template' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {TEMPLATES.map(tmpl => (
                <button key={tmpl.id} onClick={() => set({ template: tmpl.id, bg: tmpl.bg, headingColor: tmpl.id === 'starry' ? '#ffd700' : '#3d2a35', messageColor: tmpl.id === 'starry' ? 'rgba(255,255,255,0.75)' : '#7a5c6a' })}
                  style={{
                    height: 70, borderRadius: 10, background: tmpl.bg,
                    border: card.template === tmpl.id ? `3px solid ${tmpl.accent}` : '2px solid transparent',
                    cursor: 'pointer', position: 'relative', overflow: 'hidden',
                    boxShadow: card.template === tmpl.id ? `0 0 0 2px white, 0 0 0 4px ${tmpl.accent}` : '0 2px 8px rgba(0,0,0,0.1)',
                  }}>
                  <span style={{ position: 'absolute', bottom: 5, left: 0, right: 0, fontFamily: 'var(--font-sans)', fontSize: '0.7rem', color: tmpl.id === 'starry' ? '#ffd700' : '#3d2a35', fontWeight: 600 }}>
                    {tmpl.label}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Background */}
          {tab === 'background' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8 }}>
              {BG_COLORS.map((bg, i) => (
                <button key={i} onClick={() => set({ bg })}
                  title={bg}
                  style={{
                    height: 40, borderRadius: 8, background: bg,
                    border: card.bg === bg ? '3px solid var(--color-petal-400)' : '1.5px solid var(--color-blush-200)',
                    cursor: 'pointer',
                    boxShadow: card.bg === bg ? '0 0 0 2px white, 0 0 0 4px var(--color-petal-400)' : 'none',
                  }}
                />
              ))}
            </div>
          )}

          {/* Text */}
          {tab === 'text' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-soft)', display: 'block', marginBottom: 4 }}>Heading</label>
                <input type="text" value={card.heading} onChange={e => set({ heading: e.target.value })} maxLength={60}
                  className="input-soft" style={{ width: '100%', boxSizing: 'border-box' }} placeholder="For Pavi 🌸" />
              </div>
              <div>
                <label style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-soft)', display: 'block', marginBottom: 4 }}>Message</label>
                <textarea value={card.message} onChange={e => set({ message: e.target.value })} rows={5} maxLength={400}
                  className="input-soft" style={{ width: '100%', boxSizing: 'border-box', resize: 'vertical' }} placeholder="Write your heartfelt message here..." />
              </div>
              <div>
                <label style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-soft)', display: 'block', marginBottom: 4 }}>Font</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {FONTS.map(f => (
                    <button key={f.value} onClick={() => set({ font: f.value })}
                      style={{
                        padding: '4px 10px', borderRadius: 8,
                        border: card.font === f.value ? '2px solid var(--color-petal-400)' : '1.5px solid var(--color-blush-200)',
                        background: card.font === f.value ? 'var(--color-petal-50)' : 'white',
                        fontFamily: f.value, fontSize: '0.78rem',
                        cursor: 'pointer', color: 'var(--color-ink)',
                      }}>{f.label}</button>
                  ))}
                </div>
              </div>
              <div>
                <label style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-soft)', display: 'block', marginBottom: 4 }}>Heading color</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {TEXT_COLORS.map(c => (
                    <button key={c} onClick={() => set({ headingColor: c })}
                      title={c}
                      style={{
                        width: 26, height: 26, borderRadius: '50%', background: c,
                        border: card.headingColor === c ? '3px solid var(--color-petal-400)' : '2px solid rgba(0,0,0,0.1)',
                        cursor: 'pointer',
                        boxShadow: card.headingColor === c ? '0 0 0 2px white, 0 0 0 4px var(--color-petal-400)' : 'none',
                      }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <label style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-soft)', display: 'block', marginBottom: 4 }}>Message color</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {TEXT_COLORS.map(c => (
                    <button key={c} onClick={() => set({ messageColor: c })}
                      title={c}
                      style={{
                        width: 26, height: 26, borderRadius: '50%', background: c,
                        border: card.messageColor === c ? '3px solid var(--color-petal-400)' : '2px solid rgba(0,0,0,0.1)',
                        cursor: 'pointer',
                        boxShadow: card.messageColor === c ? '0 0 0 2px white, 0 0 0 4px var(--color-petal-400)' : 'none',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Stickers */}
          {tab === 'stickers' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {STICKER_GROUPS.map((g, i) => (
                  <button key={g.label} onClick={() => setStickerGroup(i)}
                    style={{
                      padding: '4px 10px', borderRadius: 20,
                      border: stickerGroup === i ? '2px solid var(--color-petal-400)' : '1.5px solid var(--color-blush-200)',
                      background: stickerGroup === i ? 'var(--color-petal-50)' : 'white',
                      fontFamily: 'var(--font-sans)', fontSize: '0.75rem',
                      color: stickerGroup === i ? 'var(--color-petal-600)' : 'var(--color-ink-soft)',
                      cursor: 'pointer',
                    }}>{g.label}</button>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 6 }}>
                {STICKER_GROUPS[stickerGroup].items.map((e, i) => (
                  <motion.button key={i} onClick={() => addSticker(e)}
                    whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }}
                    title={`Add ${e}`}
                    style={{
                      fontSize: '1.5rem', background: 'var(--color-blush-50)',
                      border: '1.5px solid var(--color-blush-100)', borderRadius: 8,
                      padding: '6px', cursor: 'pointer', lineHeight: 1,
                    }}>
                    {e}
                  </motion.button>
                ))}
              </div>
              {card.stickers.length > 0 && (
                <div>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', color: 'var(--color-ink-mute)', margin: '0 0 6px' }}>
                    Click a sticker on the card to select it, then drag to reposition.
                  </p>
                  <button onClick={() => set({ stickers: [] })}
                    style={{ background: 'none', border: '1px solid #e53e3e', borderRadius: 8, padding: '4px 10px', color: '#e53e3e', fontFamily: 'var(--font-sans)', fontSize: '0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Trash2 size={12} /> Clear all stickers
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Photo */}
          {tab === 'photo' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem', color: 'var(--color-ink-soft)', margin: 0 }}>
                Upload a photo to display on the card. It will appear as a circular frame.
              </p>
              <button onClick={() => photoRef.current?.click()}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '10px 16px', borderRadius: 10,
                  border: '1.5px dashed var(--color-blush-200)',
                  background: 'var(--color-blush-50)', cursor: 'pointer',
                  fontFamily: 'var(--font-sans)', fontSize: '0.82rem',
                  color: 'var(--color-ink-soft)',
                }}>
                <Upload size={16} /> {card.photo ? 'Change photo' : 'Upload photo'}
              </button>
              {card.photo && (
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <img src={card.photo} alt="" style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-blush-200)' }} />
                  <button onClick={() => set({ photo: null })}
                    style={{ background: 'none', border: '1px solid #e53e3e', borderRadius: 8, padding: '4px 10px', color: '#e53e3e', fontFamily: 'var(--font-sans)', fontSize: '0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Trash2 size={12} /> Remove
                  </button>
                </div>
              )}
              <input ref={photoRef} type="file" accept="image/*" onChange={handlePhoto} style={{ display: 'none' }} />
            </div>
          )}
        </div>

        {/* Live preview */}
        <div style={{ position: 'sticky', top: '1rem' }}>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', color: 'var(--color-ink-mute)', margin: '0 0 0.5rem', textAlign: 'center' }}>
            Live preview
          </p>
          <CardPreview
            card={card}
            selectedSticker={selectedSticker}
            setSelectedSticker={setSelectedSticker}
            onMoveSticker={moveSticker}
            onDeleteSticker={deleteSticker}
          />
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', color: 'var(--color-ink-mute)', margin: '0.5rem 0 0', textAlign: 'center' }}>
            Click stickers to select · drag to move
          </p>
        </div>
      </div>
    </div>
  )
}
