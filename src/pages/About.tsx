import { motion } from 'framer-motion'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { useSEO } from '@/utils/seo'

export function About() {
  useSEO({
    title: 'من نحن',
    description: 'تعرف على Setuply، متجر إكسسوارات الكمبيوتر واللاب توب والجيمنج في مصر.',
    path: '/about',
  })

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Breadcrumb items={[{ label: 'من نحن' }]} />
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl sm:text-4xl font-bold text-text-primary mt-4 mb-6">من نحن</h1>
        <div className="space-y-4 text-text-secondary leading-relaxed">
          <p>
            Setuply متجر إلكتروني مصري متخصص في إكسسوارات الكمبيوتر واللاب توب والجيمنج، بتصنيفات واضحة، ومقارنات مبنية على
            المواصفات، وترشيحات تناسب استخدامك وميزانيتك.
          </p>
          <p>
            بتختار المنتج، تضيفه للسلة، وتكتب عنوانك. إحنا بنجهز الطلب ونوصّله لحد عندك في أي محافظة، وبتدفع كاش عند
            الاستلام.
          </p>
          <p>
            لو محتار بين منتجين، تقدر تقارن بينهم على الموقع، ولو عندك أي سؤال قبل الشراء أو بعده تواصل معانا من صفحة اتصل
            بنا.
          </p>
        </div>
      </motion.div>
    </div>
  )
}
