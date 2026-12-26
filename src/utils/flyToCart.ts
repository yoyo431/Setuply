export const CART_TARGET_ID = 'cart-button'

// صورة المنتج بتطير من مكانها لأيقونة السلة
export function flyToCart(from: HTMLElement, imageUrl: string) {
  const target = document.getElementById(CART_TARGET_ID)
  if (!target || !imageUrl || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const source = from.closest('[data-product]')?.querySelector('img') ?? from
  const start = source.getBoundingClientRect()
  const end = target.getBoundingClientRect()
  const size = Math.min(Math.max(start.width, 60), 180)
  const startX = start.left + start.width / 2 - size / 2
  const startY = start.top + start.height / 2 - size / 2
  const dx = end.left + end.width / 2 - size / 2 - startX
  const dy = end.top + end.height / 2 - size / 2 - startY

  const image = document.createElement('img')
  image.src = imageUrl
  image.alt = ''
  image.referrerPolicy = 'no-referrer'
  Object.assign(image.style, {
    position: 'fixed', left: `${startX}px`, top: `${startY}px`, width: `${size}px`, height: `${size}px`,
    objectFit: 'cover', borderRadius: '16px', zIndex: '70', pointerEvents: 'none', boxShadow: '0 0 40px -8px rgba(37, 99, 235, 0.8)',
  })
  document.body.appendChild(image)

  const flight = image.animate(
    [
      { transform: 'none', opacity: 0.95 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 90}px) scale(0.6) rotate(-10deg)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.12) rotate(12deg)`, opacity: 0.3 },
    ],
    { duration: 750, easing: 'cubic-bezier(0.45, 0, 0.3, 1)' },
  )
  flight.finished.catch(() => {}).finally(() => {
    image.remove()
    target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' })
  })
}
