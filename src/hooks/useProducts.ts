import { useCallback, useEffect, useState } from 'react'
import type { Product } from '@/types'
import { productService } from '@/services/productService'

// admin: يجيب المسودات كمان (محتاج تسجيل دخول)
export function useProducts({ admin = false } = {}) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      setProducts(await (admin ? productService.getAllForAdmin() : productService.getAll()))
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حصلت مشكلة في تحميل المنتجات.')
    } finally {
      setLoading(false)
    }
  }, [admin])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { products, loading, error, refresh }
}
