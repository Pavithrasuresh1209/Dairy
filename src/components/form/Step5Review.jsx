import { motion } from 'framer-motion'
import { ChevronLeft, Edit3, Send, Loader, Gift } from 'lucide-react'

// Deterministic tilt from photo id — avoids re-render flicker from Math.random()
function photoTilt(id) {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0
  return ((h % 400) / 100) - 2 // −2 … +2 deg
}

const GIFT_LABELS = {
  card:      { emoji: '💌', label: 'Digital Greeting Card' },
  box:       { emoji: '🎁', label: 'Surprise Gift Box' },
  coupons:   { emoji: '🎀', label: 'Friendship Coupons' },
  scrapbook: { emoji: '📖', label: 'Mini Scrapbook' },
}

const QUESTION_LABELS = {
  favouriteMemory: { emoji: '💛', label: 'Favourite memory' },
  threeWords:      { emoji: '🌸', label: 'Three words to describe Pavi' },
  funniest:        { emoji: '😂', label: 'Funniest moment' },
  willMiss:        { emoji: '🥺', label: 'What you\'ll miss' },
  wantedToTell:    { emoji: '💌', label: 'Something you wanted to tell me' },
  advice:          { emoji: '✨', label: 'Advice for future Pavi' },
  neverForget:     { emoji: '📌', label: 'One memory to never forget' },
}

function ReviewSection({ title, emoji, children }) {
  return (
    <div
      style={{
        background: 'white',
        borderRadius: 16,
        padding: '1.5rem',
        border: '1px solid var(--color-blush-100)',
        boxShadow: '0 2px 8px rgba(61,42,53,0.05)',
        marginBottom: '1.25rem',
      }}
    >
      <h3
        style={{
          fontFamily: 'var(--font-heading)',
          fontSize: '1.1rem',
          fontStyle: 'italic',
          color: 'var(--color-ink)',
          marginBottom: '1rem',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          borderBottom: '1px solid var(--color-blush-100)',
          paddingBottom: '0.75rem',
        }}
      >
        {emoji} {title}
      </h3>
      {children}
    </div>
  )
}

function AboutRow({ label, value }) {
  if (!value) return null
  return (
    <div
      style={{
        display: 'flex', gap: 12, padding: '0.4rem 0',
        borderBottom: '1px solid var(--color-cream-100)',
      }}
    >
      <span
        style={{
          fontFamily: 'var(--font-sans)', fontSize: '0.78rem',
          color: 'var(--color-ink-mute)', minWidth: 110, flexShrink: 0,
        }}
      >
        {label}
      </span>
      <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--color-ink)' }}>
        {value}
      </span>
    </div>
  )
}

