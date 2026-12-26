import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

// المشهد بيتحمّل بعد ما الصفحة تظهر، ولو الجهاز مش بيدعم WebGL الصفحة بتفضل زي ما هي من غيره
export function HeroCanvas() {
  const ref = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    let cancelled = false
    let dispose: (() => void) | undefined
    import('./heroScene')
      .then(({ createHeroScene }) => {
        if (cancelled || !ref.current) return
        dispose = createHeroScene(ref.current, { animate: !reducedMotion })
        setReady(true)
      })
      .catch((err) => console.warn('مشهد الـ 3D مش متاح على الجهاز ده.', err))
    return () => {
      cancelled = true
      dispose?.()
    }
  }, [reducedMotion])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}
    />
  )
}
