import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { Hero } from '@/components/home/Hero'
import { WhyUs } from '@/components/home/WhyUs'
import { CategoryCard } from '@/components/category/CategoryCard'
import { ProductGrid } from '@/components/product/ProductGrid'
import { useCategories } from '@/hooks/useCategories'
import { useProducts } from '@/hooks/useProducts'
import { ProductImage } from '@/components/common/ProductImage'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { getCategoryCover } from '@/utils/categoryCover'
import { useSEO } from '@/utils/seo'

// مقاسات كروت الأقسام: الأول كبير والرابع عريض، والباقي بيكمّل الصفوف من غير فراغات
const CATEGORY_TILES = ['col-span-2 row-span-2', '', '', 'col-span-2', '', '', '', '']

export function Home() {
  useSEO({
    title: 'الرئيسية',
    description: 'Setuply — متجر مصري لإكسسوارات الكمبيوتر واللاب توب والجيمنج، بالدفع عند الاستلام والشحن لكل المحافظات.',
    path: '/',
  })

  const { categories } = useCategories()
  const { products } = useProducts()

  const featured = products.filter((p) => p.featured).slice(0, 8)
  // من غير تكرار المنتجات اللي ظهرت في المميزة
  const gamingPicks = products.filter((p) => p.recommendedFor.includes('gaming') && !featured.includes(p)).slice(0, 4)
  const ctaCovers = categories.slice(8, 15).map((c) => getCategoryCover(c, products)).filter((src) => src !== undefined).slice(-3)

  return (
    <div>
      <Hero />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <SectionHeader title="استكشف الأقسام" description="كل اللي مكتبك محتاجه، متقسم بوضوح." linkTo="/categories" linkLabel="كل الأقسام" />
        <div className="grid auto-rows-[170px] grid-cols-2 gap-3 sm:auto-rows-[220px] sm:gap-5 lg:grid-cols-4">
          {categories.slice(0, 8).map((category, i) => (
            <CategoryCard key={category.id} category={category} products={products} large={i === 0} className={CATEGORY_TILES[i]} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <SectionHeader title="اختياراتنا المميزة" description="منتجات اخترناها بناءً على مواصفاتها وقيمتها." linkTo="/featured" linkLabel="شوف الكل" />
        <ProductGrid products={featured} categories={categories} />
      </section>

      {gamingPicks.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
          <SectionHeader title="الأفضل للجيمنج" description="ترشيحات تانية للـ Setup بتاع اللعب." linkTo="/recommendations" linkLabel="كل التوصيات" />
          <ProductGrid products={gamingPicks} categories={categories} />
        </section>
      )}

      <WhyUs />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="surface relative grid items-center gap-10 overflow-hidden rounded-3xl p-8 sm:p-14 lg:grid-cols-2"
        >
          <div className="absolute inset-0 bg-grid opacity-60" />
          <div className="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-primary-600/25 blur-3xl" />
          <div className="relative">
            <h2 className="mb-4 text-2xl font-bold text-text-primary sm:text-4xl">جاهز تلاقي المنتج المناسب؟</h2>
            <p className="mb-8 max-w-md leading-relaxed text-text-secondary">
              تصفح التصنيفات أو استخدم البحث عشان توصل لأفضل إكسسوار يناسب احتياجك وميزانيتك.
            </p>
            <Link
              to="/categories"
              className="btn-primary inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium text-white transition-all hover:brightness-110"
            >
              ابدأ التسوق
              <ArrowLeft size={16} />
            </Link>
          </div>
          <div aria-hidden="true" className="relative hidden h-64 lg:block">
            {ctaCovers.map((src, i) => (
              <div
                key={src}
                style={{ left: `${8 + i * 26}%`, rotate: `${(i - 1) * 7}deg`, top: i === 1 ? 0 : 20, zIndex: i === 1 ? 1 : 0 }}
                className="absolute h-60 w-48 overflow-hidden rounded-2xl border border-white/10 shadow-2xl"
              >
                <ProductImage src={src} alt="" className="photo-tone h-full w-full object-cover" />
              </div>
            ))}
          </div>
        </motion.div>
      </section>
    </div>
  )
}
