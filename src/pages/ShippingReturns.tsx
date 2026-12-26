import { LegalPage } from '@/components/common/LegalPage'
import { useSettings } from '@/context/SettingsContext'
import { formatPrice } from '@/utils/format'
import { useSEO } from '@/utils/seo'

export function ShippingReturns() {
  const { settings } = useSettings()

  useSEO({
    title: 'الشحن والاسترجاع',
    description: 'تفاصيل الشحن والدفع عند الاستلام والاسترجاع في Setuply.',
    path: '/shipping-returns',
  })

  return (
    <LegalPage
      title="الشحن والاسترجاع"
      paragraphs={[
        'بنوصّل لكل محافظات مصر، والدفع كاش عند الاستلام.',
        settings.shippingFee === 0 ? 'الشحن مجاني على كل الطلبات.' : `سعر الشحن ${formatPrice(settings.shippingFee)} للطلب.`,
        settings.shippingFee > 0 && settings.freeShippingThreshold > 0
          ? `الشحن مجاني للطلبات من ${formatPrice(settings.freeShippingThreshold)} أو أكتر.`
          : '',
        settings.deliveryTime ? `مدة التوصيل: ${settings.deliveryTime}.` : '',
        settings.returnPolicy,
        settings.contactPhone || settings.contactEmail
          ? `لطلب استرجاع أو استبدال، تواصل معانا على ${[settings.contactPhone, settings.contactEmail].filter(Boolean).join(' أو ')} واذكر رقم الطلب.`
          : '',
      ].filter(Boolean)}
    />
  )
}
