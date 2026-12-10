import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Trash2, Edit2, Check } from 'lucide-react'

const DEFAULT_COUPONS = [
  { id: 'c1', emoji: '☕', title: 'One Coffee Date', desc: 'Redeemable whenever you need a catch-up over coffee — no expiry, no questions asked.', color: '#c8956c', bg: 'linear-gradient(135deg,#fff3e0,#ffe0b2)' },
  { id: 'c2', emoji: '🌙', title: 'One Gossip Session', desc: 'Unlimited gossip, zero judgment, 100% confidential. Good for one very long night.', color: '#9c4dcc', bg: 'linear-gradient(135deg,#f3e5ff,#e8d5ff)' },
  { id: 'c3', emoji: '📞', title: 'Emergency Call', desc: 'Call me any time, day or night. I will pick up. No matter what.', color: '#f04e7a', bg: 'linear-gradient(135deg,#fff0f5,#ffdde8)' },
  { id: 'c4', emoji: '🤗', title: 'One Free Hug', desc: 'Valid for one very big, very warm hug. Redeemable immediately upon seeing each other.', color: '#2e7d32', bg: 'linear-gradient(135deg,#e8f5e9,#c8e6c9)' },
  { id: 'c5', emoji: '🌍', title: 'One Unforgettable Reunion', desc: 'Wherever life takes us, I promise to show up for a reunion that tops everything.', color: '#1565c0', bg: 'linear-gradient(135deg,#e3f2fd,#bbdefb)' },
]

const PALETTE = [
  { color: '#f04e7a', bg: 'linear-gradient(135deg,#fff0f5,#ffdde8)' },
  { color: '#9c4dcc', bg: 'linear-gradient(135deg,#f3e5ff,#e8d5ff)' },
  { color: '#c8956c', bg: 'linear-gradient(135deg,#fff3e0,#ffe0b2)' },
  { color: '#1565c0', bg: 'linear-gradient(135deg,#e3f2fd,#bbdefb)' },
  { color: '#2e7d32', bg: 'linear-gradient(135deg,#e8f5e9,#c8e6c9)' },
  { color: '#b71c1c', bg: 'linear-gradient(135deg,#ffebee,#ffcdd2)' },
  { color: '#3d2a35', bg: 'linear-gradient(135deg,#fdf6ec,#fce4ec)' },
]

const EMOJI_OPTIONS = ['☕','🌙','📞','🤗','🌍','🎬','🍕','🎵','✈️','🏖️','🎂','🌸','💌','🧁','🎀','🛒','📚','🌊','🌈','🎁']

