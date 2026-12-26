import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, Banknote, ShoppingCart } from 'lucide-react'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { EmptyState } from '@/components/ui/EmptyState'
import { OrderItems } from '@/components/cart/OrderItems'
import { OrderTotals } from '@/components/cart/OrderTotals'
import { useCart } from '@/context/CartContext'
import { useSettings } from '@/context/SettingsContext'
import { useCartDetails } from '@/hooks/useCartDetails'
import { ApiError } from '@/services/api'
import { orderService } from '@/services/orderService'
import { GOVERNORATES, isValidPhone, normalizePhone } from '@/utils/shipping'
import { useSEO } from '@/utils/seo'

const emptyForm = { name: '', phone: '', email: '', governorate: '', city: '', address: '', notes: '' }
type Form = typeof emptyForm
type Errors = Partial<Record<keyof Form, string>>

const inputClass =
  'w-full rounded-lg border border-border-subtle bg-bg-elevated px-4 py-2.5 text-text-primary outline-none focus:border-primary-500'

function validate(form: Form): Errors {
  const errors: Errors = {}
  if (form.name.trim().length < 3) errors.name = 'اكتب اسمك بالكامل.'
  if (!isValidPhone(form.phone)) errors.phone = 'رقم الموبايل غير صحيح. اكتبه كده: 01012345678'
  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'صيغة البريد الإلكتروني غير صحيحة.'
  }
  if (!form.governorate) errors.governorate = 'اختار المحافظة.'
  if (form.city.trim().length < 2) errors.city = 'اكتب المدينة أو المنطقة.'
  if (form.address.trim().length < 5) errors.address = 'اكتب العنوان بالتفصيل.'
  return errors
}

