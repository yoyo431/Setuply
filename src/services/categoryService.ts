import type { Category } from '@/types'
import { api, apiOptional } from './api'

type CategoryInput = Omit<Category, 'id' | 'createdAt' | 'updatedAt' | 'slug'> & { slug?: string }

export const categoryService = {
  getAll(): Promise<Category[]> {
    return api<Category[]>('/categories')
  },
  getActive(): Promise<Category[]> {
    return api<Category[]>('/categories', { query: { active: true } })
  },
  getById(id: string): Promise<Category | undefined> {
    return apiOptional<Category>(`/categories/${encodeURIComponent(id)}`)
  },
  getBySlug(slug: string): Promise<Category | undefined> {
    return apiOptional<Category>(`/categories/${encodeURIComponent(slug)}`)
  },
  async getProductCount(categoryId: string): Promise<number> {
    const products = await api<unknown[]>('/products', { query: { category: categoryId } })
    return products.length
  },
  create(data: CategoryInput): Promise<Category> {
    return api<Category>('/categories', { method: 'POST', body: data, auth: true })
  },
  update(id: string, patch: Partial<Category>): Promise<Category | undefined> {
    return api<Category>(`/categories/${encodeURIComponent(id)}`, { method: 'PUT', body: patch, auth: true })
  },
  remove(id: string): Promise<void> {
    return api<void>(`/categories/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true })
  },
}
