// العدد مع المعدود بالعربي: منتج واحد، منتجين، ٣ منتجات، ١١ منتج
function countLabel(count: number, [none, one, two, few, many]: [string, string, string, string, string]) {
  if (count === 0) return none
  if (count === 1) return one
  if (count === 2) return two
  const lastTwo = count % 100
  return `${count.toLocaleString('ar-EG')} ${lastTwo >= 3 && lastTwo <= 10 ? few : many}`
}

export const productsLabel = (count: number) => countLabel(count, ['قريبًا', 'منتج واحد', 'منتجين', 'منتجات', 'منتج'])
export const resultsLabel = (count: number) => countLabel(count, ['مفيش نتايج', 'نتيجة واحدة', 'نتيجتين', 'نتايج', 'نتيجة'])
