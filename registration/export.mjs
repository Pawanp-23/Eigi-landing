import { createRegistrationDatabaseStore } from './registrations.mjs'
const columns = ['id', 'event', 'registeredAt', 'name', 'contact', 'email', 'company', 'position']
// Prevent submitted values being interpreted as spreadsheet formulas.
const cell = value => '"' + String(value ?? '').replace(/^[=+@\-\t\r]/, "'$&").replaceAll('"', '""') + '"'
let store
try {
  store = createRegistrationDatabaseStore({ uri: process.env.MONGODB_URL, database: process.env.DATABASE_NAME })
  console.log(columns.join(','))
  for await (const record of store.list()) console.log(columns.map(key => cell(key === 'registeredAt' ? new Date(record[key]).toISOString() : record[key])).join(','))
} catch { console.error('Registration export failed; check the database connection'); process.exitCode = 1 }
finally { await store?.close() }
