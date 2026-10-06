import { createRegistrationDatabaseStore, migrateRegistrations } from './registrations.mjs'
let store
try {
  store = createRegistrationDatabaseStore({ uri: process.env.MONGODB_URL, database: process.env.DATABASE_NAME })
  const summary = await migrateRegistrations(process.env.REGISTRATION_DIR || '/var/lib/eigi/singularity-registrations', store)
  console.log(JSON.stringify({ registrationMigration: 'verified', ...summary }))
} catch { console.error('Registration migration failed; original files were preserved'); process.exitCode = 1 }
finally { await store?.close() }
