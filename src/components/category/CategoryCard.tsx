import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import type { Category, Product } from '@/types'
import { TiltCard } from '@/components/ui/TiltCard'
import { getCategoryCover } from '@/utils/categoryCover'
import { getIcon } from '@/utils/icons'
import { productsLabel } from '@/utils/plural'

interface CategoryCardProps {
  category: Category
  products: Product[]
  /** كارت كبير: عنوان أكبر ومعاه الوصف */
  large?: boolean
  className?: string
}

export function CategoryCard({ category, products, large = false, className = '' }: CategoryCardProps) {
  const Icon = getIcon(category.icon)
  const cover = getCategoryCover(category, products)
  const count = products.filter((p) => p.categoryId === category.id).length
  const [failedCover, setFailedCover] = useState<string>()
  const showCover = cover && cover !== failedCover

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className={`h-full ${className}`}
    >
      <TiltCard>
        <Link
          to={`/category/${category.slug}`}
          className="group surface relative flex h-full flex-col justify-end overflow-hidden rounded-2xl transition-[border-color,box-shadow] duration-300 hover:border-primary-500/60 hover:shadow-glow"
        >
          {showCover ? (
            <img
              src={cover}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setFailedCover(cover)}
              className="photo-tone absolute inset-0 h-full w-full object-cover transition-[scale,filter] duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <Icon strokeWidth={1} className="absolute inset-0 m-auto h-1/3 w-1/3 -translate-y-4 text-primary-400/40" />
          )}
          <div className="cover-scrim absolute inset-0" />

          <div className={`relative flex items-end justify-between gap-3 ${large ? 'p-5 sm:p-7' : 'p-4'}`}>
            <div className="min-w-0">
              <h3 className={`font-semibold text-white ${large ? 'text-2xl sm:text-3xl' : 'text-base sm:text-lg'}`}>{category.name}</h3>
              {large && <p className="mt-1.5 max-w-sm text-sm text-text-primary/80 line-clamp-2">{category.description}</p>}
              <p className={`text-xs text-text-secondary ${large ? 'mt-3' : 'mt-0.5'}`}>{productsLabel(count)}</p>
            </div>
            <span
              className={`flex shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-sm transition-colors duration-300 group-hover:border-primary-500 group-hover:bg-primary-600 ${
                large ? 'h-12 w-12' : 'h-9 w-9'
              }`}
            >
              <ArrowLeft size={large ? 20 : 16} className="transition-transform duration-300 group-hover:-translate-x-0.5" />
            </span>
          </div>
        </Link>
      </TiltCard>
    </motion.div>
  )
}
