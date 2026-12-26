import { useEffect } from 'react'
import type { Product } from '@/types'
import { useCart } from '@/context/CartContext'
import { useSettings } from '@/context/SettingsContext'
import { useProducts } from '@/hooks/useProducts'
import { calculateShipping } from '@/utils/shipping'

export interface CartLine {
  product: Product
  quantity: number
  problem: string | null
}

// يربط السلة بأحدث بيانات المنتجات ويحسب الإجمالي
export function useCartDetails() {
  const { items, remove } = useCart()
  const { products, loading: productsLoading, error, refresh } = useProducts()
  const { settings, loading: settingsLoading, refresh: refreshSettings } = useSettings()

  const ready = !productsLoading && !error

  // منتج اتحذف من المتجر يخرج من السلة
  useEffect(() => {
    if (!ready) return
    for (const item of items) {
      if (!products.some((p) => p.id === item.productId)) remove(item.productId)
    }
  }, [ready, items, products, remove])

  const lines: CartLine[] = items.flatMap(({ productId, quantity }) => {
    const product = products.find((p) => p.id === productId)
    if (!product) return []
    let problem: string | null = null
    if (product.stock === 0) problem = 'المنتج ده خلص. شيله من السلة عشان تكمل.'
    else if (product.stock != null && quantity > product.stock) problem = `المتاح ${product.stock.toLocaleString('ar-EG')} بس. قلل الكمية عشان تكمل.`
    return [{ product, quantity, problem }]
  })

  const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0)
  const shippingFee = calculateShipping(subtotal, settings)

  return {
    lines,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
    hasProblems: lines.some((l) => l.problem),
    loading: productsLoading || settingsLoading,
    error,
    refresh: () => Promise.all([refresh(), refreshSettings()]),
  }
}