function CouponCard({ coupon, onEdit, onDelete }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      style={{
        background: coupon.bg,
        borderRadius: 16,
        padding: '1.25rem 1.5rem',
        position: 'relative',
        border: `2px solid ${coupon.color}22`,
        boxShadow: `0 4px 20px ${coupon.color}18`,
      }}
    >
      {/* Perforated edge */}
      <div style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, borderRadius: '50%', background: 'white', boxShadow: 'inset 0 0 0 2px rgba(0,0,0,0.06)' }} />
      <div style={{ position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, borderRadius: '50%', background: 'white', boxShadow: 'inset 0 0 0 2px rgba(0,0,0,0.06)' }} />

      {/* Dashed divider */}
      <div style={{ position: 'absolute', left: 24, right: 24, top: '50%', borderTop: `1.5px dashed ${coupon.color}44` }} />

      <div style={{ paddingLeft: 12, paddingRight: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '2rem', lineHeight: 1 }}>{coupon.emoji}</span>
          <div style={{ flex: 1 }}>
            <p style={{ fontFamily: 'var(--font-heading)', fontStyle: 'italic', fontSize: '1.05rem', color: coupon.color, margin: 0, fontWeight: 700 }}>
              {coupon.title}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            <button onClick={() => onEdit(coupon.id)}
              style={{ background: 'white', border: `1px solid ${coupon.color}44`, borderRadius: 8, padding: '4px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 3, color: coupon.color }}>
              <Edit2 size={12} />
            </button>
            <button onClick={() => onDelete(coupon.id)}
              style={{ background: 'white', border: '1px solid #e53e3e44', borderRadius: 8, padding: '4px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 3, color: '#e53e3e' }}>
              <Trash2 size={12} />
            </button>
          </div>
        </div>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'rgba(0,0,0,0.6)', margin: 0, lineHeight: 1.55 }}>
          {coupon.desc}
        </p>
        <div style={{ marginTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.65rem', color: coupon.color, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Pavi's Little Book of Us
          </span>
          <span style={{ fontFamily: 'monospace', fontSize: '0.65rem', color: 'rgba(0,0,0,0.3)' }}>♡ Class of 2026 ♡</span>
        </div>
      </div>
    </motion.div>
  )
}

function EditModal({ coupon, onSave, onClose }) {
  const [draft, setDraft] = useState({ ...coupon })
  const [emojiOpen, setEmojiOpen] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        style={{ background: 'white', borderRadius: 20, padding: '1.75rem', width: '100%', maxWidth: 440, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}
      >
        <h3 style={{ fontFamily: 'var(--font-heading)', fontStyle: 'italic', fontSize: '1.2rem', color: 'var(--color-ink)', margin: '0 0 1.25rem' }}>Edit Coupon</h3>

        {/* Emoji picker */}
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-soft)', display: 'block', marginBottom: 6 }}>Emoji</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button onClick={() => setEmojiOpen(e => !e)}
              style={{ fontSize: '1.8rem', background: 'var(--color-blush-50)', border: '1.5px solid var(--color-blush-200)', borderRadius: 10, padding: '6px 10px', cursor: 'pointer' }}>
              {draft.emoji}
            </button>
            {emojiOpen && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, background: 'white', border: '1px solid var(--color-blush-200)', borderRadius: 10, padding: 8 }}>
                {EMOJI_OPTIONS.map(e => (
                  <button key={e} onClick={() => { setDraft(d => ({ ...d, emoji: e })); setEmojiOpen(false) }}
                    style={{ fontSize: '1.3rem', background: 'none', border: 'none', cursor: 'pointer', borderRadius: 6, padding: 4 }}>
                    {e}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-soft)', display: 'block', marginBottom: 4 }}>Title</label>
          <input type="text" value={draft.title} onChange={e => setDraft(d => ({ ...d, title: e.target.value }))} maxLength={50}
            className="input-soft" style={{ width: '100%', boxSizing: 'border-box' }} />
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-soft)', display: 'block', marginBottom: 4 }}>Description</label>
          <textarea value={draft.desc} onChange={e => setDraft(d => ({ ...d, desc: e.target.value }))} rows={3} maxLength={200}
            className="input-soft" style={{ width: '100%', boxSizing: 'border-box', resize: 'vertical' }} />
        </div>

        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-soft)', display: 'block', marginBottom: 6 }}>Color theme</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {PALETTE.map(p => (
              <button key={p.color} onClick={() => setDraft(d => ({ ...d, color: p.color, bg: p.bg }))}
                style={{ width: 28, height: 28, borderRadius: '50%', background: p.color, border: draft.color === p.color ? '3px solid white' : '2px solid transparent', cursor: 'pointer', boxShadow: draft.color === p.color ? `0 0 0 2px ${p.color}` : '0 1px 4px rgba(0,0,0,0.15)' }}
              />
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ background: 'white', border: '1.5px solid var(--color-blush-200)', borderRadius: 10, padding: '8px 16px', fontFamily: 'var(--font-sans)', fontSize: '0.82rem', cursor: 'pointer', color: 'var(--color-ink-soft)' }}>Cancel</button>
          <motion.button onClick={() => onSave(draft)} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            style={{ background: 'linear-gradient(135deg,var(--color-petal-400),var(--color-petal-500))', border: 'none', borderRadius: 10, padding: '8px 20px', fontFamily: 'var(--font-sans)', fontSize: '0.82rem', fontWeight: 600, color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}>
            <Check size={14} /> Save
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function CouponBook({ value, onChange }) {
  const [coupons, _setCoupons] = useState(value?.coupons || DEFAULT_COUPONS)
  const [editing, setEditing] = useState(null)

  const setCoupons = (next) => {
    _setCoupons(next)
    onChange?.({ coupons: next })
  }

  const deleteCoupon = (id) => setCoupons(coupons.filter(c => c.id !== id))

  const saveCoupon = (draft) => {
    setCoupons(coupons.map(c => c.id === draft.id ? draft : c))
    setEditing(null)
  }

  const addCoupon = () => {
    const c = {
      id: `c_${Date.now()}`,
      emoji: '🎀',
      title: 'New Coupon',
      desc: 'Describe what this coupon is good for...',
      color: '#f04e7a',
      bg: 'linear-gradient(135deg,#fff0f5,#ffdde8)',
    }
    setCoupons([...coupons, c])
    setEditing(c.id)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h4 style={{ fontFamily: 'var(--font-heading)', fontStyle: 'italic', fontSize: '1.1rem', color: 'var(--color-ink)', margin: 0 }}>
            🎀 Friendship Coupons
          </h4>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-mute)', margin: '0.25rem 0 0' }}>
            {coupons.length} coupon{coupons.length !== 1 ? 's' : ''} · Click ✏ to edit any coupon
          </p>
        </div>
        <motion.button onClick={addCoupon} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
          style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'var(--color-petal-50)', border: '1.5px solid var(--color-petal-200)', borderRadius: 10, padding: '7px 14px', fontFamily: 'var(--font-sans)', fontSize: '0.8rem', color: 'var(--color-petal-600)', cursor: 'pointer', fontWeight: 600 }}>
          <Plus size={14} /> Add coupon
        </motion.button>
      </div>

      <AnimatePresence>
        {coupons.map(c => (
          <CouponCard key={c.id} coupon={c} onEdit={id => setEditing(id)} onDelete={deleteCoupon} />
        ))}
      </AnimatePresence>

      {coupons.length === 0 && (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-ink-mute)', fontFamily: 'var(--font-sans)', fontSize: '0.85rem' }}>
          No coupons yet. Click "Add coupon" to create one!
        </div>
      )}

      <AnimatePresence>
        {editing && (
          <EditModal
            coupon={coupons.find(c => c.id === editing)}
            onSave={saveCoupon}
            onClose={() => setEditing(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
