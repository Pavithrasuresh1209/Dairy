import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Heart, Camera, Send, BookOpen } from 'lucide-react'
import PageLayout from '../components/layout/PageLayout'
import FloatingDecorations from '../components/ui/FloatingDecorations'
import PolaroidCard from '../components/ui/PolaroidCard'
import EnvelopeSVG from '../components/ui/EnvelopeSVG'

/* ── Shared animation helpers ───────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
}
const stagger = {
  hidden: {},
  show:   { transition: { staggerChildren: 0.15 } },
}

/* ── Washi tape strip ───────────────────────────────────────────── */
function WashiTape({ color = '#ffb8cf', angle = -3, style = {} }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        height: 20,
        width: 68,
        background: color,
        opacity: 0.7,
        borderRadius: 2,
        transform: `rotate(${angle}deg)`,
        ...style,
      }}
    />
  )
}

/* ── Step card for instructions ─────────────────────────────────── */
function StepCard({ number, icon: Icon, title, desc }) {
  return (
    <motion.div
      variants={fadeUp}
      style={{
        background: 'white',
        borderRadius: 20,
        padding: '2rem 1.5rem',
        textAlign: 'center',
        boxShadow: '0 4px 20px rgba(61,42,53,0.08)',
        border: '1px solid var(--color-blush-100)',
        flex: 1,
        minWidth: 220,
        position: 'relative',
      }}
    >
      {/* Step number badge */}
      <div
        style={{
          position: 'absolute',
          top: -14,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 28,
          height: 28,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #ff8fb2, #d93b65)',
          color: 'white',
          fontFamily: 'var(--font-sans)',
          fontWeight: 700,
          fontSize: '0.75rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {number}
      </div>

      {/* Icon circle */}
      <div
        style={{
          width: 54,
          height: 54,
          borderRadius: '50%',
          background: 'var(--color-petal-50)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1rem',
        }}
      >
        <Icon size={22} color="var(--color-petal-500)" />
      </div>

      <h3
        style={{
          fontFamily: 'var(--font-heading)',
          fontSize: '1.1rem',
          color: 'var(--color-ink)',
          marginBottom: '0.5rem',
        }}
      >
        {title}
      </h3>
      <p
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '0.875rem',
          color: 'var(--color-ink-soft)',
          lineHeight: 1.6,
        }}
      >
        {desc}
      </p>
    </motion.div>
  )
}

