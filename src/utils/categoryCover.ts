import type { Category, Product } from '@/types'

// صورة الغلاف المفضلة لكل قسم: id المنتج اللي صورته داكنة وماشية مع ألوان الموقع
// لو المنتج اتمسح أو القسم مش هنا، بناخد صورة أول منتج مميز في القسم
const PREFERRED_COVERS: Record<string, string> = {
  keyboards: 'p-kb-tkl',
  mice: 'p-fantech-rgb',
  headsets: 'p-headset-gaming',
  mousepads: 'p-mousepad-dark',
  microphones: 'p-blue-yeti',
  webcams: 'p-redragon-gw800',
  'laptop-stands': 'p-stand-metal',
  cooling: 'p-deepcool-aio',
  chargers: 'p-baseus-70w',
  cables: 'p-cable-lan',
  'usb-hubs': 'p-hub-cardreader',
  monitors: 'p-lg-ultrawide',
  'gaming-accessories': 'p-gaming-chair',
  'pc-components': 'p-ryzen-3700x',
  storage: 'p-sandisk-extreme-ssd',
}

export function getCategoryCover(category: Category, products: Product[]): string | undefined {
  const own = products.filter((p) => p.categoryId === category.id && p.image)
  const preferred = own.find((p) => p.id === PREFERRED_COVERS[category.slug])
  return (preferred ?? own.find((p) => p.featured) ?? own[0])?.image
}
