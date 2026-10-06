import { createServer } from 'node:http'
import { createHash, randomUUID } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { createApplicationStore, readApplication, InputError } from './applications.mjs'

import { createRegistrationDatabaseStore, validateRegistration } from './registrations.mjs'
export { validateRegistration } from './registrations.mjs'

export function createRegistrationServer({ origins, maxPerHour = 30, applications, registrations }) {
  const requests = new Map()
  let activeUploads = 0
  const seed = randomUUID()
  const cleanup = setInterval(() => { for (const [key, value] of requests) if (value.expires <= Date.now()) requests.delete(key) }, 60000)
  cleanup.unref()
  const server = createServer(async (req, res) => {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    const reply = (status, body) => { res.writeHead(status); res.end(JSON.stringify(body)) }
    if (req.url === '/health' && req.method === 'GET') {
      try { if (applications) await applications.healthy(); if (registrations) await registrations.healthy(); return reply(200, { healthy: true, applications: Boolean(applications), registrations: Boolean(registrations) }) }
      catch { return reply(503, { healthy: false }) }
    }
    const applying = req.url === '/api/career-applications'
    if (!applying && req.url !== '/api/singularity-registrations') return reply(404, { error: 'Not found' })
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return reply(405, { error: 'Method not allowed' }) }
    if (!origins.includes(req.headers.origin)) return reply(403, { error: 'Please register from the Eigi website.' })
    if (!applying && !/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return reply(415, { error: 'Expected JSON' })
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',')[0].trim()
    const key = createHash('sha256').update(seed + ip).digest('hex')
    const now = Date.now()
    const bucket = requests.get(key)
    if (bucket && bucket.expires > now && bucket.count >= maxPerHour) { res.setHeader('Retry-After', '3600'); return reply(429, { error: 'Too many attempts. Please try again later.' }) }
    if (requests.size >= 10000 && !bucket) return reply(503, { error: 'Please try again shortly.' })
    requests.set(key, bucket && bucket.expires > now ? { ...bucket, count: bucket.count + 1 } : { count: 1, expires: now + 3600000 })
    if (applying) {
      if (!applications) return reply(503, { error: 'Applications are temporarily unavailable. Please try again.' })
      if (activeUploads >= 8) return reply(503, { error: 'Please try again shortly.' })
      activeUploads++
      try {
        const application = await readApplication(req)
        const id = await applications.save(application)
        return reply(201, { applied: true, id })
      } catch (error) {
        if (error instanceof InputError) return reply(error.status, { error: error.message })
        console.error('Application could not be saved')
        return reply(503, { error: 'Your application could not be saved. Please try again.' })
      } finally { activeUploads-- }
    }
    req.setEncoding('utf8')
    let raw = ''
    try {
      for await (const chunk of req) {
        raw += chunk
        if (Buffer.byteLength(raw) > 8192) return reply(413, { error: 'Registration is too large.' })
      }
      let input
      try { input = JSON.parse(raw) } catch { return reply(400, { error: 'Please check your registration details.' }) }
      if (input?.website) return reply(400, { error: 'Please check your registration details.' })
      let fields
      try { fields = validateRegistration(input) } catch (error) { return reply(400, { error: error.message }) }
      if (!registrations) return reply(503, { error: 'Registration could not be saved. Please try again.' })
      const id = await registrations.save(fields)
      return reply(201, { registered: true, id })
    } catch {
      // Never log submitted personal details or claim success after a storage failure.
      console.error('Registration request failed')
      if (!res.headersSent && !res.destroyed) return reply(503, { error: 'Registration could not be saved. Please try again.' })
    }
  })
  server.requestTimeout = 60000
  server.headersTimeout = 10000
  server.on('close', () => clearInterval(cleanup))
  return server
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = createRegistrationServer({
    applications: createApplicationStore({ uri: process.env.MONGODB_URL, database: process.env.DATABASE_NAME }),
    registrations: createRegistrationDatabaseStore({ uri: process.env.MONGODB_URL, database: process.env.DATABASE_NAME }),
    origins: (process.env.REGISTRATION_ORIGINS || 'https://eigi.ai,https://www.eigi.ai').split(',').map(x => x.trim()),
  })
  server.on('error', () => { console.error('Registration service failed'); process.exit(1) })
  server.listen(3001, '127.0.0.1')
}
