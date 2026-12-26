import { useCallback, useEffect, useState } from 'react'
import type { Category } from '@/types'
import { categoryService } from '@/services/categoryService'

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      setCategories(await categoryService.getAll())
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حصلت مشكلة في تحميل الأقسام.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { categories, loading, error, refresh }
}
