import { formatPrice } from '@/utils/format'

interface OrderTotalsProps {
  subtotal: number
  shippingFee: number
  total: number
}

export function OrderTotals({ subtotal, shippingFee, total }: OrderTotalsProps) {
  return (
    <dl className="space-y-3 text-sm">
      <div className="flex justify-between">
        <dt className="text-text-secondary">المنتجات</dt>
        <dd className="text-text-primary">{formatPrice(subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-text-secondary">الشحن</dt>
        <dd className={shippingFee === 0 ? 'text-electric' : 'text-text-primary'}>
          {shippingFee === 0 ? 'مجاني' : formatPrice(shippingFee)}
        </dd>
      </div>
      <div className="flex items-baseline justify-between border-t border-border-subtle pt-3">
        <dt className="font-semibold text-text-primary">الإجمالي</dt>
        <dd className="text-xl font-bold text-text-primary">{formatPrice(total)}</dd>
      </div>
    </dl>
  )
}
