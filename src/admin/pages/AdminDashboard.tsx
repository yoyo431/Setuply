import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, ShoppingBag, Bell, Wallet, Clock, AlertTriangle } from 'lucide-react'
import { useProducts } from '@/hooks/useProducts'
import type { OrderStats } from '@/types'
import { orderService } from '@/services/orderService'
import { formatPrice } from '@/utils/format'
import { ProductImage } from '@/components/common/ProductImage'

export function AdminDashboard() {
  const { products } = useProducts({ admin: true })
  const [orderStats, setOrderStats] = useState<OrderStats | null>(null)

  useEffect(() => {
    orderService.stats().then(setOrderStats).catch(console.error)
  }, [])

  const lowStock = products.filter((p) => p.stock != null && p.stock <= 5)
  const recent = [...products].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5)

  const stats = [
    { label: 'طلبات جديدة مستنية تأكيد', value: orderStats?.newOrders ?? '—', icon: Bell, to: '/admin/orders' },
    { label: 'إجمالي الطلبات', value: orderStats?.totalOrders ?? '—', icon: ShoppingBag, to: '/admin/orders' },
    { label: 'مبيعات اتسلمت (جنيه)', value: orderStats?.deliveredRevenue.toLocaleString('en-US') ?? '—', icon: Wallet, to: '/admin/orders' },
    { label: 'إجمالي المنتجات', value: products.length, icon: Package, to: '/admin/products' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-text-primary mb-1">نظرة عامة</h1>
      <p className="text-text-secondary mb-8">ملخص سريع عن المتجر.</p>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4 mb-10">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            to={stat.to}
            className="rounded-2xl border border-border-subtle bg-bg-panel p-5 hover:border-primary-600/50 transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600/10 text-primary-400">
                <stat.icon size={18} />
              </span>
              <span className="text-3xl font-bold text-text-primary">{stat.value}</span>
            </div>
            <p className="text-sm text-text-secondary">{stat.label}</p>
          </Link>
        ))}
      </div>

      {lowStock.length > 0 && (
        <div className="mb-8 flex items-start gap-2 rounded-xl border border-electric/20 bg-electric/5 p-4 text-sm text-text-secondary">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-electric" />
          <div>
            <p className="mb-1 font-medium text-text-primary">منتجات قربت تخلص</p>
            <ul className="space-y-1 text-xs">
              {lowStock.slice(0, 8).map((p) => (
                <li key={p.id}>
                  <Link to={`/admin/products/${p.id}/edit`} className="hover:text-electric">
                    {p.name}: {p.stock === 0 ? 'خلص' : `باقي ${p.stock}`}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-border-subtle bg-bg-panel p-5">
        <h2 className="flex items-center gap-2 font-semibold text-text-primary mb-4">
          <Clock size={16} />
          أحدث المنتجات المضافة
        </h2>
        <div className="space-y-3">
          {recent.map((product) => {
            return (
              <Link
                key={product.id}
                to={`/admin/products/${product.id}/edit`}
                className="flex items-center gap-3 rounded-xl p-2 hover:bg-white/5 transition-colors"
              >
                <ProductImage
                  src={product.image}
                  alt={product.name}
                  className="h-10 w-10 rounded-lg object-cover shrink-0"
                  placeholderLabel="—"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-text-primary truncate">{product.name}</p>
                  <p className="text-xs text-text-muted">{formatPrice(product.price, product.currency)}</p>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
