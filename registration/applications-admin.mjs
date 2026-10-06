// Administrative access over SSH only; no public résumé or applicant-list endpoint.
import { MongoClient } from 'mongodb'
import { writeFile } from 'node:fs/promises'
const client = new MongoClient(process.env.MONGODB_URL, { serverSelectionTimeoutMS: 5000 })
try {
  if (!process.env.DATABASE_NAME) throw new Error('Database name required')
  const records = client.db(process.env.DATABASE_NAME).collection('career_applications')
  const [command, id, output] = process.argv.slice(2)
  if (command === 'list') {
    const cursor = records.find({}, { projection: { resume: 0, fingerprint: 0 } }).sort({ submittedAt: -1 })
    for await (const record of cursor) console.log(JSON.stringify(record))
  } else if (command === 'resume' && id && output) {
    const record = await records.findOne({ _id: id }, { projection: { resume: 1 } })
    if (!record?.resume?.data) throw new Error('Application not found')
    await writeFile(output, record.resume.data.buffer, { mode: 0o600, flag: 'wx' })
    console.log('Resume exported')
  } else throw new Error('Usage: applications-admin.mjs list | resume APPLICATION_ID OUTPUT.pdf')
} catch { console.error('Application export failed; check the command and database connection'); process.exitCode = 1 }
finally { await client.close() }
