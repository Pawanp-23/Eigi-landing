/**
 * The shared shape for the three legal pages (Privacy Policy, Terms of Service, Data Deletion). The text in each
 * content file is Eigi's actual policy, read from the Agent360 repo's legal pages and carried over verbatim: this
 * is a binding document, not marketing copy, so wording is not rewritten in Eigi's voice.
 *
 * Inline text supports a small markdown-lite syntax: **bold** and [label](href). A bare mailto is written as a
 * link, e.g. [buddy@eigi.ai](mailto:buddy@eigi.ai).
 */
export type LegalBlock =
  | { kind: 'p'; text: string }
  | { kind: 'h'; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'note'; title?: string; text: string }
  | { kind: 'warn'; title?: string; text: string }

export type LegalSection = { id: string; title: string; blocks: LegalBlock[] }

export type LegalDoc = {
  path: string
  title: string
  effective: string
  modified: string
  /** paragraphs shown above the table of contents */
  intro: string[]
  /** shown as a warning banner right under the title, before the intro (Terms only) */
  notice?: string
  sections: LegalSection[]
}

export const p = (text: string): LegalBlock => ({ kind: 'p', text })
export const h = (text: string): LegalBlock => ({ kind: 'h', text })
export const ul = (items: string[]): LegalBlock => ({ kind: 'ul', items })
export const note = (text: string, title?: string): LegalBlock => ({ kind: 'note', text, title })
export const warn = (text: string, title?: string): LegalBlock => ({ kind: 'warn', text, title })
