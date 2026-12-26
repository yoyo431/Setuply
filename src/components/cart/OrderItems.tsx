import type { OrderItem } from '@/types'
import { ProductImage } from '@/components/common/ProductImage'
import { formatPrice } from '@/utils/format'

export function OrderItems({ items }: { items: OrderItem[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.productId} className="flex items-center gap-3">
          <ProductImage src={item.image} alt={item.name} className="h-12 w-12 shrink-0 rounded-lg object-cover" placeholderLabel="—" />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-text-primary line-clamp-2">{item.name}</p>
            <p className="text-xs text-text-muted">الكمية: {item.quantity.toLocaleString('ar-EG')}</p>
          </div>
          <span className="shrink-0 text-sm text-text-secondary">{formatPrice(item.price * item.quantity)}</span>
        </li>
      ))}
    </ul>
  )
}
