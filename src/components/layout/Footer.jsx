import { Heart } from 'lucide-react'

export default function Footer() {
  return (
    <footer
      style={{
        background: 'var(--color-cream-100)',
        borderTop: '1px solid var(--color-blush-100)',
        padding: '2rem 1.5rem',
        textAlign: 'center',
      }}
    >
      <p
        style={{
          fontFamily: 'var(--font-heading)',
          fontStyle: 'italic',
          fontSize: '0.95rem',
          color: 'var(--color-ink-soft)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
        }}
      >
        Made with <Heart size={14} fill="var(--color-petal-400)" color="var(--color-petal-400)" /> for the best days of our lives
      </p>
      <p
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '0.75rem',
          color: 'var(--color-ink-mute)',
          marginTop: '0.5rem',
        }}
      >
        Pavi's Little Book of Us · Class of 2026
      </p>
    </footer>
  )
}
