import { motion } from 'framer-motion'
import { User, Info } from 'lucide-react'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
}
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } }

function Field({ label, required, hint, children }) {
  return (
    <motion.div variants={fadeUp} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '0.825rem',
          fontWeight: 500,
          color: 'var(--color-ink-soft)',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        {label}
        {required ? (
          <span style={{ color: 'var(--color-petal-500)', fontWeight: 700 }}>*</span>
        ) : (
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.7rem',
              color: 'var(--color-ink-mute)',
              background: 'var(--color-cream-100)',
              padding: '1px 7px',
              borderRadius: 999,
            }}
          >
            optional
          </span>
        )}
      </label>
      {hint && (
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.73rem', color: 'var(--color-ink-mute)', margin: 0 }}>
          {hint}
        </p>
      )}
      {children}
    </motion.div>
  )
}

export default function Step1About({ about, setAbout, errors, onNext }) {
  const set = (key) => (e) => setAbout((prev) => ({ ...prev, [key]: e.target.value }))

  const handleNext = () => {
    if (!about.fullName.trim()) {
      onNext(false) // triggers error
      return
    }
    onNext(true)
  }

  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="show"
      style={{ maxWidth: 600, margin: '0 auto', padding: '2.5rem 1.5rem' }}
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
          <User size={24} color="var(--color-petal-500)" />
        </div>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontStyle: 'italic', marginBottom: '0.5rem' }}>
          Tell me who you are 🌸
        </h2>
        <p style={{ fontFamily: 'var(--font-body)', color: 'var(--color-ink-soft)', fontSize: '0.95rem' }}>
          Only your name is needed — everything else is completely up to you.
        </p>
      </motion.div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Required */}
        <Field label="Your full name" required>
          <input
            className="input-soft"
            type="text"
            placeholder="e.g. Priya Sharma"
            value={about.fullName}
            onChange={set('fullName')}
            maxLength={100}
            style={errors.fullName ? { borderColor: '#e05252' } : {}}
          />
          {errors.fullName && (
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: '#e05252', marginTop: 2 }}>
              {errors.fullName}
            </p>
          )}
        </Field>

        {/* Optional divider */}
        <motion.div variants={fadeUp}>
          <div
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              margin: '0.75rem 0',
              color: 'var(--color-ink-mute)',
              fontFamily: 'var(--font-sans)',
              fontSize: '0.75rem',
            }}
          >
            <div style={{ flex: 1, height: 1, background: 'var(--color-blush-100)' }} />
            <Info size={12} />
            <span>Optional details — only share what you're comfortable with</span>
            <div style={{ flex: 1, height: 1, background: 'var(--color-blush-100)' }} />
          </div>
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.78rem',
              color: 'var(--color-ink-mute)',
              background: 'var(--color-cream-50)',
              borderRadius: 10,
              padding: '0.65rem 1rem',
              border: '1px solid var(--color-cream-200)',
              lineHeight: 1.6,
            }}
          >
            💌 Pavi is asking for your contact details so she can personally reach out and thank you after reading your memory. These details are <strong>visible only to Pavi</strong> and will never be shared with anyone else. Your answers are saved as a local draft in your browser until you submit, and permanently deleted from this device when you seal your letter. Only share what you're comfortable with.
          </p>
        </motion.div>

        <Field label="What do I call you?" hint="Nickname, pet name, or the name only your closest friends use">
          <input className="input-soft" type="text" placeholder="e.g. Priya, Priyuu, PP..." value={about.nickname} onChange={set('nickname')} maxLength={50} />
        </Field>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <Field label="Phone number">
            <input className="input-soft" type="tel" placeholder="+91 98765 43210" value={about.phone} onChange={set('phone')} maxLength={30} />
          </Field>
          <Field label="Email address">
            <input className="input-soft" type="email" placeholder="you@example.com" value={about.email} onChange={set('email')} maxLength={200} />
          </Field>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <Field label="Your birthday" hint="So she never forgets 🎂">
            <input className="input-soft" type="date" value={about.birthday} onChange={set('birthday')} />
          </Field>
          <Field label="Department / Class">
            <input className="input-soft" type="text" placeholder="e.g. CSE, 2022–2026" value={about.department} onChange={set('department')} maxLength={100} />
          </Field>
        </div>

        <Field label="Home address" hint="Only if you'd like her to visit someday 🏡">
          <textarea
            className="input-soft"
            rows={2}
            placeholder="Your address..."
            value={about.address}
            onChange={set('address')}
            maxLength={300}
            style={{ resize: 'vertical' }}
          />
        </Field>
      </div>

      {/* Nav */}
      <motion.div variants={fadeUp} style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'flex-end' }}>
        <motion.button
          className="btn-primary"
          onClick={handleNext}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
        >
          Next: Memories ✨
        </motion.button>
      </motion.div>
    </motion.div>
  )
}
