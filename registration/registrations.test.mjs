import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MongoClient } from 'mongodb'
import { randomUUID } from 'node:crypto'
import { mkdtemp, writeFile, readFile, readdir, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { EVENT, registrationKey, createRegistrationDatabaseStore, migrateRegistrations } from './registrations.mjs'
const fields = { name: 'Fictional Local QA', contact: '+91 90000 00000', email: 'qa@example.invalid', company: 'Fictional Business', position: 'Builder' }
const legacy = () => ({ id: randomUUID(), event: EVENT, registeredAt: '2026-10-06T04:00:00.000Z', ...fields })

async function directory(t) {
  const path = await mkdtemp(join(tmpdir(), 'eigi-club-migration-'))
  t.after(() => rm(path, { recursive: true, force: true })); return path
}
test('migration validates every source before writing and preserves files', async t => {
  const path = await directory(t)
  const record = legacy(); const data = JSON.stringify(record)
  await writeFile(join(path, registrationKey(fields.email) + '.json'), data)
  const invalidEmail = 'invalid@example.invalid'
  await writeFile(join(path, registrationKey(invalidEmail) + '.json'), '{}')
  let saves = 0
  await assert.rejects(migrateRegistrations(path, { save: async () => { saves++ } }))
  assert.equal(saves, 0)
  assert.equal(await readFile(join(path, registrationKey(fields.email) + '.json'), 'utf8'), data)
})
test('migration fails if saved details cannot be verified', async t => {
  const path = await directory(t);const record = legacy()
  await writeFile(join(path, registrationKey(fields.email) + '.json'), JSON.stringify(record))
  await assert.rejects(migrateRegistrations(path, { save: async () => record.id, get: async () => ({ ...record, company: 'wrong' }) }))
  assert.equal((await readdir(path)).length, 1)
})
async function database(t) {
  const uri = process.env.TEST_MONGODB_URL, database = 'eigi_hiring_local_tests', collection = 'club_' + randomUUID().replaceAll('-', '')
  const client = new MongoClient(uri)
  const records = client.db(database).collection(collection)
  const store = createRegistrationDatabaseStore({ uri, database, collection })
  t.after(async () => { await records.drop(); await store.close(); await client.close() })
  return { store, records, config: { uri, database, collection } }
}
test('real MongoDB deduplicates concurrent signups and survives reconnection', { skip: !process.env.TEST_MONGODB_URL }, async t => {
  const { store, records, config } = await database(t)
  const ids = await Promise.all(Array.from({ length: 6 }, () => store.save(fields)))
  assert.equal(new Set(ids).size, 1);assert.equal(await records.countDocuments(), 1)
  const row = await store.get('QA@EXAMPLE.INVALID')
  for (const field of Object.keys(fields)) assert.equal(row[field], fields[field])
  assert.equal(row.event, EVENT); assert.ok(row.registeredAt instanceof Date)
  const all = [];for await (const item of store.list()) all.push(item)
  assert.equal(all.length, 1)
  await store.close()
  const reopened = createRegistrationDatabaseStore(config)
  t.after(() => reopened.close())
  assert.equal((await reopened.get(fields.email)).id, ids[0])
  assert.equal(await reopened.save(fields), ids[0])
})
test('real migration preserves legacy ID/date, is repeatable and catches late files', { skip: !process.env.TEST_MONGODB_URL }, async t => {
  const { store, records } = await database(t), path = await directory(t)
  const old = legacy();const data = JSON.stringify(old)
  await writeFile(join(path, registrationKey(old.email) + '.json'), data)
  // A live signup winning the cutover race must not replace the original signup.
  await store.save(fields)
  assert.deepEqual(await migrateRegistrations(path, store), { sourceFiles: 1, verified: 1 })
  assert.deepEqual(await migrateRegistrations(path, store), { sourceFiles: 1, verified: 1 })
  const saved = await store.get(fields.email)
  assert.equal(saved.id, old.id);assert.equal(saved.registeredAt.toISOString(), old.registeredAt)
  assert.equal(await store.save(fields), old.id)
  const late = { ...legacy(), email: 'late@example.invalid' }
  await writeFile(join(path, registrationKey(late.email) + '.json'), JSON.stringify(late))
  assert.deepEqual(await migrateRegistrations(path, store), { sourceFiles: 2, verified: 2 })
  assert.equal(await records.countDocuments(), 2)
  assert.equal(await readFile(join(path, registrationKey(old.email) + '.json'), 'utf8'), data)
})
