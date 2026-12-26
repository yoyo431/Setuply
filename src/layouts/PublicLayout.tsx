import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { CompareBar } from '@/components/product/CompareBar'

export function PublicLayout() {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()

  // كل صفحة جديدة تبدأ من فوق، وزرار الرجوع يسيب المتصفح يرجع لنفس المكان
  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, navigationType])

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <motion.div key={pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: 'easeOut' }}>
          <Outlet />
        </motion.div>
      </main>
      <Footer />
      <CompareBar />
    </div>
  )
}
