import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, MapPin, Phone, User } from 'lucide-react'
import type { AdminOrder, OrderStatus } from '@/types'
import { OrderItems } from '@/components/cart/OrderItems'
import { OrderTotals } from '@/components/cart/OrderTotals'
import { orderService } from '@/services/orderService'
import { formatDate, ORDER_STATUS_LABELS } from '@/utils/orderStatus'

export function AdminOrderDetails() {
  const { id } = useParams<{ id: string }>()
  const [order, setOrder] = useState<AdminOrder | null>(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id) return
    orderService
      .getById(id)
      .then(setOrder)
      .catch((err) => setError(err instanceof Error ? err.message : 'مقدرناش نحمّل الطلب.'))
  }, [id])

  const changeStatus = async (status: OrderStatus) => {
    if (!order) return
    if (status === 'cancelled' && !window.confirm('متأكد إنك عايز تلغي الطلب؟ الكميات هترجع للمخزون ومش هتقدر ترجّع الطلب تاني.')) return
    setSaving(true)
    setError('')
    try {
      setOrder(await orderService.updateStatus(order.id, status))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'مقدرناش نغيّر الحالة.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-4xl">
      <Link to="/admin/orders" className="flex items-center gap-1 text-sm text-text-secondary hover:text-electric mb-4">
        <ArrowRight size={14} />
        رجوع للطلبات
      </Link>
      {error && <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">{error}</div>}

      {order && (
        <>
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-text-primary mb-1">طلب <span dir="ltr">{order.orderNumber}</span></h1>
              <p className="text-sm text-text-secondary">{formatDate(order.createdAt)}</p>
            </div>
            <div>
              <label htmlFor="status" className="mb-1.5 block text-sm text-text-secondary">حالة الطلب</label>
              <select
                id="status"
                value={order.status}
                disabled={saving || order.status === 'cancelled'}
                onChange={(e) => changeStatus(e.target.value as OrderStatus)}
                className="w-full rounded-lg border border-border-subtle bg-bg-panel px-3 py-2.5 text-sm text-text-primary outline-none focus:border-primary-500 disabled:opacity-60"
              >
                {Object.entries(ORDER_STATUS_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
            <section className="space-y-4 rounded-2xl border border-border-subtle bg-bg-panel p-5 text-sm">
              <h2 className="text-base font-semibold text-text-primary">بيانات العميل</h2>
              <p className="flex items-start gap-2 text-text-primary">
                <User size={16} className="mt-0.5 shrink-0 text-text-muted" />
                {order.customer.name}
              </p>
              <p className="flex items-start gap-2">
                <Phone size={16} className="mt-0.5 shrink-0 text-text-muted" />
                <a href={`tel:${order.customer.phone}`} className="text-primary-400 hover:text-primary-300">{order.customer.phone}</a>
              </p>
              {order.customer.email && (
                <p><a href={`mailto:${order.customer.email}`} className="text-primary-400 hover:text-primary-300">{order.customer.email}</a></p>
              )}
              <p className="flex items-start gap-2 text-text-secondary">
                <MapPin size={16} className="mt-0.5 shrink-0 text-text-muted" />
                {order.shippingAddress.governorate}، {order.shippingAddress.city}، {order.shippingAddress.address}
              </p>
              {order.notes && (
                <div className="rounded-xl border border-border-subtle bg-bg-elevated p-3">
                  <p className="mb-1 text-xs text-text-muted">ملاحظات العميل</p>
                  <p className="text-text-primary">{order.notes}</p>
                </div>
              )}
            </section>

            <section className="space-y-5 rounded-2xl border border-border-subtle bg-bg-panel p-5">
              <h2 className="font-semibold text-text-primary">المنتجات</h2>
              <OrderItems items={order.items} />
              <div className="border-t border-border-subtle pt-5">
                <OrderTotals subtotal={order.subtotal} shippingFee={order.shippingFee} total={order.total} />
              </div>
              <p className="text-xs text-text-muted">الدفع عند الاستلام</p>
            </section>
          </div>
        </>
      )}
    </div>
  )
}
