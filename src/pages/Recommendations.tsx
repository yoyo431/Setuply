import { useState } from 'react'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { ProductGrid } from '@/components/product/ProductGrid'
import { useProducts } from '@/hooks/useProducts'
import { useCategories } from '@/hooks/useCategories'
import { recommendationCollections } from '@/data/recommendations'
import { productsLabel } from '@/utils/plural'
import { useSEO } from '@/utils/seo'

const PREVIEW_COUNT = 8

export function Recommendations() {
  const { products } = useProducts()
  const { categories } = useCategories()
  const [openCollections, setOpenCollections] = useState<string[]>([])
  const itemsOf = (key: (typeof recommendationCollections)[number]['key']) => products.filter((p) => p.recommendedFor.includes(key))

  useSEO({
    title: 'اختياراتنا',
    description: 'مجموعات منتجات منسقة حسب الاستخدام: جيمنج، طلاب، شغل، اقتصادي وPremium.',
    path: '/recommendations',
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Breadcrumb items={[{ label: 'اختياراتنا' }]} />
      <h1 className="text-3xl sm:text-4xl font-bold text-text-primary mt-4 mb-3">منتجات تستاهل تشوفها</h1>
      <p className="text-text-secondary mb-6 max-w-2xl">مجموعات منسقة حسب استخدامك: جيمنج، دراسة، شغل، ميزانية، أو Premium.</p>

      <nav aria-label="المجموعات" className="mb-12 flex flex-wrap gap-2">
        {recommendationCollections
          .filter((collection) => itemsOf(collection.key).length > 0)
          .map((collection) => (
            <a
              key={collection.id}
              href={`#${collection.id}`}
              className="rounded-full border border-border-subtle bg-bg-panel px-4 py-2 text-sm text-text-secondary transition-colors hover:border-primary-500 hover:text-text-primary"
            >
              {collection.title}
            </a>
          ))}
      </nav>

      <div className="space-y-16">
        {recommendationCollections.map((collection) => {
          const expanded = openCollections.includes(collection.id)
          const items = itemsOf(collection.key)
          if (items.length === 0) return null
          return (
            <section key={collection.id} id={collection.id} className="scroll-mt-24">
              <h2 className="text-2xl font-bold text-text-primary mb-1">{collection.title}</h2>
              <p className="text-text-secondary mb-6">{collection.description}</p>
              <ProductGrid products={expanded ? items : items.slice(0, PREVIEW_COUNT)} categories={categories} />
              {!expanded && items.length > PREVIEW_COUNT && (
                <button
                  type="button"
                  onClick={() => setOpenCollections((ids) => [...ids, collection.id])}
                  className="mx-auto mt-8 block rounded-full border border-border-subtle px-6 py-2.5 text-sm text-text-primary transition-colors hover:border-primary-500"
                >
                  اعرض الكل ({productsLabel(items.length)})
                </button>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
