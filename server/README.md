# سيرفر Setuply (Node.js + Express + MongoDB Atlas)

السيرفر ده بيخزن المنتجات والطلبات والأقسام وإعدادات الموقع وحساب الأدمن في MongoDB Atlas، والواجهة بتكلمه عن طريق `/api`.

## التشغيل على جهازك

1. اعمل قاعدة بيانات مجانية على [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) (الخطوات تحت).
2. انسخ `.env.example` باسم `.env` وحط فيه `MONGODB_URI` و`JWT_SECRET`.
3. من فولدر `server`:

```powershell
npm install
npm run seed
npm run set-password -- "اكتب-باسورد-قوي-هنا"
npm run dev
```

4. من الفولدر الرئيسي في ترمينال تاني: `npm run dev`، وافتح http://localhost:5173. الواجهة بتحوّل `/api` للسيرفر لوحدها.

## لو عندك قاعدة بيانات من نسخة الأفيليت القديمة

خد نسخة احتياطية الأول، وبعدين شغّل مرة واحدة:

```
npm run migrate
```

بيشيل حقول أمازون، ويحوّل المنتجات المستوردة من أمازون لمسودات لحد ما تراجعها. المنتجات القديمة كميتها بتبقى "غير محدد" (متاحة دايمًا) لحد ما تكتب الكمية من لوحة التحكم.

## إنشاء قاعدة البيانات على Atlas

1. سجل دخول، واعمل **Cluster** من نوع **Free (M0)**، واختار أقرب منطقة (مثلاً Frankfurt).
2. **Database Access** ← Add New Database User: اعمل يوزر وباسورد (من غير رموز غريبة عشان الرابط).
3. **Network Access** ← Add IP Address ← **Allow access from anywhere** (`0.0.0.0/0`). ده لازم عشان Vercel ملوش IP ثابت.
4. **Connect** ← Drivers ← انسخ الرابط، وحط الباسورد مكان `<db_password>`، وضيف اسم القاعدة `setuply` بعد `.net/`:
   `mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net/setuply?retryWrites=true&w=majority`
5. تقدر تفتح نفس الرابط في **MongoDB Compass** وتشوف البيانات وتعدلها.

## الرفع على Vercel

الموقع والسيرفر بيترفعوا في **مشروع Vercel واحد** من نفس الريبو. ملف `api/index.ts` بيشغّل السيرفر، و`vercel.json` فيه كل الإعدادات.

1. في مشروع Vercel: Settings ← General، وسيب **Root Directory** فاضي (فولدر الريبو الرئيسي).
2. في Settings ← Environment Variables ضيف `MONGODB_URI` و`JWT_SECRET` لـ Production وPreview. لازم يتضافوا **قبل** الرفع، ولو ضفتهم بعده اعمل Redeploy.
3. متضيفش `VITE_API_URL`. الموقع بيكلم `/api` على نفس الدومين.
4. بعد الرفع افتح `/api/products` على رابط الموقع. لازم تشوف قائمة المنتجات.

## الـ API

| الطريقة | المسار | مين | الوصف |
|---|---|---|---|
| GET | `/api/health` | الكل | حالة السيرفر |
| GET | `/api/products?category=&featured=true&recommendedFor=&q=&sort=` | الكل | المنتجات مع فلترة |
| GET | `/api/products/:idOrSlug` | الكل | منتج واحد |
| POST | `/api/products` | أدمن | إضافة منتج |
| PUT | `/api/products/:id` | أدمن | تعديل منتج |
| DELETE | `/api/products/:id` | أدمن | حذف منتج |
| GET | `/api/categories?active=true&withCounts=true` | الكل | الأقسام |
| GET | `/api/categories/:idOrSlug` | الكل | قسم واحد |
| POST / PUT / DELETE | `/api/categories[/:id]` | أدمن | إدارة الأقسام (مينفعش تحذف قسم فيه منتجات) |
| GET | `/api/products/admin/all` و `/api/products/admin/:id` | أدمن | المنتجات ومعاها المسودات |
| POST | `/api/orders` | الكل | إنشاء طلب |
| POST | `/api/orders/track` | الكل | `{ orderNumber, phone }` ← حالة الطلب |
| GET | `/api/orders?status=&q=&page=` | أدمن | الطلبات |
| GET | `/api/orders/stats` | أدمن | أرقام لوحة التحكم |
| GET | `/api/orders/:id` | أدمن | طلب واحد |
| PATCH | `/api/orders/:id/status` | أدمن | `new` / `confirmed` / `shipped` / `delivered` / `cancelled` |
| GET | `/api/settings` | الكل | إعدادات الموقع |
| PUT | `/api/settings` | أدمن | تعديل الإعدادات |
| POST | `/api/auth/login` | الكل | `{ password }` ← `{ token }` |
| GET | `/api/auth/me` | أدمن | التأكد من الجلسة |
| POST | `/api/auth/change-password` | أدمن | `{ currentPassword, newPassword }` |

طلبات الأدمن محتاجة الهيدر `Authorization: Bearer <token>`.

## الأوامر

- `npm run dev`: تشغيل السيرفر مع إعادة تشغيل تلقائية عند التعديل.
- `npm run seed`: يضيف البيانات التجريبية لو القاعدة فاضية. `npm run seed -- --reset` يمسح المنتجات والأقسام والإعدادات ويرجعها للتجريبي.
- `npm run seed -- --catalog`: يضيف كتالوج المنتجات لقاعدة فيها بيانات، من غير ما يلمس منتجاتك أو الطلبات.
- `npm run set-password -- "..."`: يعمل أو يغير باسورد الأدمن (ويخرج كل الأجهزة المسجلة).
- `npm run typecheck`: فحص TypeScript.
- `npm run migrate`: يحوّل قاعدة بيانات النسخة القديمة.
- `npm test`: اختبار رحلة الطلب. محتاج `TEST_MONGODB_URI` لقاعدة اختبار منفصلة، لأنه بيمسحها.
