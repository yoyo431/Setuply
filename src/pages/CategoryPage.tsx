import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Search as SearchIcon } from 'lucide-react'
import type { Category, Product } from '@/types'
import { categoryService } from '@/services/categoryService'
import { productService } from '@/services/productService'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { ProductGrid } from '@/components/product/ProductGrid'
import { FilterPanel } from '@/components/common/FilterPanel'
import { SortDropdown } from '@/components/common/SortDropdown'
import { EmptyState } from '@/components/ui/EmptyState'
import { useProductFilters } from '@/hooks/useProductFilters'
import { ProductImage } from '@/components/common/ProductImage'
import { getCategoryCover } from '@/utils/categoryCover'
import { productsLabel, resultsLabel } from '@/utils/plural'
import { useSEO } from '@/utils/seo'

export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>()
  const [category, setCategory] = useState<Category | null | undefined>(undefined)
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!slug) return
    categoryService.getBySlug(slug).then(async (cat) => {
      setCategory(cat ?? null)
      if (cat) {
        const products = await productService.getByCategory(cat.id)
        setAllProducts(products)
      }
    })
  }, [slug])

  const withSearch = query.trim()
    ? allProducts.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()))
    : allProducts

  const { filtered, filters, setFilters, sort, setSort, allTags, resetFilters } = useProductFilters(withSearch)

  useSEO({
    title: category ? category.name : 'القسم',
    description: category ? category.description : 'تصفح المنتجات المتاحة في هذا القسم على Setuply.',
    path: `/category/${slug}`,
  })

  if (category === undefined) return null

  const cover = category ? getCategoryCover(category, allProducts) : undefined

  if (category === null) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <EmptyState title="القسم غير موجود." description="جرب الرجوع لصفحة الأقسام واختيار قسم آخر." actionLabel="كل الأقسام" actionTo="/categories" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="surface relative mb-6 overflow-hidden rounded-3xl p-6 sm:mb-8 sm:p-10">
        {cover && (
          <div className="fade-to-right absolute inset-y-0 left-0 w-1/2 opacity-60 sm:w-3/5 sm:opacity-100">
            <ProductImage src={cover} alt="" loading="eager" className="photo-tone h-full w-full object-cover" />
          </div>
        )}
        <div className="relative">
          <Breadcrumb items={[{ label: 'الأقسام', to: '/categories' }, { label: category.name }]} />
          <h1 className="mt-6 mb-3 text-3xl font-bold text-text-primary sm:text-5xl">{category.name}</h1>
          <p className="max-w-[16rem] leading-relaxed text-text-secondary sm:max-w-md">{category.description}</p>
          <p className="mt-4 text-sm text-electric">{productsLabel(allProducts.length)}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[280px_1fr]">
        <div className="space-y-4">
          <div className="relative">
            <SearchIcon size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`دور داخل ${category.name}...`}
              className="w-full rounded-lg border border-border-subtle bg-bg-panel py-2.5 pr-9 pl-4 text-sm text-text-primary placeholder:text-text-muted outline-none focus:border-primary-500"
            />
          </div>
          <FilterPanel filters={filters} setFilters={setFilters} allTags={allTags} onReset={resetFilters} />
        </div>

        <div>
          <div className="flex items-center justify-between mb-5">
            <span className="text-sm text-text-secondary">{resultsLabel(filtered.length)}</span>
            <SortDropdown value={sort} onChange={setSort} />
          </div>
          <ProductGrid products={filtered} emptyDescription="جرب تغيير الفلاتر أو البحث بكلمة مختلفة." />
        </div>
      </div>
    </div>
  )
}
