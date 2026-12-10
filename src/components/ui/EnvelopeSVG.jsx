import { motion } from 'framer-motion'

export default function EnvelopeSVG({ size = 160 }) {
  return (
    <motion.div
      animate={{ y: [0, -8, 0] }}
      transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
      style={{ display: 'inline-block', filter: 'drop-shadow(0 8px 24px rgba(217,59,101,0.18))' }}
    >
      <svg
        width={size}
        height={size * 0.78}
        viewBox="0 0 200 156"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Envelope body */}
        <rect x="4" y="28" width="192" height="124" rx="10" fill="#fff0f5" stroke="#ffb8cf" strokeWidth="2.5" />

        {/* Envelope back flap (sealed, slightly open) */}
        <motion.path
          d="M4 38 L100 90 L196 38"
          stroke="#ffb8cf"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />

        {/* Top flap */}
        <motion.path
          d="M6 30 L100 4 L194 30"
          fill="#ffe8ed"
          stroke="#ffb8cf"
          strokeWidth="2.5"
          strokeLinejoin="round"
          animate={{ d: ['M6 30 L100 4 L194 30', 'M6 30 L100 -18 L194 30', 'M6 30 L100 4 L194 30'] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', times: [0, 0.5, 1] }}
        />

        {/* Bottom left fold line */}
        <path d="M4 152 L82 90" stroke="#ffb8cf" strokeWidth="1.5" opacity="0.5" />
        {/* Bottom right fold line */}
        <path d="M196 152 L118 90" stroke="#ffb8cf" strokeWidth="1.5" opacity="0.5" />

        {/* Heart seal */}
        <motion.path
          d="M100 115 C100 115 88 105 88 97 C88 92 92 88 96 88 C98 88 100 90 100 90 C100 90 102 88 104 88 C108 88 112 92 112 97 C112 105 100 115 100 115Z"
          fill="#f04e7a"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '100px 102px' }}
        />

        {/* Little stars around the envelope */}
        <text x="20" y="22" fontSize="14" opacity="0.7">✨</text>
        <text x="168" y="22" fontSize="12" opacity="0.6">⭐</text>
        <text x="8" y="140" fontSize="10" opacity="0.5">💕</text>
        <text x="178" y="145" fontSize="11" opacity="0.5">🌸</text>
      </svg>
    </motion.div>
  )
}
