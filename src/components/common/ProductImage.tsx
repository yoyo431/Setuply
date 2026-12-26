import { useState } from 'react'
import { ImageOff } from 'lucide-react'

interface ProductImageProps {
  src?: string
  alt: string
  className?: string
  loading?: 'lazy' | 'eager'
  placeholderLabel?: string
}

// صورة المنتج، وبتعرض مكانها شكل بديل لو الرابط فاضي أو معطل
export function ProductImage({
  src,
  alt,
  className = 'h-full w-full object-cover',
  loading = 'lazy',
  placeholderLabel = 'الصورة غير متاحة مؤقتًا',
}: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const unusable = !src || failedSrc === src

  if (unusable) {
    return (
      <div
        role="img"
        aria-label={alt || placeholderLabel}
        className={`flex flex-col items-center justify-center gap-1.5 bg-bg-elevated text-text-muted select-none p-2 text-center ${className}`}
      >
        <ImageOff size={22} className="opacity-70" />
        <span className="text-[10px] leading-tight opacity-80">{placeholderLabel}</span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={className}
    />
  )
}