/* ── Main page ──────────────────────────────────────────────────── */
export default function Home() {
  const navigate = useNavigate()

  return (
    <PageLayout>

      {/* ═══════════════════════════════════════
          HERO
      ════════════════════════════════════════ */}
      <section
        style={{
          position: 'relative',
          minHeight: '100vh',
          background: 'linear-gradient(160deg, #fff0f5 0%, #ffdde8 35%, #ece0ff 70%, #fff5f7 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          padding: '5rem 1.5rem 4rem',
        }}
      >
        {/* Paper texture overlay */}
        <div
          className="paper-texture"
          style={{ position: 'absolute', inset: 0, opacity: 0.4, pointerEvents: 'none' }}
        />

        {/* Floating decorations */}
        <FloatingDecorations />

        {/* Decorative polaroids — desktop only */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: 32,
            top: '50%',
            transform: 'translateY(-55%)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem',
          }}
          className="hidden-mobile"
        >
          <PolaroidCard label="best days 🌸" emoji="🎓" tilt={-3} style={{ width: 120 }} />
          <PolaroidCard label="forever friends 💕" emoji="👯" tilt={2.5} style={{ width: 110 }} />
        </div>

        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            right: 32,
            top: '50%',
            transform: 'translateY(-45%)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem',
          }}
          className="hidden-mobile"
        >
          <PolaroidCard label="golden memories ✨" emoji="🌟" tilt={3} style={{ width: 115 }} />
          <PolaroidCard label="see you forever 🎀" emoji="💌" tilt={-2} style={{ width: 120 }} />
        </div>

        {/* Centre content */}
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          style={{
            position: 'relative',
            zIndex: 1,
            maxWidth: 620,
            textAlign: 'center',
          }}
        >
          {/* Sticker tag */}
          <motion.div variants={fadeUp}>
            <span className="sticker" style={{ marginBottom: '1.25rem', display: 'inline-flex' }}>
              🎀 &nbsp; a farewell gift from the heart
            </span>
          </motion.div>

          {/* Envelope illustration */}
          <motion.div
            variants={fadeUp}
            style={{ marginBottom: '1.5rem' }}
          >
            <EnvelopeSVG size={120} />
          </motion.div>

          {/* Main heading */}
          <motion.h1
            variants={fadeUp}
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(2.8rem, 7vw, 5rem)',
              fontStyle: 'italic',
              fontWeight: 700,
              color: 'var(--color-ink)',
              lineHeight: 1.15,
              marginBottom: '1.5rem',
            }}
          >
            A Little Book<br />
            <span style={{ color: 'var(--color-petal-500)' }}>of Us</span>{' '}
            <span style={{ fontStyle: 'normal' }}>♡</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={fadeUp}
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 'clamp(1rem, 2.5vw, 1.15rem)',
              color: 'var(--color-ink-soft)',
              lineHeight: 1.75,
              marginBottom: '1rem',
              maxWidth: 540,
              margin: '0 auto 1rem',
            }}
          >
            Before we say goodbye to these college days, I wanted to keep a little piece of everyone who made them special.
          </motion.p>

          <motion.p
            variants={fadeUp}
            style={{
              fontFamily: 'var(--font-body)',
              fontStyle: 'italic',
              fontSize: 'clamp(0.9rem, 2vw, 1rem)',
              color: 'var(--color-ink-mute)',
              lineHeight: 1.75,
              maxWidth: 500,
              margin: '0 auto 2.5rem',
            }}
          >
            "Every laugh, every silly moment, every little memory deserves a place here. Leave me something I can come back to whenever I miss these days."
          </motion.p>

          {/* CTA Button */}
          <motion.div variants={fadeUp}>
            <motion.button
              className="btn-primary"
              style={{
                fontSize: '1.05rem',
                padding: '0.9rem 2.25rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
              }}
              onClick={() => navigate('/memories')}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
            >
              Leave a Memory for Me 💌
              <ArrowRight size={18} />
            </motion.button>
          </motion.div>

          {/* Scroll hint */}
          <motion.div
            variants={fadeUp}
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              marginTop: '3rem',
              color: 'var(--color-ink-mute)',
              fontFamily: 'var(--font-sans)',
              fontSize: '0.75rem',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            scroll down ↓
          </motion.div>
        </motion.div>
      </section>

      {/* ═══════════════════════════════════════
          NOTE FROM PAVI
      ════════════════════════════════════════ */}
      <section
        style={{
          padding: '6rem 1.5rem',
          background: 'var(--color-cream-50)',
          position: 'relative',
        }}
      >
        {/* Top wavy divider */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0, left: 0, right: 0,
            height: 40,
            background: 'linear-gradient(160deg, #fff0f5, #ffdde8)',
            clipPath: 'ellipse(55% 100% at 50% 0%)',
          }}
        />

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          style={{ maxWidth: 680, margin: '0 auto', textAlign: 'center' }}
        >
          <motion.div variants={fadeUp}>
            <span className="sticker" style={{ marginBottom: '1.5rem', display: 'inline-flex' }}>
              📖 &nbsp; a little note from Pavi
            </span>
          </motion.div>

          {/* Diary card */}
          <motion.div
            variants={fadeUp}
            style={{
              position: 'relative',
              background: 'white',
              borderRadius: 20,
              padding: 'clamp(2rem, 5vw, 3.5rem)',
              boxShadow: '0 8px 32px rgba(61,42,53,0.1)',
              border: '1px solid var(--color-cream-200)',
              textAlign: 'left',
            }}
          >
            {/* Washi tape decoration */}
            <WashiTape
              color="linear-gradient(135deg, #ffb8cf, #d8bfff)"
              angle={-2}
              style={{
                top: -10, left: '50%', transform: 'translateX(-50%) rotate(-2deg)',
                background: 'linear-gradient(135deg, #ffb8cf88, #d8bfff88)',
              }}
            />

            {/* Lined paper lines */}
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '3.5rem',
                  right: '2rem',
                  top: `${100 + i * 36}px`,
                  height: 1,
                  background: 'var(--color-cream-200)',
                  opacity: 0.6,
                }}
              />
            ))}

            {/* Date stamp */}
            <p
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.75rem',
                color: 'var(--color-ink-mute)',
                marginBottom: '1.25rem',
                position: 'relative',
              }}
            >
              December 2026 · Last day of college 🎓
            </p>

            <div style={{ position: 'relative' }}>
              <p
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '1.05rem',
                  color: 'var(--color-ink)',
                  lineHeight: 1.85,
                  marginBottom: '1.25rem',
                }}
              >
                Dear everyone who's been a part of my college life,
              </p>
              <p
                style={{
                  fontFamily: 'var(--font-body)',
                  fontStyle: 'italic',
                  fontSize: '1rem',
                  color: 'var(--color-ink-soft)',
                  lineHeight: 1.85,
                  marginBottom: '1.25rem',
                }}
              >
                It's hard to believe these years are over. When I think about everything that happened between these walls — the last-minute submissions, the chaotic group projects, the cafeteria lunches that stretched into hours — I realize how much of it I never want to forget.
              </p>
              <p
                style={{
                  fontFamily: 'var(--font-body)',
                  fontStyle: 'italic',
                  fontSize: '1rem',
                  color: 'var(--color-ink-soft)',
                  lineHeight: 1.85,
                  marginBottom: '1.5rem',
                }}
              >
                This little book is my way of holding on to all of you — the people who made these years the best chapter of my life. Write me a memory. Tell me your favourite moment. Leave me a little something to come back to when I miss us.
              </p>
              <p
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1.1rem',
                  color: 'var(--color-petal-500)',
                }}
              >
                With all my love, Pavi 🌸
              </p>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* ═══════════════════════════════════════
          MEMORIES DESERVE A SPACE
      ════════════════════════════════════════ */}
      <section
        style={{
          padding: '6rem 1.5rem',
          background: 'linear-gradient(180deg, #fff5f7 0%, #ffe8ed 100%)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center' }}
        >
          <motion.div variants={fadeUp}>
            <span className="sticker" style={{ marginBottom: '1.25rem', display: 'inline-flex' }}>
              🌸 &nbsp; our memories
            </span>
          </motion.div>

          <motion.h2
            variants={fadeUp}
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(2rem, 5vw, 3rem)',
              fontStyle: 'italic',
              color: 'var(--color-ink)',
              marginBottom: '1rem',
            }}
          >
            Our memories deserve<br />a little space forever.
          </motion.h2>

          <motion.p
            variants={fadeUp}
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '1rem',
              color: 'var(--color-ink-soft)',
              maxWidth: 480,
              margin: '0 auto 3rem',
              lineHeight: 1.75,
            }}
          >
            This book will live here — always open, always waiting — full of all the little things that made these years ours.
          </motion.p>

          {/* Polaroid grid */}
          <motion.div
            variants={stagger}
            style={{
              display: 'flex',
              gap: '1.5rem',
              justifyContent: 'center',
              flexWrap: 'wrap',
              padding: '1rem 0 2rem',
            }}
          >
            {[
              { emoji: '☕', label: 'canteen talks', tilt: -3 },
              { emoji: '📸', label: 'silly photos', tilt: 1.5 },
              { emoji: '🎉', label: 'celebrations', tilt: -2 },
              { emoji: '📚', label: 'study nights', tilt: 3 },
              { emoji: '💃', label: 'we danced!', tilt: -1.5 },
            ].map((p) => (
              <motion.div key={p.label} variants={fadeUp}>
                <PolaroidCard label={p.label} emoji={p.emoji} tilt={p.tilt} style={{ width: 130 }} />
              </motion.div>
            ))}
          </motion.div>

          <motion.div variants={fadeUp}>
            <p
              style={{
                fontFamily: 'var(--font-heading)',
                fontStyle: 'italic',
                fontSize: '1.3rem',
                color: 'var(--color-petal-500)',
                marginTop: '1rem',
              }}
            >
              "Some chapters are just too good to close." ♡
            </p>
          </motion.div>
        </motion.div>
      </section>

      {/* ═══════════════════════════════════════
          HOW IT WORKS
      ════════════════════════════════════════ */}
      <section
        style={{
          padding: '6rem 1.5rem',
          background: 'var(--color-paper)',
        }}
      >
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          style={{ maxWidth: 860, margin: '0 auto', textAlign: 'center' }}
        >
          <motion.div variants={fadeUp}>
            <span className="sticker" style={{ marginBottom: '1.25rem', display: 'inline-flex' }}>
              💌 &nbsp; how it works
            </span>
          </motion.div>

          <motion.h2
            variants={fadeUp}
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(1.8rem, 4vw, 2.6rem)',
              fontStyle: 'italic',
              color: 'var(--color-ink)',
              marginBottom: '0.75rem',
            }}
          >
            Leaving a memory is simple
          </motion.h2>
          <motion.p
            variants={fadeUp}
            style={{
              fontFamily: 'var(--font-body)',
              color: 'var(--color-ink-soft)',
              marginBottom: '3rem',
            }}
          >
            It takes just a minute — but it'll mean the world. ✨
          </motion.p>

          {/* Step cards */}
          <motion.div
            variants={stagger}
            style={{
              display: 'flex',
              gap: '1.5rem',
              justifyContent: 'center',
              flexWrap: 'wrap',
              marginBottom: '3rem',
            }}
          >
            <StepCard
              number="1"
              icon={BookOpen}
              title="Open the memory page"
              desc="Click the button below (or the nav above) to open the memory submission page."
            />
            <StepCard
              number="2"
              icon={Camera}
              title="Write & upload"
              desc="Tell me your favourite memory, share a photo, write a little note — anything you'd like."
            />
            <StepCard
              number="3"
              icon={Send}
              title="Send it to Pavi"
              desc="Hit submit and your memory will be saved here forever, just for Pavi to read."
            />
          </motion.div>

          {/* Privacy note */}
          <motion.div
            variants={fadeUp}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: 'var(--color-petal-50)',
              border: '1px solid var(--color-petal-200)',
              borderRadius: 12,
              padding: '0.75rem 1.25rem',
            }}
          >
            <Heart size={14} fill="var(--color-petal-400)" color="var(--color-petal-400)" />
            <p
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.825rem',
                color: 'var(--color-ink-soft)',
              }}
            >
              All memories are private — only Pavi can read them.
            </p>
          </motion.div>
        </motion.div>
      </section>

      {/* ═══════════════════════════════════════
          FINAL CTA
      ════════════════════════════════════════ */}
      <section
        style={{
          padding: '7rem 1.5rem',
          background: 'linear-gradient(135deg, #fff0f5 0%, #ffdde8 50%, #ece0ff 100%)',
          position: 'relative',
          overflow: 'hidden',
          textAlign: 'center',
        }}
      >
        <FloatingDecorations />

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          style={{ position: 'relative', zIndex: 1, maxWidth: 560, margin: '0 auto' }}
        >
          <motion.div variants={fadeUp} style={{ fontSize: '3rem', marginBottom: '1rem' }}>
            🎀
          </motion.div>

          <motion.h2
            variants={fadeUp}
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(2rem, 5vw, 3.2rem)',
              fontStyle: 'italic',
              color: 'var(--color-ink)',
              marginBottom: '1rem',
              lineHeight: 1.25,
            }}
          >
            Will you leave me a little piece of you?
          </motion.h2>

          <motion.p
            variants={fadeUp}
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '1rem',
              color: 'var(--color-ink-soft)',
              lineHeight: 1.75,
              marginBottom: '2.5rem',
            }}
          >
            One last time — before we walk out those gates and into whatever comes next. Leave your memory here and I'll carry it with me always. 🌸
          </motion.p>

          <motion.div variants={fadeUp}>
            <motion.button
              className="btn-primary"
              style={{
                fontSize: '1.1rem',
                padding: '1rem 2.5rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
              }}
              onClick={() => navigate('/memories')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
            >
              <Heart size={18} fill="white" color="white" />
              Leave a Memory for Me
            </motion.button>
          </motion.div>

          <motion.p
            variants={fadeUp}
            style={{
              fontFamily: 'var(--font-heading)',
              fontStyle: 'italic',
              fontSize: '0.9rem',
              color: 'var(--color-ink-mute)',
              marginTop: '1.5rem',
            }}
          >
            It only takes a minute. It'll last a lifetime. ♡
          </motion.p>
        </motion.div>
      </section>

    </PageLayout>
  )
}
