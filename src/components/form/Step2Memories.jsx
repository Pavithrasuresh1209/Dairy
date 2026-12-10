import { motion } from 'framer-motion'
import { BookHeart, ChevronLeft } from 'lucide-react'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
}
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } }

const QUESTIONS = [
  {
    key: 'favouriteMemory',
    emoji: '💛',
    label: "What's your favourite memory with Pavi?",
    placeholder: 'Tell me about that moment — where were you, what happened, how did it feel...',
    required: true,
    maxLength: 600,
  },
  {
    key: 'threeWords',
    emoji: '🌸',
    label: 'Describe Pavi in three words',
    placeholder: 'e.g. Warm, Silly, Unforgettable...',
    maxLength: 80,
    rows: 2,
  },
  {
    key: 'funniest',
    emoji: '😂',
    label: "What's the funniest moment we shared?",
    placeholder: "The one that still makes you laugh when you think about it...",
    maxLength: 500,
  },
  {
    key: 'willMiss',
    emoji: '🥺',
    label: 'What will you miss the most?',
    placeholder: 'The little things, the routines, the people, the chaos...',
    maxLength: 400,
  },
  {
    key: 'wantedToTell',
    emoji: '💌',
    label: 'Is there anything you always wanted to tell me?',
    placeholder: 'This is your chance — no judgment, just honesty...',
    maxLength: 500,
  },
  {
    key: 'advice',
    emoji: '✨',
    label: 'What advice would you give to future Pavi?',
    placeholder: "What do you wish for her as she begins the next chapter...",
    maxLength: 400,
  },
  {
    key: 'neverForget',
    emoji: '📌',
    label: 'One memory you never want me to forget?',
    placeholder: 'The one that belongs to just the two of us...',
    maxLength: 400,
  },
]

function MemoryTextarea({ question, value, onChange, error }) {
  const count = value.length
  const { maxLength, rows = 4 } = question

  return (
    <motion.div
      variants={fadeUp}
      style={{
        background: 'white',
        borderRadius: 16,
        padding: '1.5rem',
        border: '1px solid var(--color-blush-100)',
        boxShadow: '0 2px 10px rgba(61,42,53,0.05)',
      }}
    >
      <label
        style={{
          fontFamily: 'var(--font-heading)',
          fontSize: '1rem',
          color: 'var(--color-ink)',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 8,
          marginBottom: '0.75rem',
          lineHeight: 1.4,
        }}
      >
        <span style={{ fontSize: '1.2rem', lineHeight: 1 }}>{question.emoji}</span>
        <span>
          {question.label}
          {question.required && (
            <span style={{ color: 'var(--color-petal-500)', marginLeft: 4, fontWeight: 700 }}>*</span>
          )}
        </span>
      </label>

      <textarea
        className="input-soft"
        rows={rows}
        maxLength={maxLength}
        placeholder={question.placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          resize: 'vertical',
          borderColor: error ? '#e05252' : undefined,
          fontFamily: 'var(--font-body)',
          fontSize: '0.95rem',
          lineHeight: 1.7,
        }}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
        {error ? (
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: '#e05252' }}>{error}</p>
        ) : (
          <span />
        )}
        <span
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '0.72rem',
            color: count >= maxLength * 0.9 ? 'var(--color-petal-500)' : 'var(--color-ink-mute)',
          }}
        >
          {count} / {maxLength}
        </span>
      </div>
    </motion.div>
  )
}

export default function Step2Memories({ memories, setMemories, errors, onNext, onBack }) {
  const set = (key) => (val) => setMemories((prev) => ({ ...prev, [key]: val }))

  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="show"
      style={{ maxWidth: 680, margin: '0 auto', padding: '2.5rem 1.5rem' }}
    >
      {/* Header */}
      <motion.div variants={fadeUp} style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div
          style={{
            width: 56, height: 56, borderRadius: '50%',
            background: 'var(--color-petal-50)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1rem',
          }}
        >
          <BookHeart size={24} color="var(--color-petal-500)" />
        </div>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontStyle: 'italic', marginBottom: '0.5rem' }}>
          Tell me everything 🌸
        </h2>
        <p style={{ fontFamily: 'var(--font-body)', color: 'var(--color-ink-soft)', fontSize: '0.95rem' }}>
          Answer as many or as few as you like. Write as much or as little as feels right.
        </p>
      </motion.div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {QUESTIONS.map((q) => (
          <MemoryTextarea
            key={q.key}
            question={q}
            value={memories[q.key]}
            onChange={set(q.key)}
            error={errors?.[q.key]}
          />
        ))}
      </div>

      {/* Nav */}
      <motion.div
        variants={fadeUp}
        style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
      >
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
          Next: Photos 📸
        </motion.button>
      </motion.div>
    </motion.div>
  )
}
