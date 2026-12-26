import { useEffect, useState } from 'react'
import { Check, ShoppingCart } from 'lucide-react'
import type { Product } from '@/types'
import { useCart } from '@/context/CartContext'
import { flyToCart } from '@/utils/flyToCart'

interface AddToCartButtonProps {
  product: Product
  quantity?: number
  className: string
  iconSize?: number
}

export function AddToCartButton({ product, quantity = 1, className, iconSize = 16 }: AddToCartButtonProps) {
  const { add, quantityOf } = useCart()
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (!added) return
    const timer = setTimeout(() => setAdded(false), 1800)
    return () => clearTimeout(timer)
  }, [added])

  const soldOut = product.stock === 0
  const overStock = product.stock != null && quantityOf(product.id) + quantity > product.stock

  let label = 'أضف للسلة'
  if (soldOut) label = 'غير متوفر حاليًا'
  else if (added) label = 'اتضاف للسلة'
  else if (overStock) label = 'كل الكمية المتاحة في السلة'

  return (
    <button
      type="button"
      disabled={soldOut || overStock}
      onClick={(e) => {
        add(product.id, quantity)
        flyToCart(e.currentTarget, product.image)
        setAdded(true)
      }}
      className={`${className} disabled:opacity-40 disabled:cursor-not-allowed`}
    >
      {label}
      {added ? <Check size={iconSize} /> : <ShoppingCart size={iconSize} />}
    </button>
  )
}
