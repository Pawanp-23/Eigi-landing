import { MongoClient } from 'mongodb'
import { createHash, randomUUID } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const EVENT = 'eigi-singularity-club-2026-10-19'
export const REGISTRATION_FIELDS = ['name', 'contact', 'email', 'company', 'position']
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const LIMITS = { name: 120, contact: 30, email: 254, company: 160, position: 120 }

export function validateRegistration(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Please complete all five fields.')
  const fields = {}
  for (const [key, max] of Object.entries(LIMITS)) {
    if (typeof input[key] !== 'string') throw new Error('Please complete all five fields.')
    fields[key] = input[key].trim()
    if (!fields[key] || fields[key].length > max || /[\x00-\x1f\x7f]/.test(fields[key])) throw new Error('Please check your registration details.')
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) throw new Error('Please enter a valid email address.')
  if (!/^[+\d ()\-.]{7,30}$/.test(fields.contact) || fields.contact.replace(/\D/g, '').length < 7) throw new Error('Please enter a valid contact number, including your country code.')
  fields.email = fields.email.toLowerCase()
  return fields
}

export const registrationKey = email => createHash('sha256').update(EVENT + ':' + email.trim().toLowerCase()).digest('hex')

export function createRegistrationDatabaseStore({ uri, database, collection = 'singularity_registrations' }) {
  if (!uri || !database) throw new Error('Registration database configuration is required')
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000, connectTimeoutMS: 5000, socketTimeoutMS: 15000, maxPoolSize: 8, retryWrites: true, appName: 'eigi-landing-registrations' })
  const db = client.db(database)
  const records = db.collection(collection, { writeConcern: { w: 'majority', wtimeoutMS: 10000 } })
  return {
    async healthy() { await db.command({ ping: 1 }); return true },
    async save(input, legacy) {
      const fields = validateRegistration(input)
      const key = registrationKey(fields.email)
      const registeredAt = legacy ? new Date(legacy.registeredAt) : new Date()
      if (!Number.isFinite(registeredAt.getTime()) || (legacy && !UUID.test(legacy.id || ''))) throw new Error('Invalid historical registration')
      const record = { id: legacy?.id || randomUUID(), event: EVENT, registeredAt, ...fields, source: 'eigi.ai/singularity-club', ...(legacy ? { migratedAt: new Date() } : {}) }
      let saved
      try {
        saved = await records.findOneAndUpdate({ _id: key }, { $setOnInsert: record }, { upsert: true, returnDocument: 'after', includeResultMetadata: false })
      } catch (error) {
        if (error.code !== 11000) throw error
        saved = await records.findOne({ _id: key })
      }
      // An old file can race with a new submission during cutover. Keep the
      // original signup's ID, date and details, matching existing deduplication.
      if (legacy && saved?.registeredAt > registeredAt) {
        await records.updateOne({ _id: key, registeredAt: { $gt: registeredAt } }, { $set: record })
        saved = await records.findOne({ _id: key })
      }
      if (!saved?.id) throw new Error('Registration was not saved')
      return saved.id
    },
    async get(email) { return records.findOne({ _id: registrationKey(email) }) },
    async *list() { for await (const record of records.find({ event: EVENT }).sort({ registeredAt: 1 })) yield record },
    async close() { await client.close() },
  }
}

/** Repeatable migration. Never removes or rewrites the original files. */
export async function migrateRegistrations(directory, store) {
  const files = (await readdir(directory)).filter(file => /^[a-f0-9]{64}\.json$/.test(file)).sort()
  const entries = []
  // Validate the full source snapshot before the first database write.
  for (const filename of files) {
    const old = JSON.parse(await readFile(join(directory, filename), 'utf8'))
    const fields = validateRegistration(old)
    if (old.event !== EVENT || filename !== registrationKey(fields.email) + '.json' || !UUID.test(old.id || '') || !Number.isFinite(new Date(old.registeredAt).getTime())) throw new Error('Invalid historical registration')
    entries.push({ old, fields })
  }
  for (const { old, fields } of entries) await store.save(fields, old)
  let verified = 0
  for (const { old, fields } of entries) {
    const saved = await store.get(fields.email)
    if (!saved || saved.id !== old.id || new Date(saved.registeredAt).toISOString() !== new Date(old.registeredAt).toISOString() || REGISTRATION_FIELDS.some(key => saved[key] !== fields[key])) throw new Error('Historical registration verification failed')
    verified++
  }
  return { sourceFiles: files.length, verified }
}
