import { createApplicationStore } from './applications.mjs'
let store
try {
  store = createApplicationStore({ uri: process.env.MONGODB_URL, database: process.env.DATABASE_NAME })
  await store.healthy()
  console.log('Application database connection verified')
} catch { console.error('Application database connection failed'); process.exitCode = 1 }
finally { await store?.close() }
