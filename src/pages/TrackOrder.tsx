import { useState } from 'react'
import { AlertCircle } from 'lucide-react'
import type { Order } from '@/types'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { OrderItems } from '@/components/cart/OrderItems'
import { OrderTotals } from '@/components/cart/OrderTotals'
import { orderService } from '@/services/orderService'
import { formatDate, ORDER_STATUS_LABELS, ORDER_STATUS_STYLES } from '@/utils/orderStatus'
import { useSEO } from '@/utils/seo'

const inputClass =
  'w-full rounded-lg border border-border-subtle bg-bg-panel px-4 py-2.5 text-right text-text-primary outline-none focus:border-primary-500'

export function TrackOrder() {
  const [orderNumber, setOrderNumber] = useState('')
  const [phone, setPhone] = useState('')
  const [order, setOrder] = useState<Order | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useSEO({ title: 'تتبع طلبك', description: 'اعرف حالة طلبك من Setuply برقم الطلب ورقم الموبايل.', path: '/track-order' })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setOrder(null)
    setLoading(true)
    try {
      setOrder(await orderService.track(orderNumber, phone))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حصلت مشكلة، حاول تاني.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Breadcrumb items={[{ label: 'تتبع طلبك' }]} />
      <h1 className="text-3xl sm:text-4xl font-bold text-text-primary mt-4 mb-3">تتبع طلبك</h1>
      <p className="text-text-secondary mb-8">اكتب رقم الطلب ورقم الموبايل اللي طلبت بيه.</p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="orderNumber" className="mb-2 block text-sm text-text-secondary">رقم الطلب</label>
            <input id="orderNumber" required dir="ltr" placeholder="ST-XXXXXXX" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="phone" className="mb-2 block text-sm text-text-secondary">رقم الموبايل</label>
            <input id="phone" required type="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
          </div>
        </div>
        <button type="submit" disabled={loading} className="rounded-full btn-primary px-7 py-3 text-sm font-medium text-white hover:brightness-110 transition-all disabled:opacity-60">
          {loading ? 'جاري البحث...' : 'اعرف حالة الطلب'}
        </button>
      </form>

      {error && (
        <div role="alert" className="mt-6 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          <AlertCircle size={16} className="shrink-0" />
          {error}
        </div>
      )}

      {order && (
        <section className="mt-8 space-y-5 rounded-2xl surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p dir="ltr" className="text-right font-bold text-text-primary">{order.orderNumber}</p>
              <p className="text-xs text-text-muted">{formatDate(order.createdAt)}</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-medium ${ORDER_STATUS_STYLES[order.status]}`}>
              {ORDER_STATUS_LABELS[order.status]}
            </span>
          </div>
          <div className="border-t border-border-subtle pt-5">
            <OrderItems items={order.items} />
          </div>
          <div className="border-t border-border-subtle pt-5">
            <OrderTotals subtotal={order.subtotal} shippingFee={order.shippingFee} total={order.total} />
          </div>
        </section>
      )}
    </div>
  )
}
