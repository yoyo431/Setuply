import type { PointerEvent, ReactNode } from 'react'
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

const MAX_TILT = 7
const SPRING = { stiffness: 220, damping: 20, mass: 0.6 }

// كارت بيميل 3D ناحية الماوس مع لمعة خفيفة. على اللمس بيفضل ثابت
export function TiltCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reducedMotion = useReducedMotion()
  const rotateX = useSpring(0, SPRING)
  const rotateY = useSpring(0, SPRING)
  const y = useSpring(0, SPRING)
  const shine = useSpring(0, SPRING)
  const glareX = useMotionValue(50)
  const glareY = useMotionValue(50)
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(130, 182, 255, 0.16), transparent 55%)`

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse') return
    const box = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - box.left) / box.width
    const py = (e.clientY - box.top) / box.height
    rotateX.set((0.5 - py) * MAX_TILT * 2)
    rotateY.set((px - 0.5) * MAX_TILT * 2)
    y.set(-4)
    shine.set(1)
    glareX.set(px * 100)
    glareY.set(py * 100)
  }
  const onLeave = () => [rotateX, rotateY, y, shine].forEach((value) => value.set(0))

  return (
    <div onPointerMove={onMove} onPointerLeave={onLeave} className="h-full">
      <motion.div style={{ rotateX, rotateY, y, transformPerspective: 900 }} className={`relative h-full ${className}`}>
        {children}
        <motion.div aria-hidden="true" style={{ background: glare, opacity: shine }} className="pointer-events-none absolute inset-0 rounded-2xl" />
      </motion.div>
    </div>
  )
}
