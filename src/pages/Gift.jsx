import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, ChevronLeft } from 'lucide-react'
import PageLayout from '../components/layout/PageLayout'
import CardDesigner from '../components/gift/CardDesigner'
import SurpriseBox from '../components/gift/SurpriseBox'
import CouponBook from '../components/gift/CouponBook'
import MiniScrapbook from '../components/gift/MiniScrapbook'

const STORAGE_KEY = 'pavi_gift_draft'

const GIFT_TYPES = [
  {
    id: 'card',
    emoji: '💌',
    label: 'Digital Greeting Card',
    desc: 'Design a beautiful personalised card with photos, stickers and your heartfelt message.',
    color: '#f04e7a',
    bg: 'linear-gradient(135deg,#fff0f5,#fce4ec)',
  },
  {
    id: 'box',
    emoji: '🎁',
    label: 'Surprise Gift Box',
    desc: 'An animated gift box that opens to reveal your surprise message with hearts and confetti.',
    color: '#9c4dcc',
    bg: 'linear-gradient(135deg,#f3e5ff,#ffe4f0)',
  },
  {
    id: 'coupons',
    emoji: '🎀',
    label: 'Friendship Coupons',
    desc: 'Create a booklet of personalised friendship coupons — coffee dates, emergency calls and more.',
    color: '#c8956c',
    bg: 'linear-gradient(135deg,#fff3e0,#fce4ec)',
  },
  {
    id: 'scrapbook',
    emoji: '📖',
    label: 'Mini Scrapbook',
    desc: 'Build a multi-page digital scrapbook with photos, text, stickers and beautiful backgrounds.',
    color: '#1565c0',
    bg: 'linear-gradient(135deg,#e3f2fd,#e8eaf6)',
  },
]

function TypeCard({ type, onSelect }) {
  return (
    <motion.button
      whileHover={{ scale: 1.03, y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(type.id)}
      style={{
        background: type.bg,
        border: `2px solid ${type.color}22`,
        borderRadius: 20,
        padding: '2rem 1.5rem',
        textAlign: 'left',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        boxShadow: `0 4px 20px ${type.color}18`,
        transition: 'box-shadow 0.2s ease',
      }}
    >
      <span style={{ fontSize: '2.5rem', lineHeight: 1 }}>{type.emoji}</span>
      <h3 style={{ fontFamily: 'var(--font-heading)', fontStyle: 'italic', fontSize: '1.1rem', color: type.color, margin: 0, lineHeight: 1.3 }}>
        {type.label}
      </h3>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem', color: 'rgba(0,0,0,0.55)', margin: 0, lineHeight: 1.55 }}>
        {type.desc}
      </p>
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: type.color, fontWeight: 600, marginTop: 'auto' }}>
        Design this gift →
      </span>
    </motion.button>
  )
}

