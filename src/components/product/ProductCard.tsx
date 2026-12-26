import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Scale } from 'lucide-react'
import type { Product } from '@/types'
import { formatPrice, calculateDiscountPercent } from '@/utils/format'
import { TiltCard } from '@/components/ui/TiltCard'
import { Badge } from '@/components/ui/Badge'
import { ProductImage } from '@/components/common/ProductImage'
import { AddToCartButton } from '@/components/cart/AddToCartButton'
import { useCompare } from '@/context/CompareContext'

interface ProductCardProps {
  product: Product
  categoryName?: string
}

export function ProductCard({ product, categoryName }: ProductCardProps) {
  const { toggle, isSelected } = useCompare()
  const discount = calculateDiscountPercent(product.price, product.oldPrice)
  const selected = isSelected(product.id)

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      data-product
      className="h-full"
    >
      <TiltCard className="group surface flex flex-col rounded-2xl p-2 transition-[border-color,box-shadow] duration-300 hover:border-primary-500/60 hover:shadow-glow">
        <div className="relative">
          <Link to={`/product/${product.id}`} className="block aspect-square overflow-hidden rounded-xl bg-bg-elevated">
            <ProductImage
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="photo-tone h-full w-full object-cover transition-[scale,filter] duration-700 ease-out group-hover:scale-105"
            />
          </Link>
          {product.badge && (
            <div className="pointer-events-none absolute top-2.5 right-2.5">
              <Badge variant="glass">{product.badge}</Badge>
            </div>
          )}
          <button
            type="button"
            onClick={() => toggle(product.id, product.categoryId)}
            title="أضف للمقارنة"
            aria-label={`أضف ${product.name} للمقارنة`}
            aria-pressed={selected}
            className={`absolute bottom-2 left-2 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-colors ${
              selected ? 'border-primary-500 bg-primary-600 text-white' : 'border-white/15 bg-bg/65 text-text-primary hover:border-primary-400 hover:bg-bg/85'
            }`}
          >
            <Scale size={16} />
          </button>
        </div>

        <div className="flex flex-1 flex-col px-2 pt-3 pb-2 sm:px-3">
          {categoryName && <span className="mb-1 text-xs text-text-muted">{categoryName}</span>}
          <Link
            to={`/product/${product.id}`}
            className="text-sm font-semibold leading-relaxed text-text-primary transition-colors line-clamp-2 hover:text-electric sm:text-base"
          >
            {product.name}
          </Link>
          <p className="mt-1 hidden text-sm text-text-secondary sm:line-clamp-1">{product.shortDescription}</p>

          <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-3">
            <span className="text-base font-bold text-text-primary sm:text-xl">{formatPrice(product.price, product.currency)}</span>
            {product.oldPrice && (
              <span className="text-xs text-text-muted line-through">{formatPrice(product.oldPrice, product.currency)}</span>
            )}
            {discount && <span className="text-xs font-semibold text-electric">خصم {discount.toLocaleString('ar-EG')}٪</span>}
          </div>

          <AddToCartButton
            product={product}
            iconSize={15}
            className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-primary-500/30 bg-primary-600/15 py-2.5 text-sm font-medium text-primary-200 transition-colors enabled:hover:border-primary-600 enabled:hover:bg-primary-600 enabled:hover:text-white"
          />
        </div>
      </TiltCard>
    </motion.div>
  )
}
