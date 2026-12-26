import { Link, Navigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'
import type { Order } from '@/types'
import { OrderItems } from '@/components/cart/OrderItems'
import { OrderTotals } from '@/components/cart/OrderTotals'
import { useSettings } from '@/context/SettingsContext'
import { useSEO } from '@/utils/seo'

export function OrderSuccess() {
  const order = (useLocation().state as { order?: Order } | null)?.order
  const { settings } = useSettings()

  useSEO({ title: 'تم استلام طلبك', description: 'تم تأكيد طلبك من Setuply.', path: '/order-success' })

  if (!order) return <Navigate to="/track-order" replace />

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-electric/10 text-electric">
            <CheckCircle2 size={32} />
          </div>
          <h1 className="mb-3 text-3xl font-bold text-text-primary">طلبك وصلنا، شكرًا ليك!</h1>
          <p className="text-text-secondary">هنكلمك على الموبايل عشان نأكد التوصيل.</p>
          <p className="mt-6 text-sm text-text-muted">رقم الطلب</p>
          <p dir="ltr" className="text-2xl font-bold tracking-wider text-electric">{order.orderNumber}</p>
          <p className="mt-2 text-xs text-text-muted">احتفظ بالرقم ده عشان تتابع طلبك.</p>
        </div>

        <div className="space-y-5 rounded-2xl surface p-5">
          <OrderItems items={order.items} />
          <div className="border-t border-border-subtle pt-5">
            <OrderTotals subtotal={order.subtotal} shippingFee={order.shippingFee} total={order.total} />
          </div>
          <p className="text-xs text-text-muted">
            الدفع عند الاستلام{settings.deliveryTime && ` · مدة التوصيل: ${settings.deliveryTime}`}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link to="/categories" className="rounded-full btn-primary px-7 py-3 text-sm font-medium text-white hover:brightness-110 transition-all">
            كمّل تسوق
          </Link>
          <Link to="/track-order" className="rounded-full border border-border-subtle bg-bg-panel px-7 py-3 text-sm font-medium text-text-primary hover:border-primary-500 transition-colors">
            تتبع طلبك
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
