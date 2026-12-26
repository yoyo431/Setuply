import { motion } from 'framer-motion'
import { Banknote, Scale, ShieldCheck, Truck, Wallet } from 'lucide-react'
import { SectionHeader } from '@/components/ui/SectionHeader'

const REASONS = [
  { icon: Banknote, title: 'الدفع عند الاستلام', description: 'اطلب من غير ما تدفع حاجة دلوقتي، والدفع كاش لما الطلب يوصلك.' },
  { icon: Truck, title: 'شحن لكل المحافظات', description: 'بنوصّل لحد باب البيت، وتقدر تتابع طلبك من الموقع.' },
  { icon: Scale, title: 'مقارنات تساعدك تختار', description: 'قارن بين المنتجات المتشابهة بناءً على مواصفاتها الحقيقية.' },
  { icon: Wallet, title: 'منتجات لمختلف الميزانيات', description: 'من الخيارات الاقتصادية لخيارات Premium حسب احتياجك.' },
  { icon: ShieldCheck, title: 'استرجاع واستبدال', description: 'سياسة استرجاع واضحة تقدر تقراها قبل ما تطلب.' },
]

export function WhyUs() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <SectionHeader title="ليه تشتري مننا؟" description="بنساعدك تختار المنتج المناسب، وبنوصّله لحد عندك." />

      <motion.ul
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
        className="surface grid grid-cols-1 divide-y divide-border-subtle rounded-3xl lg:grid-cols-5 lg:divide-x lg:divide-y-0"
      >
        {REASONS.map((reason) => (
          <li key={reason.title} className="flex gap-4 p-5 lg:flex-col lg:p-7">
            <reason.icon size={26} strokeWidth={1.5} className="mt-0.5 shrink-0 text-electric" />
            <div>
              <h3 className="mb-1.5 font-semibold text-text-primary">{reason.title}</h3>
              <p className="text-sm leading-relaxed text-text-secondary">{reason.description}</p>
            </div>
          </li>
        ))}
      </motion.ul>
    </section>
  )
}
