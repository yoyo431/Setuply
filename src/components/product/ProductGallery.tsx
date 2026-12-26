import { useState } from 'react'
import { ProductImage } from '@/components/common/ProductImage'

interface ProductGalleryProps {
  images: string[]
  name: string
}

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const [active, setActive] = useState(0)
  const items = images.filter(Boolean)

  const current = items[active] || items[0]

  return (
    <div>
      <div className="aspect-square overflow-hidden rounded-2xl surface mb-3">
        <ProductImage
          src={current}
          alt={name}
          loading="eager"
          className="h-full w-full object-cover"
        />
      </div>
      {items.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {items.map((url, i) => (
            <button
              key={url + i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`صورة ${i + 1}`}
              className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-colors ${
                active === i ? 'border-primary-500' : 'border-border-subtle'
              }`}
            >
              <ProductImage
                src={url}
                alt={`${name} - ${i + 1}`}
                className="h-full w-full object-cover"
                placeholderLabel="—"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
