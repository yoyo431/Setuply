import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Banknote, RotateCcw, Truck } from 'lucide-react'
import type { Category, Product } from '@/types'
import { productService } from '@/services/productService'
import { categoryService } from '@/services/categoryService'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { Badge } from '@/components/ui/Badge'
import { ProductGallery } from '@/components/product/ProductGallery'
import { SpecsTable } from '@/components/product/SpecsTable'
import { ProsCons } from '@/components/product/ProsCons'
import { ProductGrid } from '@/components/product/ProductGrid'
import { EmptyState } from '@/components/ui/EmptyState'
import { AddToCartButton } from '@/components/cart/AddToCartButton'
import { QuantityStepper } from '@/components/cart/QuantityStepper'
import { useCart } from '@/context/CartContext'
import { useSettings } from '@/context/SettingsContext'
import { formatPrice, calculateDiscountPercent } from '@/utils/format'
import { RECOMMENDATION_LABELS } from '@/utils/labels'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { useSEO } from '@/utils/seo'

export function ProductDetails() {
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<Product | null | undefined>(undefined)
  const [category, setCategory] = useState<Category | null>(null)
  const [related, setRelated] = useState<Product[]>([])
  const [quantity, setQuantity] = useState(1)
  const { settings } = useSettings()
  const { setQuantity: setCartQuantity } = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    if (!id) return
    setQuantity(1)
    productService.getById(id).then(async (p) => {
      setProduct(p ?? null)
      if (p) {
        const cat = await categoryService.getById(p.categoryId)
        setCategory(cat ?? null)
        const sameCategory = await productService.getByCategory(p.categoryId)
        setRelated(sameCategory.filter((x) => x.id !== p.id).slice(0, 4))
      }
    })
  }, [id])

  useSEO({
    title: product ? product.name : 'المنتج',
    description: product ? product.shortDescription : 'تفاصيل المنتج على Setuply.',
    path: `/product/${id}`,
  })

  if (product === undefined) return null

  if (product === null) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <EmptyState title="المنتج غير موجود." description="ممكن يكون تم حذفه أو الرابط غير صحيح." actionLabel="كل المنتجات" actionTo="/categories" />
      </div>
    )
  }

  const soldOut = product.stock === 0
  const discount = calculateDiscountPercent(product.price, product.oldPrice)

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Breadcrumb
        items={[
          ...(category ? [{ label: category.name, to: `/category/${category.slug}` }] : []),
          { label: product.name },
        ]}
      />

      <div data-product className="grid grid-cols-1 gap-10 lg:grid-cols-2 mt-6">
        <ProductGallery
          images={product.gallery.length > 0 ? product.gallery : product.image ? [product.image] : []}
          name={product.name}
        />

        <div>
          <div className="flex items-center gap-2 mb-3">
            {product.badge && <Badge variant="primary">{product.badge}</Badge>}
            {discount && <Badge variant="electric">خصم {discount}%</Badge>}
          </div>
          <h1 className="text-2xl sm:text-3xl xl:text-4xl font-bold leading-snug text-balance text-text-primary mb-3">{product.name}</h1>
          <p className="text-text-secondary mb-6">{product.shortDescription}</p>

          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-3xl font-bold text-text-primary">{formatPrice(product.price, product.currency)}</span>
            {product.oldPrice && (
              <span className="text-lg text-text-muted line-through">{formatPrice(product.oldPrice, product.currency)}</span>
            )}
          </div>

          {!soldOut && (
            <div className="flex items-center gap-4 mb-4">
              <span className="text-sm text-text-secondary">الكمية</span>
              <QuantityStepper value={quantity} max={product.stock} onChange={setQuantity} />
              {product.stock != null && product.stock <= 5 && (
                <span className="text-xs text-electric">باقي {product.stock.toLocaleString('ar-EG')} بس</span>
              )}
            </div>
          )}

          <AddToCartButton
            product={product}
            quantity={quantity}
            className="flex w-full items-center justify-center gap-2 btn-primary rounded-xl py-3.5 text-base font-medium text-white transition-all enabled:hover:brightness-110 mb-3"
          />
          {!soldOut && (
            <button
              type="button"
              onClick={() => {
                setCartQuantity(product.id, quantity)
                navigate('/checkout')
              }}
              className="flex w-full items-center justify-center rounded-xl border border-border-subtle bg-bg-panel py-3.5 text-base font-medium text-text-primary hover:border-primary-500 transition-all"
            >
              اشتري دلوقتي
            </button>
          )}

          <ul className="surface mt-6 divide-y divide-border-subtle rounded-2xl px-5 text-sm">
            <li className="flex items-center gap-3 py-3.5">
              <Banknote size={18} className="shrink-0 text-electric" />
              <span className="text-text-primary">الدفع كاش عند الاستلام</span>
            </li>
            <li className="flex items-center gap-3 py-3.5">
              <Truck size={18} className="shrink-0 text-electric" />
              <span className="text-text-primary">
                {settings.shippingFee === 0 ? 'الشحن مجاني' : `الشحن ${formatPrice(settings.shippingFee)}`}
                {settings.deliveryTime && <span className="text-text-secondary">، ويوصلك خلال {settings.deliveryTime}</span>}
              </span>
            </li>
            <li className="flex items-center gap-3 py-3.5">
              <RotateCcw size={18} className="shrink-0 text-electric" />
              <Link to="/shipping-returns" className="text-text-primary underline decoration-border-subtle underline-offset-4 transition-colors hover:text-electric">
                سياسة الشحن والاسترجاع
              </Link>
            </li>
          </ul>

          {product.recommendedFor.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm text-text-secondary mb-2">مناسب لمين؟</h3>
              <div className="flex flex-wrap gap-2">
                {product.recommendedFor.map((r) => (
                  <Badge key={r} variant="muted">
                    {RECOMMENDATION_LABELS[r]}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-14 grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-10">
          <section>
            <h2 className="mb-4 text-2xl font-bold text-text-primary">نبذة عن المنتج</h2>
            <p className="max-w-prose leading-loose text-text-secondary">{product.description}</p>
          </section>
          {(product.pros.length > 0 || product.cons.length > 0) && (
            <section>
              <h2 className="mb-4 text-2xl font-bold text-text-primary">المميزات والعيوب</h2>
              <ProsCons pros={product.pros} cons={product.cons} />
            </section>
          )}
        </div>

        {product.specifications.length > 0 && (
          <section>
            <h2 className="mb-4 text-2xl font-bold text-text-primary">المواصفات</h2>
            <SpecsTable specs={product.specifications} />
          </section>
        )}
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <SectionHeader title="اختيارات مشابهة" linkTo={category ? `/category/${category.slug}` : undefined} linkLabel="كل القسم" />
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  )
}
