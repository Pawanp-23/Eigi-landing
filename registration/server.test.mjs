import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import { createRegistrationServer, validateRegistration } from './server.mjs'
const fields = { name: 'Local Test Builder', contact: '+91 90000 00000', email: 'test@example.invalid', company: 'Fictional Test Company', position: 'Founder' }

test('validates required fields, email, contact and control characters', () => {
  assert.equal(validateRegistration({ ...fields, name: '  Local Builder  ', email: 'TEST@example.invalid' }).name, 'Local Builder')
  for (const input of [null, [], { ...fields, name: '' }, { ...fields, email: 'bad' }, { ...fields, contact: '123456x' }, { ...fields, position: '=CEO\nother' }, { ...fields, company: 'x'.repeat(161) }]) assert.throws(() => validateRegistration(input))
})
async function fixture(t, options = {}) {
  const records = new Map()
  const registrations = { healthy: async () => true, save: async fields => {
    if (!records.has(fields.email)) records.set(fields.email, { id: randomUUID(), ...fields })
    return records.get(fields.email).id
  } }
  const server = createRegistrationServer({ registrations, origins: ['https://eigi.ai'], ...options })
  server.listen(0, '127.0.0.1'); await once(server, 'listening')
  t.after(async () => { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)) })
  const base = `http://127.0.0.1:${server.address().port}`
  const url = base + '/api/singularity-registrations'
  const post = (data, origin = 'https://eigi.ai') => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(data) })
  return { base, url, post, records }
}
test('API saves all fields, rejects invalid submissions and exposes no records', async t => {
  const { url, post, records } = await fixture(t)
  assert.equal((await fetch(url)).status, 405)
  assert.equal((await post(fields, 'https://elsewhere.invalid')).status, 403)
  assert.equal((await post({ ...fields, email: 'bad' })).status, 400)
  assert.equal((await post({ ...fields, website: 'spam' })).status, 400)
  assert.equal((await post({ ...fields, name: 'x'.repeat(9000) })).status, 413)
  const response = await post(fields)
  assert.equal(response.status, 201); assert.equal(response.headers.get('cache-control'), 'no-store')
  const body = await response.json()
  assert.equal(body.registered, true); assert.equal(body.email, undefined)
  assert.equal((await (await post(fields)).json()).id, body.id)
  assert.equal(records.size, 1)
  for (const key of Object.keys(fields)) assert.equal(records.get(fields.email)[key], fields[key])
})
test('database failure never returns success and readiness fails', async t => {
  const { post, base } = await fixture(t, { registrations: { save: async () => { throw new Error('DB unavailable') }, healthy: async () => { throw new Error('DB unavailable') } } })
  const response = await post(fields)
  assert.equal(response.status, 503); assert.equal((await response.json()).registered, undefined)
  assert.equal((await fetch(base + '/health')).status, 503)
})
test('limits repeated requests without recording IP addresses', async t => {
  const { post, records } = await fixture(t, { maxPerHour: 1 })
  assert.equal((await post(fields)).status, 201)
  const response = await post(fields)
  assert.equal(response.status, 429); assert.equal(response.headers.get('retry-after'), '3600')
  assert.equal(JSON.stringify([...records.values()]).includes('127.0.0.1'), false)
})
test('missing registration storage never acknowledges a signup', async t => {
  const { post } = await fixture(t, { registrations: undefined })
  assert.equal((await post(fields)).status, 503)
})
