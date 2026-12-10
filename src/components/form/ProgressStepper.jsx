import { Check } from 'lucide-react'

const STEPS = [
  { n: 1, label: 'About You' },
  { n: 2, label: 'Memories' },
  { n: 3, label: 'Photos' },
  { n: 4, label: 'Gift' },
  { n: 5, label: 'Review' },
]

export default function ProgressStepper({ currentStep }) {
  return (
    <div
      style={{
        background: 'white',
        borderBottom: '1px solid var(--color-blush-100)',
        padding: '1.25rem 1.5rem',
        position: 'sticky',
        top: 64,
        zIndex: 40,
      }}
    >
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        {/* Connecting line */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Background line */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '10%',
              right: '10%',
              height: 2,
              background: 'var(--color-blush-100)',
              transform: 'translateY(-50%)',
              zIndex: 0,
            }}
          />
          {/* Progress fill */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '10%',
              width: `${((currentStep - 1) / 4) * 80}%`,
              height: 2,
              background: 'linear-gradient(90deg, #ff8fb2, #d93b65)',
              transform: 'translateY(-50%)',
              zIndex: 1,
              transition: 'width 0.4s ease',
            }}
          />

          {STEPS.map(({ n, label }) => {
            const done   = n < currentStep
            const active = n === currentStep

            return (
              <div
                key={n}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                  position: 'relative',
                  zIndex: 2,
                }}
              >
                {/* Circle */}
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    transition: 'all 0.3s ease',
                    background: done
                      ? 'linear-gradient(135deg, #ff8fb2, #d93b65)'
                      : active
                      ? 'white'
                      : 'var(--color-cream-100)',
                    color: done
                      ? 'white'
                      : active
                      ? 'var(--color-petal-500)'
                      : 'var(--color-ink-mute)',
                    border: active
                      ? '2px solid var(--color-petal-400)'
                      : done
                      ? 'none'
                      : '2px solid var(--color-blush-200)',
                    boxShadow: active ? '0 0 0 4px rgba(255,143,178,0.2)' : 'none',
                  }}
                >
                  {done ? <Check size={15} strokeWidth={3} /> : n}
                </div>

                {/* Label */}
                <span
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.68rem',
                    fontWeight: active ? 600 : 400,
                    color: active
                      ? 'var(--color-petal-500)'
                      : done
                      ? 'var(--color-ink-soft)'
                      : 'var(--color-ink-mute)',
                    whiteSpace: 'nowrap',
                    transition: 'color 0.3s ease',
                  }}
                >
                  {label}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
