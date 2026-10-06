import Busboy from 'busboy'
import { Binary, MongoClient } from 'mongodb'
import { createHash } from 'node:crypto'

export const MAX_RESUME = 5 * 1024 * 1024
export const ROLES = ['gtm-intern', 'sherpa-fde', 'sensei-fde']
export class InputError extends Error { constructor(message, status = 400) { super(message); this.status = status } }

export function validateApplication(input, resume) {
  const fields = {}
  for (const [key, max] of Object.entries({ name: 120, email: 254, contact: 30 })) {
    if (typeof input[key] !== 'string' || !input[key].trim() || input[key].trim().length > max || /[\x00-\x1f\x7f]/.test(input[key])) throw new InputError('Please check your name, email, and contact number.')
    fields[key] = input[key].trim()
  }
  fields.email = fields.email.toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) throw new InputError('Please enter a valid email address.')
  if (!/^[+\d ()\-.]{7,30}$/.test(fields.contact) || fields.contact.replace(/\D/g, '').length < 7) throw new InputError('Please enter a valid contact number, including your country code.')
  if (!ROLES.includes(input.role)) throw new InputError('Please select an open role.')
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.requestId || '')) throw new InputError('Please refresh the page and try again.')
  if (input.website) throw new InputError('Please check your application details.')
  if (!resume || !Buffer.isBuffer(resume.data) || !resume.data.length) throw new InputError('Please upload your résumé as a PDF.')
  if (resume.data.length > MAX_RESUME) throw new InputError('Your résumé must be 5 MB or smaller.', 413)
  if (!/\.pdf$/i.test(resume.filename) || resume.mimeType !== 'application/pdf' || !resume.data.subarray(0, 5).equals(Buffer.from('%PDF-')) || !resume.data.subarray(-1024).includes(Buffer.from('%%EOF'))) throw new InputError('Please upload a valid PDF résumé.')
  const filename = resume.filename.replace(/[^a-zA-Z0-9._ -]/g, '_').slice(-180)
  return { ...fields, role: input.role, requestId: input.requestId, resume: { filename, data: resume.data, contentType: 'application/pdf', size: resume.data.length, sha256: createHash('sha256').update(resume.data).digest('hex') } }
}

export function readApplication(req) {
  return new Promise((resolve, reject) => {
    let parser
    try { parser = Busboy({ headers: req.headers, limits: { fileSize: MAX_RESUME, files: 1, fields: 7, fieldSize: 512, parts: 8 } }) }
    catch { return reject(new InputError('Please submit the application form with a PDF résumé.', 415)) }
    const fields = {}
    let resume, failure, size = 0
    const fail = error => { failure ||= error }
    req.on('data', chunk => { size += chunk.length; if (size > MAX_RESUME + 16384) { fail(new InputError('Your résumé must be 5 MB or smaller.', 413)); req.unpipe(parser); parser.destroy(); req.resume(); reject(failure) } })
    parser.on('field', (name, value, info) => {
      if (!['name', 'email', 'contact', 'role', 'requestId', 'website'].includes(name) || Object.hasOwn(fields, name) || info.valueTruncated) fail(new InputError('Please check your application details.'))
      else fields[name] = value
    })
    parser.on('file', (name, file, info) => {
      if (name !== 'resume' || resume) fail(new InputError('Please upload one PDF résumé.'))
      const chunks = []
      file.on('limit', () => fail(new InputError('Your résumé must be 5 MB or smaller.', 413)))
      file.on('data', chunk => chunks.push(chunk))
      file.on('end', () => { resume = { filename: info.filename || '', mimeType: info.mimeType, data: Buffer.concat(chunks) } })
      file.on('error', () => fail(new InputError('The résumé upload was interrupted. Please try again.')))
    })
    for (const event of ['filesLimit', 'fieldsLimit', 'partsLimit']) parser.on(event, () => fail(new InputError('Please upload one résumé and complete the form.')))
    parser.on('error', () => reject(failure || new InputError('The upload could not be read. Please try again.')))
    req.on('aborted', () => { parser.destroy(); reject(new InputError('The upload was interrupted.')) })
    parser.on('close', () => {
      if (failure) return reject(failure)
      try { resolve(validateApplication(fields, resume)) } catch (error) { reject(error) }
    })
    req.pipe(parser)
  })
}

/** A single MongoDB document atomically stores applicant details and the PDF. */
export function createApplicationStore({ uri, database, collection = 'career_applications' }) {
  if (!uri || !database) throw new Error('Application database configuration is required')
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000, connectTimeoutMS: 5000, socketTimeoutMS: 15000, maxPoolSize: 8, retryWrites: true, appName: 'eigi-landing-hiring' })
  const db = client.db(database)
  const records = db.collection(collection, { writeConcern: { w: 'majority', wtimeoutMS: 10000 } })
  return {
    async healthy() { await db.command({ ping: 1 }); return true },
    async save(application) {
      const { requestId, resume, ...fields } = application
      const fingerprint = createHash('sha256').update(JSON.stringify(fields) + resume.sha256).digest('hex')
      try {
        await records.insertOne({ _id: requestId, submittedAt: new Date(), status: 'new', source: 'eigi.ai/careers', ...fields, fingerprint, resume: { ...resume, data: new Binary(resume.data) } })
      } catch (error) {
        if (error.code !== 11000) throw error
        const existing = await records.findOne({ _id: requestId }, { projection: { fingerprint: 1 } })
        if (existing?.fingerprint !== fingerprint) throw new InputError('This application changed after submission. Please reload before submitting a new application.', 409)
      }
      return requestId
    },
    async close() { await client.close() },
  }
}
