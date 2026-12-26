import type { Product } from '@/types'
import { api, apiOptional } from './api'

type ProductInput = Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'slug'> & { slug?: string }

// الحقول الاختيارية لو فاضية بتتبعت null عشان السيرفر يمسحها
function toBody(data: Partial<Product>) {
  return {
    ...data,
    ...('oldPrice' in data ? { oldPrice: data.oldPrice ?? null } : {}),
    ...('stock' in data ? { stock: data.stock ?? null } : {}),
    ...('badge' in data ? { badge: data.badge || null } : {}),
  }
}

export const productService = {
  getAll(): Promise<Product[]> {
    return api<Product[]>('/products')
  },
  // للوحة التحكم: كل المنتجات ومعاها المسودات
  getAllForAdmin(): Promise<Product[]> {
    return api<Product[]>('/products/admin/all', { auth: true })
  },
  getForAdmin(id: string): Promise<Product> {
    return api<Product>(`/products/admin/${encodeURIComponent(id)}`, { auth: true })
  },
  getById(id: string): Promise<Product | undefined> {
    return apiOptional<Product>(`/products/${encodeURIComponent(id)}`)
  },
  getBySlug(slug: string): Promise<Product | undefined> {
    return apiOptional<Product>(`/products/${encodeURIComponent(slug)}`)
  },
  getByCategory(categoryId: string): Promise<Product[]> {
    return api<Product[]>('/products', { query: { category: categoryId } })
  },
  getFeatured(): Promise<Product[]> {
    return api<Product[]>('/products', { query: { featured: true } })
  },
  getByRecommendation(key: string): Promise<Product[]> {
    return api<Product[]>('/products', { query: { recommendedFor: key } })
  },
  async search(query: string): Promise<Product[]> {
    if (!query.trim()) return []
    return api<Product[]>('/products', { query: { q: query.trim() } })
  },
  create(data: ProductInput): Promise<Product> {
    return api<Product>('/products', { method: 'POST', body: toBody(data), auth: true })
  },
  update(id: string, patch: Partial<Product>): Promise<Product | undefined> {
    return api<Product>(`/products/${encodeURIComponent(id)}`, { method: 'PUT', body: toBody(patch), auth: true })
  },
  remove(id: string): Promise<void> {
    return api<void>(`/products/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true })
  },
}
