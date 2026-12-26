import { app } from './app.js'
import { config } from './config.js'
import { connectDB } from './db.js'

// على Vercel السيرفر بيشتغل Serverless وهو اللي بيستقبل الطلبات، فمش محتاجين listen
if (!process.env.VERCEL) {
  connectDB()
    .then(() => {
      app.listen(config.port, () => {
        console.log(`✅ السيرفر شغال على http://localhost:${config.port}`)
      })
    })
    .catch((err) => {
      console.error('❌ مقدرتش أوصل لقاعدة البيانات:', err.message)
      process.exit(1)
    })
}

export default app
