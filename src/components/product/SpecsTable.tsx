import type { ProductSpecification } from '@/types'

export function SpecsTable({ specs }: { specs: ProductSpecification[] }) {
  if (specs.length === 0) return null
  return (
    <div className="rounded-2xl surface overflow-hidden">
      <table className="w-full text-sm">
        <tbody>
          {specs.map((spec, i) => (
            <tr key={spec.label} className={i !== 0 ? 'border-t border-border-subtle' : ''}>
              <td className="w-1/3 px-5 py-3.5 text-text-secondary">{spec.label}</td>
              <td className="px-5 py-3.5 font-medium text-text-primary">{spec.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
