import { Link } from 'react-router-dom'
import { Cpu, Globe, Camera, PlayCircle } from 'lucide-react'
import { useSettings } from '@/context/SettingsContext'

const FOOTER_LINKS = [
  {
    title: 'المتجر',
    links: [
      { to: '/about', label: 'من نحن' },
      { to: '/categories', label: 'الأقسام' },
      { to: '/featured', label: 'المنتجات المميزة' },
      { to: '/track-order', label: 'تتبع طلبك' },
      { to: '/contact', label: 'اتصل بنا' },
    ],
  },
  {
    title: 'السياسات',
    links: [
      { to: '/privacy-policy', label: 'سياسة الخصوصية' },
      { to: '/terms', label: 'الشروط والأحكام' },
      { to: '/shipping-returns', label: 'الشحن والاسترجاع' },
    ],
  },
]

export function Footer() {
  const { settings } = useSettings()

  return (
    <footer className="relative mt-16 bg-gradient-to-b from-bg-elevated to-bg">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-primary-600/60 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          <div className="max-lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 font-bold text-lg text-text-primary mb-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white">
                <Cpu size={18} />
              </span>
              {settings.logoText}
            </Link>
            <p className="text-sm text-text-secondary leading-relaxed">{settings.siteTagline}</p>
            <div className="flex items-center gap-3 mt-4">
              {settings.socialLinks.facebook && (
                <a href={settings.socialLinks.facebook} target="_blank" rel="noopener noreferrer" aria-label="فيسبوك" className="text-text-secondary hover:text-electric">
                  <Globe size={18} />
                </a>
              )}
              {settings.socialLinks.instagram && (
                <a href={settings.socialLinks.instagram} target="_blank" rel="noopener noreferrer" aria-label="إنستجرام" className="text-text-secondary hover:text-electric">
                  <Camera size={18} />
                </a>
              )}
              {settings.socialLinks.youtube && (
                <a href={settings.socialLinks.youtube} target="_blank" rel="noopener noreferrer" aria-label="يوتيوب" className="text-text-secondary hover:text-electric">
                  <PlayCircle size={18} />
                </a>
              )}
            </div>
          </div>

          {FOOTER_LINKS.map((group) => (
            <div key={group.title}>
              <h4 className="font-semibold text-text-primary mb-3">{group.title}</h4>
              <ul className="space-y-2">
                {group.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="text-sm text-text-secondary hover:text-electric transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="max-lg:col-span-2">
            <h4 className="font-semibold text-text-primary mb-3">الشحن والدفع</h4>
            <p className="text-sm text-text-secondary leading-relaxed">
              الدفع كاش عند الاستلام، والتوصيل لكل محافظات مصر
              {settings.deliveryTime && ` خلال ${settings.deliveryTime}`}.
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-border-subtle pt-6 text-center text-xs text-text-muted">
          © {new Date().getFullYear()} {settings.siteName}. جميع الحقوق محفوظة.
        </div>
      </div>
    </footer>
  )
}
