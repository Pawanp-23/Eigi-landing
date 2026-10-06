import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

const directory = process.env.REGISTRATION_DIR || '/var/lib/eigi/singularity-registrations'
const columns = ['registeredAt', 'name', 'contact', 'email', 'company', 'position']
// Prevent submitted values being interpreted as spreadsheet formulas.
const cell = value => '"' + String(value ?? '').replace(/^[=+@\-\t\r]/, "'$&").replaceAll('"', '""') + '"'
const records = []
for (const file of await readdir(directory)) if (/^[a-f0-9]{64}\.json$/.test(file)) records.push(JSON.parse(await readFile(join(directory, file), 'utf8')))
records.sort((a, b) => a.registeredAt.localeCompare(b.registeredAt))
console.log(columns.join(','))
for (const record of records) console.log(columns.map(key => cell(record[key])).join(','))
