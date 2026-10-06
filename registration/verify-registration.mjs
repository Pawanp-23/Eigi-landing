// A unique synthetic signup verifies live storage; only that record is removed.
import { MongoClient } from 'mongodb'
import { randomUUID } from 'node:crypto'
import { EVENT, registrationKey, REGISTRATION_FIELDS } from './registrations.mjs'
const fields = { name: 'Synthetic Deployment Check', email: `deployment-check-${randomUUID()}@example.invalid`, contact: '+91 90000 00000', company: 'Synthetic Check', position: 'Test only' }
const key = registrationKey(fields.email)
const client = new MongoClient(process.env.MONGODB_URL, { serverSelectionTimeoutMS: 5000 })
const records = client.db(process.env.DATABASE_NAME).collection('singularity_registrations')
try {
  const post = () => fetch('http://127.0.0.1:82/api/singularity-registrations', { method: 'POST', headers: { Origin: 'https://eigi.ai', 'Content-Type': 'application/json' }, body: JSON.stringify(fields), signal: AbortSignal.timeout(30000) })
  const response = await post()
  const result = await response.json()
  if (!response.ok || !result.registered || !result.id) throw new Error('Submission failed')
  const record = await records.findOne({ _id: key })
  if (record?.id !== result.id || record?.event !== EVENT || !(record.registeredAt instanceof Date) || REGISTRATION_FIELDS.some(field => record[field] !== fields[field])) throw new Error('Persistence verification failed')
  const retry = await post()
  const retried = await retry.json()
  if (!retry.ok || retried.id !== result.id || await records.countDocuments({ _id: key }) !== 1) throw new Error('Retry verification failed')
  console.log('Club registration database round trip and retry verified')
} catch { console.error('Club registration round trip failed'); process.exitCode = 1 }
finally {
  try {
    await records.deleteOne({ _id: key, email: fields.email })
    if (await records.findOne({ _id: key })) throw new Error('Cleanup failed')
    console.log('Synthetic club registration check removed')
  } catch { console.error('Synthetic registration cleanup failed'); process.exitCode = 1 }
  await client.close()
}
