import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Store } from 'lucide-react'

import { HeroCanvas } from './HeroCanvas'

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-grid">
      <div className="absolute inset-0 -z-10">
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-primary-600/25 blur-3xl animate-blob" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-electric/15 blur-3xl animate-blob-delay" />
      </div>

      {/* الشبكة بتدوب في لون الصفحة بدل ما تتقطع فجأة */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" />

      <HeroCanvas />

      {/* مساحة زيادة تحت في الموبايل عشان مشهد الـ 3D */}
      <div className="relative mx-auto max-w-7xl px-4 pt-24 pb-72 sm:px-6 sm:pt-32 sm:pb-80 xl:pb-32 text-center">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-bg-panel px-4 py-1.5 text-xs text-text-secondary mb-6"
        >
          <Store size={14} className="text-electric" />
          متجر إكسسوارات الكمبيوتر والجيمنج في مصر
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-6xl font-bold text-text-primary leading-tight mb-6"
        >
          طوّر الـ<span className="text-shimmer">Setup</span> بتاعك
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto max-w-xl text-lg text-text-secondary mb-10"
        >
          إكسسوارات كمبيوتر ولاب توب مختارة بعناية، اطلبها أونلاين وادفع لما توصلك.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-wrap items-center justify-center gap-4"
        >
          <Link
            to="/categories"
            className="flex items-center gap-2 btn-primary rounded-full px-7 py-3.5 text-sm font-medium text-white transition-all hover:brightness-110"
          >
            تسوق دلوقتي
            <ArrowLeft size={16} />
          </Link>
          <Link
            to="/featured"
            className="flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-7 py-3.5 text-sm font-medium text-text-primary backdrop-blur-sm transition-all hover:border-primary-500 hover:bg-white/8"
          >
            المنتجات المميزة
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
