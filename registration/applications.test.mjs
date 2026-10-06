import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { MongoClient } from 'mongodb'
import { createRegistrationServer } from './server.mjs'
import { createApplicationStore, MAX_RESUME, validateApplication } from './applications.mjs'
const pdf = Buffer.from('%PDF-1.4\n% Fictional local test resume\n%%EOF\n')
const fields = () => ({ name: 'Fictional QA Applicant', email: 'qa@example.invalid', contact: '+91 90000 00000', role: 'sherpa-fde', website: '', requestId: randomUUID() })
const resume = { filename: 'resume.pdf', mimeType: 'application/pdf', data: pdf }
function multipart(input = fields(), file = resume) {
  const form = new FormData()
  for (const [name, value] of Object.entries(input)) form.set(name, value)
  if (file) form.set('resume', new Blob([file.data], { type: file.mimeType }), file.filename)
  return form
}
test('validates applicant fields, role, PDF bytes and size', () => {
  const input = fields()
  assert.equal(validateApplication({ ...input, email: 'QA@example.invalid' }, resume).email, 'qa@example.invalid')
  for (const patch of [{ name: '' }, { email: 'invalid' }, { contact: 'short' }, { role: 'admin' }, { requestId: 'bad' }, { website: 'spam' }]) assert.throws(() => validateApplication({ ...input, ...patch }, resume))
  for (const file of [null, { ...resume, data: Buffer.from('fake pdf') }, { ...resume, filename: 'resume.exe' }, { ...resume, data: Buffer.alloc(MAX_RESUME + 1) }]) assert.throws(() => validateApplication(input, file))
})
async function fixture(t, save = async app => app.requestId, options = {}) {
  const directory = await mkdtemp(join(tmpdir(), 'eigi-application-test-'))
  const server = createRegistrationServer({ directory, origins: ['https://eigi.ai'], applications: { save, healthy: async () => true }, ...options })
  server.listen(0, '127.0.0.1'); await once(server, 'listening')
  t.after(async () => { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); await rm(directory, { recursive: true, force: true }) })
  const base = `http://127.0.0.1:${server.address().port}`
  const post = (form, origin = 'https://eigi.ai') => fetch(base + '/api/career-applications', { method: 'POST', headers: { Origin: origin }, body: form })
  return { base, post }
}
test('multipart API saves applicant and exact PDF without exposing personal data', async t => {
  let saved
  const input = fields()
  const { post, base } = await fixture(t, async app => { saved = app; return app.requestId })
  const response = await post(multipart(input))
  assert.equal(response.status, 201)
  assert.deepEqual(await response.json(), { applied: true, id: input.requestId })
  assert.deepEqual(saved.resume.data, pdf)
  assert.equal(saved.name, input.name); assert.equal(saved.role, input.role)
  assert.equal((await fetch(base + '/api/career-applications')).status, 405)
  assert.equal((await fetch(base + '/api/career-applications/' + input.requestId)).status, 404)
  assert.equal((await fetch(base + '/health')).status, 200)
})
test('rejects other origins, absent resume, fake PDFs, oversized files and repeated fields', async t => {
  let saves = 0
  const { post } = await fixture(t, async () => { saves++; return 'bad' })
  assert.equal((await post(multipart(), 'https://elsewhere.invalid')).status, 403)
  assert.equal((await post(multipart(fields(), null))).status, 400)
  assert.equal((await post(multipart(fields(), { ...resume, data: Buffer.from('not a PDF') }))).status, 400)
  assert.equal((await post(multipart(fields(), { ...resume, data: Buffer.alloc(MAX_RESUME + 1) }))).status, 413)
  const duplicate = multipart(); duplicate.append('name', 'Duplicate')
  assert.equal((await post(duplicate)).status, 400)
  assert.equal(saves, 0)
})
test('database failure never confirms success and fails readiness', async t => {
  const { post, base } = await fixture(t, undefined, { applications: { save: async () => { throw new Error('failure') }, healthy: async () => { throw new Error('failure') } } })
  const response = await post(multipart())
  assert.equal(response.status, 503); assert.equal((await response.json()).applied, undefined)
  assert.equal((await fetch(base + '/health')).status, 503)
})
test('real MongoDB atomically stores and retrieves PDF and deduplicates retries', { skip: !process.env.TEST_MONGODB_URL }, async t => {
  const uri = process.env.TEST_MONGODB_URL
  const database = 'eigi_hiring_local_tests'
  const collection = 'applications_' + randomUUID().replaceAll('-', '')
  const store = createApplicationStore({ uri, database, collection })
  const client = new MongoClient(uri)
  t.after(async () => { await client.db(database).collection(collection).drop(); await client.close(); await store.close() })
  assert.equal(await store.healthy(), true)
  const app = validateApplication(fields(), resume)
  const ids = await Promise.all([store.save(app), store.save(app), store.save(app)])
  assert.equal(new Set(ids).size, 1)
  const records = client.db(database).collection(collection)
  const record = await records.findOne({ _id: app.requestId })
  assert.equal(await records.countDocuments(), 1)
  assert.equal(record.email, app.email); assert.equal(record.status, 'new')
  assert.deepEqual(Buffer.from(record.resume.data.buffer), pdf)
  await assert.rejects(store.save({ ...app, name: 'Changed name' }), error => error.status === 409)
})
