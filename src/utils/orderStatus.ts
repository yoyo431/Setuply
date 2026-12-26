import type { OrderStatus } from '@/types'

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'طلب جديد',
  confirmed: 'اتأكد وبيتجهز',
  shipped: 'خرج للشحن',
  delivered: 'اتسلم',
  cancelled: 'ملغي',
}

export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  new: 'bg-electric/15 text-electric',
  confirmed: 'bg-primary-600/20 text-primary-300',
  shipped: 'bg-primary-600 text-white',
  delivered: 'bg-electric-soft/15 text-electric-soft',
  cancelled: 'bg-red-500/10 text-red-400',
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' })
}
