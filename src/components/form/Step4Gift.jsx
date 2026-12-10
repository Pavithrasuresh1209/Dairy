import { motion } from 'framer-motion'
import { Gift, ChevronLeft, ExternalLink, SkipForward } from 'lucide-react'

export default function Step4Gift({ onNext, onBack }) {
  const openGiftDesigner = () => {
    window.open('/gift', '_blank', 'noopener,noreferrer')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      style={{ maxWidth: 600, margin: '0 auto', padding: '2.5rem 1.5rem' }}
    >
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div
          style={{
            width: 56, height: 56, borderRadius: '50%',
            background: 'var(--color-lavender-100)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1rem',
          }}
        >
          <Gift size={24} color="var(--color-lavender-400)" />
        </div>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontStyle: 'italic', marginBottom: '0.5rem' }}>
          Send a digital gift? 🎁
        </h2>
        <p style={{ fontFamily: 'var(--font-body)', color: 'var(--color-ink-soft)', fontSize: '0.95rem' }}>
          Completely optional — but if you'd like to leave Pavi something extra special, you can design a personalized digital gift.
        </p>
      </div>

      {/* Gift card */}
      <motion.div
        whileHover={{ y: -4, boxShadow: '0 12px 32px rgba(61,42,53,0.14)' }}
        transition={{ type: 'spring', stiffness: 300 }}
        style={{
          background: 'linear-gradient(135deg, #fff0f5, #ece0ff)',
          borderRadius: 20,
          padding: '2.5rem',
          border: '1px solid var(--color-lavender-200)',
          textAlign: 'center',
          marginBottom: '1.5rem',
          cursor: 'pointer',
          position: 'relative',
          overflow: 'hidden',
        }}
        onClick={openGiftDesigner}
      >
        {/* Decorative background text */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute', top: 10, right: 20,
            fontSize: '5rem', opacity: 0.07, lineHeight: 1,
            fontFamily: 'var(--font-heading)', fontStyle: 'italic',
          }}
        >
          🎀
        </div>

        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎁</div>
        <h3
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.4rem',
            fontStyle: 'italic',
            color: 'var(--color-ink)',
            marginBottom: '0.5rem',
          }}
        >
          Create a Personalized Digital Gift
        </h3>
        <p
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '0.9rem',
            color: 'var(--color-ink-soft)',
            marginBottom: '1.5rem',
            lineHeight: 1.65,
          }}
        >
          Design a beautiful digital card, write a personal message, pick a theme — and it'll be attached to your memory submission.
        </p>
        <div
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'white',
            color: 'var(--color-lavender-400)',
            fontFamily: 'var(--font-sans)',
            fontWeight: 500,
            fontSize: '0.875rem',
            padding: '0.65rem 1.5rem',
            borderRadius: 999,
            border: '1.5px solid var(--color-lavender-200)',
            boxShadow: '0 2px 8px rgba(160,122,255,0.15)',
          }}
        >
          Open Gift Designer <ExternalLink size={14} />
        </div>
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '0.72rem',
            color: 'var(--color-ink-mute)',
            marginTop: 10,
          }}
        >
          Opens in a new tab — your form is saved here.
        </p>
      </motion.div>

      {/* Skip note */}
      <div
        style={{
          background: 'var(--color-cream-50)',
          borderRadius: 12,
          padding: '1rem 1.25rem',
          border: '1px solid var(--color-cream-200)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: '2.5rem',
        }}
      >
        <SkipForward size={16} color="var(--color-ink-mute)" style={{ flexShrink: 0 }} />
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem', color: 'var(--color-ink-soft)', margin: 0 }}>
          No gift? No problem! You can skip this step and go straight to review.
        </p>
      </div>

      {/* Nav */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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
          onClick={() => onNext(true)}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
        >
          Next: Review 👀
        </motion.button>
      </div>
    </motion.div>
  )
}
