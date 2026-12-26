import { Link } from 'react-router-dom'
import { ArrowLeft, ShoppingCart, Trash2, Truck } from 'lucide-react'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { EmptyState } from '@/components/ui/EmptyState'
import { ProductImage } from '@/components/common/ProductImage'
import { QuantityStepper } from '@/components/cart/QuantityStepper'
import { OrderTotals } from '@/components/cart/OrderTotals'
import { useCart } from '@/context/CartContext'
import { useSettings } from '@/context/SettingsContext'
import { useCartDetails } from '@/hooks/useCartDetails'
import { formatPrice } from '@/utils/format'
import { useSEO } from '@/utils/seo'

export function Cart() {
  const { setQuantity, remove } = useCart()
  const { settings } = useSettings()
  const { lines, subtotal, shippingFee, total, hasProblems, loading, error } = useCartDetails()

  useSEO({ title: 'سلة المشتريات', description: 'راجع منتجاتك وكمّل طلبك من Setuply.', path: '/cart' })

  const remainingForFree = settings.freeShippingThreshold - subtotal

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Breadcrumb items={[{ label: 'سلة المشتريات' }]} />
      <h1 className="text-3xl sm:text-4xl font-bold text-text-primary mt-4 mb-8">سلة المشتريات</h1>

      {error ? (
        <EmptyState title="مقدرناش نحمّل السلة." description={error} />
      ) : loading ? null : lines.length === 0 ? (
        <EmptyState
          title="السلة فاضية."
          description="تصفح الأقسام وضيف المنتجات اللي عجبتك."
          actionLabel="ابدأ التسوق"
          actionTo="/categories"
          icon={<ShoppingCart size={32} />}
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_360px]">
          <ul className="space-y-4">
            {lines.map(({ product, quantity, problem }) => (
              <li key={product.id} className="flex gap-4 rounded-2xl surface p-4">
                <Link to={`/product/${product.id}`} className="shrink-0">
                  <ProductImage src={product.image} alt={product.name} className="h-20 w-20 rounded-xl object-cover sm:h-24 sm:w-24" placeholderLabel="—" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex items-start justify-between gap-3">
                    <Link to={`/product/${product.id}`} className="font-semibold text-text-primary line-clamp-2 hover:text-electric transition-colors">
                      {product.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => remove(product.id)}
                      aria-label={`شيل ${product.name} من السلة`}
                      className="shrink-0 text-text-muted hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <span className="text-sm text-text-muted">{formatPrice(product.price)}</span>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                    <QuantityStepper value={quantity} max={product.stock} onChange={(q) => setQuantity(product.id, q)} />
                    <span className="font-bold text-text-primary">{formatPrice(product.price * quantity)}</span>
                  </div>
                  {problem && <p className="text-xs text-red-400">{problem}</p>}
                </div>
              </li>
            ))}
          </ul>

          <aside className="rounded-2xl surface p-5 lg:sticky lg:top-24">
            <h2 className="mb-4 font-semibold text-text-primary">ملخص الطلب</h2>
            <OrderTotals subtotal={subtotal} shippingFee={shippingFee} total={total} />
            {settings.freeShippingThreshold > 0 && remainingForFree > 0 && (
              <p className="mt-4 flex items-start gap-2 rounded-xl border border-electric/20 bg-electric/5 p-3 text-xs text-text-secondary">
                <Truck size={14} className="mt-0.5 shrink-0 text-electric" />
                ضيف منتجات بـ {formatPrice(remainingForFree)} كمان والشحن يبقى مجاني.
              </p>
            )}
            {hasProblems ? (
              <button type="button" disabled className="mt-5 w-full rounded-xl bg-primary-600 py-3 text-sm font-medium text-white opacity-40 cursor-not-allowed">
                راجع الكميات الأول
              </button>
            ) : (
              <Link
                to="/checkout"
                className="mt-5 flex items-center justify-center gap-2 rounded-xl btn-primary py-3 text-sm font-medium text-white enabled:hover:brightness-110 transition-all"
              >
                كمّل الطلب
                <ArrowLeft size={16} />
              </Link>
            )}
            <Link to="/categories" className="mt-3 block text-center text-sm text-primary-400 hover:text-primary-300">
              كمّل تسوق
            </Link>
          </aside>
        </div>
      )}
    </div>
  )
}
