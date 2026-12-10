import { motion } from 'framer-motion'

const decorations = [
  // emoji, x%, y%, size, delay, duration, rotateRange
  { icon: '🌸', x: 6,  y: 12, size: 28, delay: 0,    dur: 4.5 },
  { icon: '💕', x: 88, y: 8,  size: 22, delay: 0.8,  dur: 5.2 },
  { icon: '⭐', x: 15, y: 72, size: 20, delay: 1.2,  dur: 3.8 },
  { icon: '🌸', x: 92, y: 55, size: 26, delay: 0.4,  dur: 4.9 },
  { icon: '✨', x: 50, y: 6,  size: 18, delay: 1.6,  dur: 4.2 },
  { icon: '🎀', x: 3,  y: 42, size: 24, delay: 0.9,  dur: 5.5 },
  { icon: '💗', x: 78, y: 82, size: 20, delay: 0.3,  dur: 4.0 },
  { icon: '🌼', x: 25, y: 88, size: 22, delay: 1.4,  dur: 4.7 },
  { icon: '⭐', x: 65, y: 15, size: 16, delay: 2.0,  dur: 3.5 },
  { icon: '🎀', x: 85, y: 30, size: 20, delay: 0.6,  dur: 5.0 },
  { icon: '💮', x: 40, y: 82, size: 18, delay: 1.1,  dur: 4.3 },
  { icon: '✨', x: 10, y: 55, size: 16, delay: 1.8,  dur: 3.9 },
]

export default function FloatingDecorations() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    >
      {decorations.map((d, i) => (
        <motion.div
          key={i}
          style={{
            position: 'absolute',
            left: `${d.x}%`,
            top: `${d.y}%`,
            fontSize: d.size,
            lineHeight: 1,
            userSelect: 'none',
          }}
          animate={{
            y: [0, -14, 0],
            rotate: [-3, 3, -3],
            opacity: [0.6, 1, 0.6],
          }}
          transition={{
            duration: d.dur,
            delay: d.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          {d.icon}
        </motion.div>
      ))}
    </div>
  )
}