export function Checkout() {
  const navigate = useNavigate()
  const { clear } = useCart()
  const { settings } = useSettings()
  const { lines, subtotal, shippingFee, total, hasProblems, loading, error, refresh } = useCartDetails()
  const [form, setForm] = useState<Form>(emptyForm)
  const [errors, setErrors] = useState<Errors>({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useSEO({ title: 'إتمام الطلب', description: 'أكد بيانات التوصيل واطلب من Setuply.', path: '/checkout' })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError('')
    const nextErrors = validate(form)
    setErrors(nextErrors)
    const firstInvalid = Object.keys(nextErrors)[0]
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus()
      return
    }

    setSubmitting(true)
    try {
      const phone = normalizePhone(form.phone)
      const order = await orderService.create({
        customer: { name: form.name.trim(), phone, email: form.email.trim() },
        shippingAddress: { governorate: form.governorate, city: form.city.trim(), address: form.address.trim() },
        notes: form.notes.trim(),
        items: lines.map((l) => ({ productId: l.product.id, quantity: l.quantity })),
        expectedTotal: total,
      })
      navigate('/order-success', { replace: true, state: { order } })
      clear()
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'حصلت مشكلة، حاول تاني.')
      setSubmitting(false)
      // سعر أو كمية اتغيروا: نعرض الأرقام الجديدة قبل ما العميل يأكد تاني
      if (err instanceof ApiError && err.status === 409) refresh()
    }
  }

  const field = (key: keyof Form) => ({
    id: key,
    name: key,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value })),
    'aria-invalid': Boolean(errors[key]),
    className: inputClass,
  })
  const errorText = (key: keyof Form) => errors[key] && <p className="mt-1 text-xs text-red-400">{errors[key]}</p>
  const label = (key: keyof Form, text: string) => (
    <label htmlFor={key} className="mb-2 block text-sm text-text-secondary">{text}</label>
  )

  // بعد خطأ بنحدّث الأرقام في الخلفية، فالفورم لازم يفضل ظاهر
  const firstLoad = loading && lines.length === 0

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Breadcrumb items={[{ label: 'سلة المشتريات', to: '/cart' }, { label: 'إتمام الطلب' }]} />
      <h1 className="text-3xl sm:text-4xl font-bold text-text-primary mt-4 mb-8">إتمام الطلب</h1>

      {error && lines.length === 0 ? (
        <EmptyState title="مقدرناش نحمّل الطلب." description={error} />
      ) : firstLoad ? null : lines.length === 0 ? (
        <EmptyState
          title="السلة فاضية."
          description="ضيف منتجات للسلة الأول عشان تقدر تكمل الطلب."
          actionLabel="ابدأ التسوق"
          actionTo="/categories"
          icon={<ShoppingCart size={32} />}
        />
      ) : (
        <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            <section className="space-y-5 rounded-2xl surface p-5">
              <h2 className="font-semibold text-text-primary">بيانات التوصيل</h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  {label('name', 'الاسم بالكامل')}
                  <input {...field('name')} autoComplete="name" />
                  {errorText('name')}
                </div>
                <div>
                  {label('phone', 'رقم الموبايل')}
                  <input {...field('phone')} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" className={`${inputClass} text-right`} />
                  {errorText('phone')}
                </div>
                <div>
                  {label('governorate', 'المحافظة')}
                  <select {...field('governorate')} className={`${inputClass} select-control`} autoComplete="address-level1">
                    <option value="">اختار المحافظة</option>
                    {GOVERNORATES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                  {errorText('governorate')}
                </div>
                <div>
                  {label('city', 'المدينة أو المنطقة')}
                  <input {...field('city')} autoComplete="address-level2" />
                  {errorText('city')}
                </div>
              </div>
              <div>
                {label('address', 'العنوان بالتفصيل (الشارع، رقم العمارة، الدور، الشقة)')}
                <textarea {...field('address')} rows={2} autoComplete="street-address" />
                {errorText('address')}
              </div>
              <div>
                {label('email', 'البريد الإلكتروني (اختياري)')}
                <input {...field('email')} type="email" autoComplete="email" />
                {errorText('email')}
              </div>
              <div>
                {label('notes', 'ملاحظات للطلب (اختياري)')}
                <textarea {...field('notes')} rows={2} maxLength={500} />
              </div>
            </section>

            <section className="rounded-2xl surface p-5">
              <h2 className="mb-4 font-semibold text-text-primary">طريقة الدفع</h2>
              <div className="flex items-center gap-3 rounded-xl border border-primary-600 bg-primary-600/10 p-4">
                <Banknote size={20} className="shrink-0 text-primary-400" />
                <div>
                  <p className="text-sm font-medium text-text-primary">الدفع عند الاستلام</p>
                  <p className="text-xs text-text-secondary">هتدفع كاش للمندوب لما الطلب يوصلك.</p>
                </div>
              </div>
            </section>
          </div>

          <aside className="rounded-2xl surface p-5 lg:sticky lg:top-24">
            <h2 className="mb-4 font-semibold text-text-primary">ملخص الطلب</h2>
            <div className="mb-5 border-b border-border-subtle pb-5">
              <OrderItems
                items={lines.map(({ product, quantity }) => ({
                  productId: product.id, name: product.name, image: product.image, price: product.price, quantity,
                }))}
              />
            </div>
            <OrderTotals subtotal={subtotal} shippingFee={shippingFee} total={total} />
            {settings.deliveryTime && <p className="mt-3 text-xs text-text-muted">مدة التوصيل: {settings.deliveryTime}</p>}
            {(submitError || hasProblems) && (
              <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                {submitError || 'فيه منتج كميته مش متاحة. ارجع للسلة وعدّلها.'}
              </div>
            )}
            <button
              type="submit"
              disabled={submitting || loading || hasProblems}
              className="mt-5 w-full rounded-xl btn-primary py-3.5 text-sm font-medium text-white enabled:hover:brightness-110 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? 'جاري تأكيد الطلب...' : 'أكد الطلب'}
            </button>
          </aside>
        </form>
      )}
    </div>
  )
}
