import { motion } from 'framer-motion'

export default function PolaroidCard({ label, emoji, tilt = -2, children, style = {} }) {
  return (
    <motion.div
      whileHover={{ scale: 1.04, rotate: 0, zIndex: 10 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      style={{
        background: 'white',
        padding: '12px 12px 40px',
        borderRadius: 3,
        boxShadow: '0 6px 20px rgba(61,42,53,0.14), 0 1px 4px rgba(61,42,53,0.08)',
        transform: `rotate(${tilt}deg)`,
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        cursor: 'default',
        ...style,
      }}
    >
      {/* Photo area */}
      <div
        style={{
          width: '100%',
          aspectRatio: '1',
          background: 'linear-gradient(135deg, var(--color-petal-50), var(--color-lavender-100))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 48,
          borderRadius: 1,
          overflow: 'hidden',
        }}
      >
        {children ?? emoji}
      </div>

      {/* Label */}
      {label && (
        <p
          style={{
            fontFamily: 'var(--font-heading)',
            fontStyle: 'italic',
            fontSize: '0.78rem',
            color: 'var(--color-ink-soft)',
            marginTop: 10,
            textAlign: 'center',
          }}
        >
          {label}
        </p>
      )}
    </motion.div>
  )
}
