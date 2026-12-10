import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, Heart } from 'lucide-react'
import PageLayout from '../components/layout/PageLayout'
import FloatingDecorations from '../components/ui/FloatingDecorations'

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } }
const fadeUp  = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } } }

export default function ThankYou() {
  const navigate = useNavigate()

  // Confetti-like emoji burst (pure CSS/emoji animation)
  useEffect(() => {
    document.title = "Thank you! 🎀 · Pavi's Little Book of Us"
    return () => { document.title = "Pavi's Little Book of Us 🎀" }
  }, [])

  return (
    <PageLayout hideFooter>
      <div
        style={{
          position: 'relative',
          minHeight: '100vh',
          background: 'linear-gradient(160deg, #fff0f5 0%, #ffdde8 40%, #ece0ff 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          padding: '3rem 1.5rem',
        }}
      >
        <FloatingDecorations />

        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          style={{ position: 'relative', zIndex: 1, maxWidth: 560, textAlign: 'center' }}
        >
          {/* Envelope delivered */}
          <motion.div
            variants={fadeUp}
            animate={{ y: [0, -10, 0], rotate: [-2, 2, -2] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ fontSize: '5rem', marginBottom: '1.5rem', display: 'inline-block' }}
          >
            💌
          </motion.div>

          <motion.div variants={fadeUp}>
            <span className="sticker" style={{ display: 'inline-flex', marginBottom: '1.25rem' }}>
              🎀 &nbsp; letter delivered!
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(2.2rem, 6vw, 3.5rem)',
              fontStyle: 'italic',
              color: 'var(--color-ink)',
              lineHeight: 1.2,
              marginBottom: '1.25rem',
            }}
          >
            Thank you so much,<br />
            <span style={{ color: 'var(--color-petal-500)' }}>from the bottom of my heart.</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '1.05rem',
              color: 'var(--color-ink-soft)',
              lineHeight: 1.75,
              marginBottom: '0.75rem',
            }}
          >
            Your memory is safely tucked inside Pavi's little book. She'll open it when she needs to feel closest to these days — and your words will be right there waiting.
          </motion.p>

          <motion.p
            variants={fadeUp}
            style={{
              fontFamily: 'var(--font-body)',
              fontStyle: 'italic',
              fontSize: '1rem',
              color: 'var(--color-petal-500)',
              marginBottom: '2.5rem',
            }}
          >
            "Some goodbyes are really just 'see you later.' " 🌸
          </motion.p>

          {/* Heart decoration */}
          <motion.div
            variants={fadeUp}
            style={{
              display: 'flex',
              gap: 6,
              justifyContent: 'center',
              marginBottom: '2.5rem',
              color: 'var(--color-petal-300)',
            }}
          >
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, delay: i * 0.3, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Heart size={18} fill="currentColor" />
              </motion.div>
            ))}
          </motion.div>

          <motion.div variants={fadeUp}>
            <motion.button
              className="btn-primary"
              onClick={() => navigate('/')}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <Home size={16} />
              Back to the Book
            </motion.button>
          </motion.div>

          <motion.p
            variants={fadeUp}
            style={{
              fontFamily: 'var(--font-heading)',
              fontStyle: 'italic',
              fontSize: '0.85rem',
              color: 'var(--color-ink-mute)',
              marginTop: '1.5rem',
            }}
          >
            With love, always — Pavi ♡
          </motion.p>
        </motion.div>
      </div>
    </PageLayout>
  )
}