export default function Gift() {
  const navigate = useNavigate()
  const [giftType, setGiftType] = useState(null)
  const [giftData, setGiftData] = useState({})
  const [finalized, setFinalized] = useState(false)

  // Restore draft
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY)
      if (saved) {
        const { type, data } = JSON.parse(saved)
        if (type) setGiftType(type)
        if (data) setGiftData(data)
      }
    } catch {}
  }, [])

  // Save draft on change
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ type: giftType, data: giftData }))
    } catch {}
  }, [giftType, giftData])

  const handleChange = (data) => setGiftData(data)

  const handleFinalize = () => {
    // Store finalized gift for the memory submission to pick up
    try {
      sessionStorage.setItem('pavi_gift_final', JSON.stringify({ type: giftType, data: giftData, finalizedAt: Date.now() }))
    } catch {}
    setFinalized(true)
  }

  const type = GIFT_TYPES.find(t => t.id === giftType)

  if (finalized) {
    return (
      <PageLayout hideFooter>
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(145deg,#fff0f5,#ece0ff)', padding: '2rem' }}>
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            style={{ textAlign: 'center', maxWidth: 480 }}>
            <motion.div animate={{ rotate: [0, -10, 10, -5, 5, 0] }} transition={{ duration: 0.8, delay: 0.2 }} style={{ fontSize: '4rem', marginBottom: '1.25rem' }}>
              {type?.emoji || '🎁'}
            </motion.div>
            <CheckCircle size={48} color="#2e7d32" style={{ marginBottom: '1rem' }} />
            <h2 style={{ fontFamily: 'var(--font-heading)', fontStyle: 'italic', fontSize: '2rem', color: 'var(--color-ink)', margin: '0 0 0.75rem' }}>
              Gift finalized!
            </h2>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.95rem', color: 'var(--color-ink-soft)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
              Your <strong>{type?.label}</strong> has been saved. It will be attached to your memory when you submit the form.
              Head back to the memory form to continue.
            </p>
            <button onClick={() => navigate('/memories')}
              style={{ background: 'linear-gradient(135deg,var(--color-petal-400),var(--color-petal-500))', border: 'none', borderRadius: 20, padding: '10px 24px', fontFamily: 'var(--font-sans)', fontSize: '0.9rem', fontWeight: 600, color: 'white', cursor: 'pointer' }}>
              Back to memory form 💌
            </button>
          </motion.div>
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '2rem 1.5rem' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <span className="sticker" style={{ display: 'inline-flex', marginBottom: '1rem' }}>🎁 &nbsp; Send a Gift</span>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontStyle: 'italic', fontSize: 'clamp(2rem,5vw,3rem)', color: 'var(--color-ink)', margin: '0 0 0.75rem' }}>
            Design something special
          </h1>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--color-ink-soft)', maxWidth: 540, margin: '0 auto', lineHeight: 1.7 }}>
            Create a personalised digital gift that Pavi will treasure forever. Choose a gift type to get started.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {!giftType ? (
            /* Type selector */
            <motion.div
              key="selector"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: '1.25rem' }}>
                {GIFT_TYPES.map(t => <TypeCard key={t.id} type={t} onSelect={setGiftType} />)}
              </div>
            </motion.div>
          ) : (
            /* Designer */
            <motion.div
              key="designer"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
            >
              {/* Breadcrumb */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.75rem', flexWrap: 'wrap' }}>
                <button
                  onClick={() => { setGiftType(null); setFinalized(false) }}
                  style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '0.82rem', color: 'var(--color-ink-soft)', padding: 0 }}>
                  <ChevronLeft size={15} /> All gifts
                </button>
                <span style={{ color: 'var(--color-ink-mute)' }}>·</span>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem', color: type?.color, fontWeight: 600 }}>
                  {type?.emoji} {type?.label}
                </span>
              </div>

              {/* Designer component */}
              <div style={{ background: 'white', borderRadius: 20, padding: 'clamp(1.25rem,4vw,2rem)', boxShadow: '0 4px 24px rgba(61,42,53,0.08)', marginBottom: '1.5rem' }}>
                {giftType === 'card'      && <CardDesigner    value={giftData.card}      onChange={d => handleChange({ ...giftData, card: d })} />}
                {giftType === 'box'       && <SurpriseBox     value={giftData.box}       onChange={d => handleChange({ ...giftData, box: d })} />}
                {giftType === 'coupons'   && <CouponBook      value={giftData.coupons}   onChange={d => handleChange({ ...giftData, coupons: d })} />}
                {giftType === 'scrapbook' && <MiniScrapbook   value={giftData.scrapbook} onChange={d => handleChange({ ...giftData, scrapbook: d })} />}
              </div>

              {/* Finalize */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-mute)', margin: 0, flex: 1 }}>
                  Your gift is saved automatically as you design it.
                </p>
                <motion.button
                  onClick={handleFinalize}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  style={{
                    background: `linear-gradient(135deg,${type?.color || '#f04e7a'},${type?.color || '#f04e7a'}cc)`,
                    border: 'none', borderRadius: 20, padding: '11px 28px',
                    fontFamily: 'var(--font-sans)', fontSize: '0.9rem', fontWeight: 700,
                    color: 'white', cursor: 'pointer',
                    boxShadow: `0 4px 16px ${type?.color || '#f04e7a'}40`,
                    display: 'flex', alignItems: 'center', gap: 6,
                  }}>
                  <CheckCircle size={16} /> Finalize & attach gift
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageLayout>
  )
}
