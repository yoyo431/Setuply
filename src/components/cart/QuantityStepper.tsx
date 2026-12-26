import { Minus, Plus } from 'lucide-react'
import { MAX_QUANTITY } from '@/context/CartContext'

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  max?: number | null
}

export function QuantityStepper({ value, onChange, max }: QuantityStepperProps) {
  const limit = Math.min(max ?? MAX_QUANTITY, MAX_QUANTITY)
  const button =
    'flex h-9 w-9 items-center justify-center text-text-secondary hover:text-electric transition-colors disabled:opacity-40 disabled:cursor-not-allowed'

  return (
    <div className="inline-flex items-center rounded-full border border-border-subtle bg-bg-elevated">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, Math.min(value - 1, limit)))}
        disabled={value <= 1}
        aria-label="تقليل الكمية"
        className={button}
      >
        <Minus size={14} />
      </button>
      <span aria-live="polite" className="min-w-8 text-center text-sm font-medium text-text-primary">
        {value.toLocaleString('ar-EG')}
      </span>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= limit} aria-label="زيادة الكمية" className={button}>
        <Plus size={14} />
      </button>
    </div>
  )
}
