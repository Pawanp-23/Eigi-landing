import { describe, expect, it } from 'vitest'
import * as climb from './climb.ts'
import * as careers from './careers.ts'
import * as cookbook from './cookbook.ts'
import * as people from './people.ts'
import * as site from './site.ts'
import * as stories from './stories.ts'
import { buddy } from './site.ts'

/** Every string in the page copy, wherever it's nested. */
function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(strings)
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings)
  return []
}

const copy = [climb, careers, cookbook, people, site, stories].flatMap(m => strings(Object.values(m)))

describe('page copy', () => {
  it('has copy to check', () => expect(copy.length).toBeGreaterThan(150))

  it('never uses em dashes (house style)', () => expect(copy.filter(s => s.includes('—'))).toEqual([]))

  it('has no leftover placeholders', () => expect(copy.filter(s => /lorem|TODO|TBD|xxx/i.test(s))).toEqual([]))

  it('names the community Gondia, never the old spelling', () => {
    expect(copy.filter(s => /khundia/i.test(s))).toEqual([])
    expect(copy.some(s => s.includes('Gondia'))).toBe(true)
  })
})

describe('Buddy links', () => {
  it('open WhatsApp with the message and a section tag already written', () => {
    const url = new URL(buddy('I want to start.', 'hero'))
    expect(url.origin).toBe('https://wa.me')
    expect(url.searchParams.get('text')).toBe('Hi Buddy, I want to start.\n\nref: hero')
  })
})
