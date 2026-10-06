// One synthetic round trip verifies the live intake and is removed afterwards.
import { MongoClient } from 'mongodb'
import { randomUUID, createHash } from 'node:crypto'
const id = randomUUID()
const client = new MongoClient(process.env.MONGODB_URL, { serverSelectionTimeoutMS: 5000 })
const records = client.db(process.env.DATABASE_NAME).collection('career_applications')
const pdf = Buffer.from('%PDF-1.4\n% Synthetic application deployment check, no real applicant\n%%EOF\n')
try {
  const form = new FormData()
  for (const [name, value] of Object.entries({ requestId: id, name: 'Synthetic Deployment Check', email: 'deployment-check@example.invalid', contact: '+91 90000 00000', role: 'sherpa-fde' })) form.set(name, value)
  form.set('resume', new Blob([pdf], { type: 'application/pdf' }), 'synthetic-check.pdf')
  const response = await fetch('http://127.0.0.1:82/api/career-applications', { method: 'POST', headers: { Origin: 'https://eigi.ai' }, body: form, signal: AbortSignal.timeout(30000) })
  const result = await response.json()
  if (!response.ok || !result.applied || result.id !== id) throw new Error('Submission failed')
  const record = await records.findOne({ _id: id })
  if (record?.email !== 'deployment-check@example.invalid' || record?.role !== 'sherpa-fde' || record?.resume?.sha256 !== createHash('sha256').update(pdf).digest('hex') || !Buffer.from(record.resume.data.buffer).equals(pdf)) throw new Error('Persistence verification failed')
  console.log('Application intake and database PDF round trip verified')
} catch { console.error('Application round trip failed'); process.exitCode = 1 }
finally {
  try {
    await records.deleteOne({ _id: id, email: 'deployment-check@example.invalid' })
    if (await records.findOne({ _id: id })) throw new Error('Cleanup failed')
    console.log('Synthetic application check removed')
  } catch { console.error('Synthetic application cleanup failed'); process.exitCode = 1 }
  await client.close()
}
