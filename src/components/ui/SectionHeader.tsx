import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

interface SectionHeaderProps {
  title: string
  description?: string
  linkTo?: string
  linkLabel?: string
}

export function SectionHeader({ title, description, linkTo, linkLabel }: SectionHeaderProps) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
      <div>
        <h2 className="text-2xl font-bold text-text-primary sm:text-3xl">{title}</h2>
        {description && <p className="mt-2 text-sm text-text-secondary sm:text-base">{description}</p>}
      </div>
      {linkTo && (
        <Link
          to={linkTo}
          className="group flex shrink-0 items-center gap-1.5 rounded-full border border-border-subtle px-4 py-2 text-sm text-text-secondary transition-colors hover:border-primary-500 hover:text-text-primary"
        >
          {linkLabel}
          <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-0.5" />
        </Link>
      )}
    </div>
  )
}
