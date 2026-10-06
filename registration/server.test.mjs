import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { once } from 'node:events'
import { createRegistrationServer, createRegistrationStore, validateRegistration } from './server.mjs'

const fields = { name: 'Local Test Builder', contact: '+91 90000 00000', email: 'test@example.invalid', company: 'Fictional Test Company', position: 'Founder' }

test('validates required fields, email, contact and control characters', () => {
  assert.equal(validateRegistration({ ...fields, name: '  Local Builder  ', email: 'TEST@example.invalid' }).name, 'Local Builder')
  for (const input of [null, [], { ...fields, name: '' }, { ...fields, email: 'bad' }, { ...fields, contact: '123456x' }, { ...fields, position: '=CEO\nother' }, { ...fields, company: 'x'.repeat(161) }]) assert.throws(() => validateRegistration(input))
})

test('durable storage deduplicates concurrent requests and survives reopening', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'eigi-registration-test-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const save = createRegistrationStore(directory)
  const ids = await Promise.all(Array.from({ length: 5 }, () => save(fields)))
  assert.equal(new Set(ids).size, 1)
  assert.equal(await createRegistrationStore(directory)(fields), ids[0])
  const files = await readdir(directory)
  assert.equal(files.length, 1)
  const file = join(directory, files[0])
  const record = JSON.parse(await readFile(file, 'utf8'))
  assert.equal(record.email, fields.email)
  assert.equal(record.event, 'eigi-singularity-club-2026-10-19')
  assert.equal((await stat(file)).mode & 0o777, 0o600)
})

async function fixture(t, options = {}) {
  const directory = await mkdtemp(join(tmpdir(), 'eigi-registration-http-'))
  const server = createRegistrationServer({ directory, origins: ['https://eigi.ai'], ...options })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(async () => { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); await rm(directory, { recursive: true, force: true }) })
  const url = `http://127.0.0.1:${server.address().port}/api/singularity-registrations`
  const post = (data, origin = 'https://eigi.ai') => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(data) })
  return { directory, url, post }
}

test('API saves all five fields, rejects invalid submissions and exposes no records', async t => {
  const { directory, url, post } = await fixture(t)
  assert.equal((await fetch(url)).status, 405)
  assert.equal((await post(fields, 'https://elsewhere.invalid')).status, 403)
  assert.equal((await post({ ...fields, email: 'bad' })).status, 400)
  assert.equal((await post({ ...fields, website: 'spam' })).status, 400)
  assert.equal((await post({ ...fields, name: 'x'.repeat(9000) })).status, 413)
  const result = await post(fields)
  assert.equal(result.status, 201)
  assert.equal(result.headers.get('cache-control'), 'no-store')
  const body = await result.json()
  assert.equal(body.registered, true)
  assert.equal(body.email, undefined)
  assert.equal((await (await post(fields)).json()).id, body.id)
  assert.equal((await readdir(directory)).filter(f => f.endsWith('.json')).length, 1)
})

test('storage failure never returns registration success', async t => {
  const parent = await mkdtemp(join(tmpdir(), 'eigi-registration-failure-'))
  t.after(() => rm(parent, { recursive: true, force: true }))
  const blocked = join(parent, 'file')
  await writeFile(blocked, 'not a directory')
  const { post } = await fixture(t, { directory: blocked })
  const response = await post(fields)
  assert.equal(response.status, 503)
  assert.equal((await response.json()).registered, undefined)
})

test('limits repeated requests without recording IP addresses', async t => {
  const { post, directory } = await fixture(t, { maxPerHour: 1 })
  assert.equal((await post(fields)).status, 201)
  const limited = await post(fields)
  assert.equal(limited.status, 429)
  assert.equal(limited.headers.get('retry-after'), '3600')
  const [file] = await readdir(directory)
  assert.equal((await readFile(join(directory, file), 'utf8')).includes('127.0.0.1'), false)
})
