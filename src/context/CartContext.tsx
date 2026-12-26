import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export interface CartItem {
  productId: string
  quantity: number
}

interface CartContextValue {
  items: CartItem[]
  count: number
  add: (productId: string, quantity?: number) => void
  setQuantity: (productId: string, quantity: number) => void
  remove: (productId: string) => void
  clear: () => void
  quantityOf: (productId: string) => number
}

const CART_KEY = 'setuply_cart'
export const MAX_QUANTITY = 99

const CartContext = createContext<CartContextValue>({
  items: [],
  count: 0,
  add: () => {},
  setQuantity: () => {},
  remove: () => {},
  clear: () => {},
  quantityOf: () => 0,
})

function readCart(raw: string | null): CartItem[] {
  try {
    const parsed: unknown = JSON.parse(raw || '[]')
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (i): i is CartItem => typeof i?.productId === 'string' && Number.isInteger(i?.quantity) && i.quantity > 0,
    )
  } catch {
    return []
  }
}

function loadCart(): CartItem[] {
  try {
    return readCart(localStorage.getItem(CART_KEY))
  } catch {
    return []
  }
}

// السلة بتحفظ رقم المنتج والكمية بس. السعر والاسم بييجوا دايمًا من السيرفر عشان ميبقوش قدام
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart)

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items))
    } catch {
      /* التخزين مقفول: السلة تفضل شغالة لحد ما الصفحة تتقفل */
    }
  }, [items])

  // لو الموقع مفتوح في أكتر من تاب، السلة تفضل واحدة
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_KEY) setItems(readCart(e.newValue))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const setQuantity = (productId: string, quantity: number) => {
    const next = Math.min(Math.max(1, Math.floor(quantity)), MAX_QUANTITY)
    setItems((prev) =>
      prev.some((i) => i.productId === productId)
        ? prev.map((i) => (i.productId === productId ? { ...i, quantity: next } : i))
        : [...prev, { productId, quantity: next }],
    )
  }

  const quantityOf = (productId: string) => items.find((i) => i.productId === productId)?.quantity ?? 0

  return (
    <CartContext.Provider
      value={{
        items,
        count: items.reduce((sum, i) => sum + i.quantity, 0),
        add: (productId, quantity = 1) => setQuantity(productId, quantityOf(productId) + quantity),
        setQuantity,
        remove: (productId) => setItems((prev) => prev.filter((i) => i.productId !== productId)),
        clear: () => setItems([]),
        quantityOf,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
