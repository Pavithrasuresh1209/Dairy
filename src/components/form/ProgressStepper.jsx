import { motion } from 'framer-motion'

const STEPS = [
  { n: 1, label: 'About You',  emoji: '🌸' },
  { n: 2, label: 'Memories',   emoji: '✨' },
  { n: 3, label: 'Photos',     emoji: '📷' },
  { n: 4, label: 'Gift',       emoji: '🎁' },
  { n: 5, label: 'Review',     emoji: '💌' },
]

export default function ProgressStepper({ currentStep }) {
  const pct = ((currentStep - 1) / (STEPS.length - 1)) * 100

  return (
    <div
      style={{
        position: 'sticky',
        top: 64,
        zIndex: 40,
        background: 'rgba(255,253,249,0.94)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        borderBottom: '1px solid #ffd1db44',
        padding: '0.85rem 1.5rem',
      }}
    >
      <div
        style={{
          maxWidth: 580,
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative',
        }}
      >
        {/* Background thread */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 17,
            left: '5%',
            right: '5%',
            height: 2,
            background: 'repeating-linear-gradient(90deg, #ffd1db55 0, #ffd1db55 6px, transparent 6px, transparent 11px)',
            zIndex: 0,
          }}
        />
        {/* Progress fill */}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ width: `calc(${pct}% - 0%)` }}
          transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
          style={{
            position: 'absolute',
            top: 17,
            left: '5%',
            height: 2,
            background: 'linear-gradient(90deg, #ff8fb2, #d93b65)',
            borderRadius: 1,
            zIndex: 1,
            transformOrigin: 'left center',
          }}
        />

        {STEPS.map(({ n, label, emoji }) => {
          const done   = n < currentStep
          const active = n === currentStep

          return (
            <div
              key={n}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 5,
                position: 'relative',
                zIndex: 2,
                flex: 1,
              }}
            >
              {/* Wax-seal circle */}
              <motion.div
                animate={{
                  scale: active ? 1.18 : 1,
                  boxShadow: active
                    ? '0 0 0 4px rgba(255,143,178,0.22), 0 2px 10px rgba(240,78,122,0.28)'
                    : done
                      ? '0 2px 6px rgba(240,78,122,0.18)'
                      : '0 1px 4px rgba(61,42,53,0.09)',
                }}
                transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: active ? '1.05rem' : '0.9rem',
                  background: done
                    ? 'linear-gradient(135deg, #ff8fb2, #d93b65)'
                    : active
                      ? 'linear-gradient(135deg, #fff0f5, #ffdde8)'
                      : 'white',
                  border: done
                    ? '2px solid #d93b65'
                    : active
                      ? '2.5px solid #f04e7a'
                      : '2px solid #ffd1db',
                  cursor: 'default',
                }}
                aria-current={active ? 'step' : undefined}
              >
                {done ? (
                  <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                    <path d="M2.5 7L5.5 10L11.5 4" stroke="white" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <span role="img" aria-label={label}>{emoji}</span>
                )}
              </motion.div>

              {/* Label */}
              <span
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.62rem',
                  fontWeight: active ? 600 : 400,
                  color: active ? 'var(--color-petal-500)' : done ? 'var(--color-petal-400)' : 'var(--color-ink-mute)',
                  whiteSpace: 'nowrap',
                  transition: 'color 0.25s ease',
                  letterSpacing: '0.01em',
                }}
                className="hidden-mobile"
              >
                {label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