export default function Step5Review({ about, memories, photos, onBack, onSubmit, isSubmitting, submitError }) {
  const answeredMemories = Object.entries(memories).filter(([, v]) => v && v.trim())
  const hasPhotos = photos.length > 0

  // Read finalized gift from sessionStorage (set by /gift page on finalize)
  const attachedGift = (() => {
    try { return JSON.parse(sessionStorage.getItem('pavi_gift_final') || 'null') } catch { return null }
  })()

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      style={{ maxWidth: 680, margin: '0 auto', padding: '2.5rem 1.5rem' }}
    >
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>📖</div>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontStyle: 'italic', marginBottom: '0.5rem' }}>
          Your little letter is ready 💌
        </h2>
        <p style={{ fontFamily: 'var(--font-body)', color: 'var(--color-ink-soft)', fontSize: '0.95rem' }}>
          Take a moment to read it over. You can go back and edit anything before sealing it.
        </p>
      </div>

      {/* About */}
      <ReviewSection title="About you" emoji="🌸">
        <AboutRow label="Name"       value={about.fullName} />
        <AboutRow label="Nickname"   value={about.nickname} />
        <AboutRow label="Phone"      value={about.phone} />
        <AboutRow label="Email"      value={about.email} />
        <AboutRow label="Birthday"   value={about.birthday} />
        <AboutRow label="Department" value={about.department} />
        <AboutRow label="Address"    value={about.address} />
      </ReviewSection>

      {/* Memories */}
      {answeredMemories.length > 0 && (
        <ReviewSection title="Your memories" emoji="💛">
          {answeredMemories.map(([key, value]) => {
            const q = QUESTION_LABELS[key]
            if (!q) return null
            return (
              <div
                key={key}
                style={{
                  marginBottom: '1.25rem',
                  paddingBottom: '1.25rem',
                  borderBottom: '1px solid var(--color-cream-100)',
                }}
              >
                <p
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.78rem',
                    color: 'var(--color-ink-mute)',
                    marginBottom: 4,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  {q.emoji} {q.label}
                </p>
                <p
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.95rem',
                    color: 'var(--color-ink)',
                    lineHeight: 1.7,
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {value}
                </p>
              </div>
            )
          })}
          {answeredMemories.length === 0 && (
            <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--color-ink-mute)', fontSize: '0.9rem' }}>
              No memories written yet.
            </p>
          )}
        </ReviewSection>
      )}

      {/* Photos */}
      {hasPhotos && (
        <ReviewSection title={`${photos.length} photo${photos.length !== 1 ? 's' : ''}`} emoji="📸">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
              gap: '0.75rem',
            }}
          >
            {photos.map((p) => (
              <div
                key={p.id}
                style={{
                  background: 'white',
                  padding: '6px 6px 24px',
                  borderRadius: 3,
                  boxShadow: '0 3px 10px rgba(61,42,53,0.12)',
                  transform: `rotate(${photoTilt(p.id)}deg)`,
                }}
              >
                <img
                  src={p.preview}
                  alt="Memory"
                  style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: 1 }}
                />
                {p.caption && (
                  <p
                    style={{
                      fontFamily: 'var(--font-heading)',
                      fontStyle: 'italic',
                      fontSize: '0.68rem',
                      color: 'var(--color-ink-soft)',
                      textAlign: 'center',
                      marginTop: 4,
                      lineHeight: 1.3,
                    }}
                  >
                    {p.caption}
                  </p>
                )}
              </div>
            ))}
          </div>
        </ReviewSection>
      )}

      {/* Gift */}
      {attachedGift?.type ? (
        <ReviewSection title="Your digital gift" emoji="🎁">
          {(() => {
            const g = GIFT_LABELS[attachedGift.type] || { emoji: '🎁', label: attachedGift.type }
            return (
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span style={{ fontSize: '2.5rem', lineHeight: 1 }}>{g.emoji}</span>
                <div>
                  <p style={{ fontFamily: 'var(--font-heading)', fontStyle: 'italic', fontSize: '1rem', color: 'var(--color-ink)', margin: '0 0 2px' }}>
                    {g.label}
                  </p>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-mute)', margin: 0, display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Gift size={12} /> Attached · will be delivered with your memory
                  </p>
                </div>
              </div>
            )
          })()}
        </ReviewSection>
      ) : (
        <div style={{ marginBottom: '1.25rem', background: 'var(--color-cream-50)', borderRadius: 12, padding: '0.85rem 1.1rem', border: '1px dashed var(--color-cream-200)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '1.4rem' }}>🎁</span>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem', color: 'var(--color-ink-mute)', margin: 0 }}>
            No gift attached — you can still go back to Step 4 to add one, or submit as is.
          </p>
        </div>
      )}

      {/* Submit error */}
      {submitError && (
        <div
          style={{
            background: '#fff5f5',
            border: '1px solid #fca5a5',
            borderRadius: 10,
            padding: '0.85rem 1.1rem',
            marginBottom: '1.5rem',
            fontFamily: 'var(--font-sans)',
            fontSize: '0.85rem',
            color: '#c53030',
          }}
        >
          ⚠️ {submitError}
        </div>
      )}

      {/* Seal card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        style={{
          background: 'linear-gradient(135deg, #fff0f5, #ffdde8)',
          borderRadius: 20,
          padding: '2rem',
          textAlign: 'center',
          border: '1px solid var(--color-petal-200)',
          marginBottom: '2rem',
        }}
      >
        <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>💌</div>
        <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--color-ink-soft)', marginBottom: '1.5rem', fontSize: '1rem', lineHeight: 1.65 }}>
          Once you seal this letter, it'll be delivered straight to Pavi's heart. It can't be edited after submission.
        </p>
        <motion.button
          className="btn-primary"
          onClick={onSubmit}
          disabled={isSubmitting}
          whileHover={!isSubmitting ? { scale: 1.04 } : {}}
          whileTap={!isSubmitting ? { scale: 0.97 } : {}}
          style={{
            fontSize: '1.05rem',
            padding: '0.9rem 2.25rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            opacity: isSubmitting ? 0.75 : 1,
            cursor: isSubmitting ? 'not-allowed' : 'pointer',
          }}
        >
          {isSubmitting ? (
            <>
              <Loader size={18} style={{ animation: 'spin 1s linear infinite' }} />
              Sealing your letter...
            </>
          ) : (
            <>
              <Send size={18} />
              Seal My Little Letter 💌
            </>
          )}
        </motion.button>
      </motion.div>

      {/* Nav */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <motion.button
          className="btn-secondary"
          onClick={onBack}
          disabled={isSubmitting}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, opacity: isSubmitting ? 0.5 : 1 }}
        >
          <ChevronLeft size={16} /> Back
        </motion.button>
        <motion.button
          onClick={onBack}
          disabled={isSubmitting}
          style={{
            background: 'none', border: 'none', cursor: isSubmitting ? 'not-allowed' : 'pointer',
            fontFamily: 'var(--font-sans)', fontSize: '0.8rem',
            color: 'var(--color-ink-mute)',
            display: 'flex', alignItems: 'center', gap: 5,
            opacity: isSubmitting ? 0.5 : 1,
          }}
        >
          <Edit3 size={13} /> Edit answers
        </motion.button>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </motion.div>
  )
}
