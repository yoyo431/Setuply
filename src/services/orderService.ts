import type { AdminOrder, Order, OrderStats, OrderStatus } from '@/types'
import { api } from './api'

export interface CheckoutInput {
  customer: { name: string; phone: string; email: string }
  shippingAddress: { governorate: string; city: string; address: string }
  notes: string
  items: { productId: string; quantity: number }[]
  expectedTotal: number
}

export interface OrdersPage {
  orders: AdminOrder[]
  total: number
  page: number
  pages: number
}

export const orderService = {
  create(data: CheckoutInput): Promise<Order> {
    return api<Order>('/orders', { method: 'POST', body: data })
  },
  track(orderNumber: string, phone: string): Promise<Order> {
    return api<Order>('/orders/track', { method: 'POST', body: { orderNumber, phone } })
  },
  list(query: { status?: OrderStatus | ''; q?: string; page?: number }): Promise<OrdersPage> {
    return api<OrdersPage>('/orders', { query, auth: true })
  },
  getById(id: string): Promise<AdminOrder> {
    return api<AdminOrder>(`/orders/${encodeURIComponent(id)}`, { auth: true })
  },
  updateStatus(id: string, status: OrderStatus): Promise<AdminOrder> {
    return api<AdminOrder>(`/orders/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: { status }, auth: true })
  },
  stats(): Promise<OrderStats> {
    return api<OrderStats>('/orders/stats', { auth: true })
  },
}
