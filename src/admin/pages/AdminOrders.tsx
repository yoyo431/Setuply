import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import type { OrderStatus } from '@/types'
import { orderService, type OrdersPage } from '@/services/orderService'
import { formatPrice } from '@/utils/format'
import { formatDate, ORDER_STATUS_LABELS, ORDER_STATUS_STYLES } from '@/utils/orderStatus'

export function AdminOrders() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<OrderStatus | ''>('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<OrdersPage | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let current = true
    // نستنى العميل يخلص كتابة قبل ما نبعت البحث
    const timer = setTimeout(() => {
      orderService
        .list({ status, q: query.trim(), page })
        .then((result) => {
          if (!current) return
          setData(result)
          setError('')
        })
        .catch((err) => current && setError(err instanceof Error ? err.message : 'مقدرناش نحمّل الطلبات.'))
    }, query ? 300 : 0)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [query, status, page])

  return (
    <div>
      <h1 className="text-2xl font-bold text-text-primary mb-1">الطلبات</h1>
      <p className="text-text-secondary text-sm mb-6">{data ? `${data.total} طلب` : ' '}</p>

      <div className="flex flex-col gap-3 sm:flex-row mb-5">
        <div className="relative flex-1">
          <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            placeholder="دور برقم الطلب أو الاسم أو الموبايل..."
            aria-label="بحث في الطلبات"
            className="w-full rounded-lg border border-border-subtle bg-bg-panel py-2.5 pr-9 pl-4 text-sm text-text-primary outline-none focus:border-primary-500"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as OrderStatus | '')
            setPage(1)
          }}
          aria-label="حالة الطلب"
          className="rounded-lg border border-border-subtle bg-bg-panel px-3 py-2.5 text-sm text-text-primary outline-none focus:border-primary-500"
        >
          <option value="">كل الحالات</option>
          {Object.entries(ORDER_STATUS_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      {error && <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">{error}</div>}

      <div className="overflow-x-auto rounded-2xl border border-border-subtle bg-bg-panel">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border-subtle text-text-muted">
              <th className="p-3 text-right">رقم الطلب</th>
              <th className="p-3 text-right">العميل</th>
              <th className="p-3 text-right">المحافظة</th>
              <th className="p-3 text-right">الإجمالي</th>
              <th className="p-3 text-right">الحالة</th>
              <th className="p-3 text-right">التاريخ</th>
            </tr>
          </thead>
          <tbody>
            {data?.orders.map((order) => (
              <tr key={order.id} className="border-b border-border-subtle last:border-0 hover:bg-white/5">
                <td className="p-3">
                  <Link to={`/admin/orders/${order.id}`} dir="ltr" className="font-medium text-primary-400 hover:text-primary-300">
                    {order.orderNumber}
                  </Link>
                </td>
                <td className="p-3">
                  <span className="block text-text-primary">{order.customer.name}</span>
                  <span className="text-xs text-text-muted">{order.customer.phone}</span>
                </td>
                <td className="p-3 text-text-secondary">{order.shippingAddress.governorate}</td>
                <td className="p-3 whitespace-nowrap text-text-secondary">{formatPrice(order.total)}</td>
                <td className="p-3">
                  <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${ORDER_STATUS_STYLES[order.status]}`}>
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                </td>
                <td className="p-3 whitespace-nowrap text-xs text-text-muted">{formatDate(order.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {data?.orders.length === 0 && (
          <p className="p-8 text-center text-text-muted">{query || status ? 'مفيش طلبات مطابقة.' : 'لسه مفيش طلبات.'}</p>
        )}
      </div>

      {data && data.pages > 1 && (
        <div className="mt-5 flex items-center justify-center gap-4 text-sm text-text-secondary">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-full border border-border-subtle px-4 py-1.5 hover:border-primary-500 disabled:opacity-40">
            السابق
          </button>
          <span>{data.page} من {data.pages}</span>
          <button type="button" disabled={page >= data.pages} onClick={() => setPage(page + 1)} className="rounded-full border border-border-subtle px-4 py-1.5 hover:border-primary-500 disabled:opacity-40">
            التالي
          </button>
        </div>
      )}
    </div>
  )
}
