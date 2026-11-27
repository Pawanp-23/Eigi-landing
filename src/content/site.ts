/*
 * Site-wide facts: the Eigi roles and their colours, outside links, and the WhatsApp link to Buddy.
 * All copy comes from Rashmin's Eigi landing (rashcasm/Eigi-landing). No em dashes, by house rule.
 */
import { COMPANY } from './company.ts'

export type Role = 'ops' | 'support' | 'sales' | 'finance'

/** One colour per Eigi role, from the Summit palette. */
export const ROLES: Record<Role, { name: string; short: string; mark: string; color: string; tint: string }> = {
  ops: { name: 'Operations Eigi', short: 'Ops', mark: '⚙', color: 'var(--green)', tint: 'var(--green-t)' },
  support: { name: 'Support Eigi', short: 'Support', mark: '?', color: 'var(--blue)', tint: 'var(--blue-t)' },
  sales: { name: 'Sales Eigi', short: 'Sales', mark: '↗', color: 'var(--red)', tint: 'var(--red-t)' },
  finance: { name: 'Finance & admin Eigi', short: 'Finance', mark: '$', color: 'var(--yellow)', tint: 'var(--yellow-t)' },
}
export const ROLE_ORDER: readonly Role[] = ['ops', 'support', 'sales', 'finance']

/** The Eigi app: where a customer signs in. Its own URL can be overridden without moving the Studio link. */
const STUDIO = import.meta.env.VITE_APP_STUDIO_BASE_URL || 'https://studio.eigi.ai/'

export const LINKS = {
  studio: STUDIO,
  login: import.meta.env.VITE_APP_LOGIN_URL || STUDIO,
  docs: 'https://docs.eigi.ai/',
  /** the desktop app's downloads, published by the release job in the eigi-agent repository */
  downloads: 'https://downloads.eigi.ai/desktop/',
  /** our forward-deployed engineers, the sherpas, on their own site */
  fde: '/fde/',   // Our engineers: one of this site's own pages
  email: 'mailto:buddy@eigi.ai',
  /** the community: hear what we are building, talk to the engineers */
  discord: 'https://discord.gg/pGv4brSnke',
  /** the Eigi extension for Chrome, on the Chrome Web Store */
  chrome: 'https://chromewebstore.google.com/detail/eigi/fkddjdeohepbcdhapflholpobpbnohfg',
}

/** The pages a link can mark as current. */
export type Page = 'home' | 'stories' | 'humans' | 'careers' | 'cookbook' | 'not-found'

/** The site's map, shared by the menu and the footer so the two never drift apart. */
export const SITE_NAV = {
  /** the home page's chapters, in the order you scroll through them */
  explore: [
    { href: '#about', label: 'About Eigi' },
    { href: '#layers', label: 'How it is built' },
    { href: '#system', label: 'How it fits together' },
    { href: '#slack', label: 'See it work' },
    { href: '#build', label: 'Build with Eigi' },
    { href: '#security', label: 'Security and control' },
  ] as { href: string; label: string; wide?: boolean }[],
  company: [
    { href: '/stories/', label: 'Success stories', page: 'stories' },
    { href: '/cookbook/', label: 'Founder cookbook', page: 'cookbook' },
    { href: '/humans/', label: 'Humans at Eigi', page: 'humans' },
    { href: '/careers/', label: 'We are hiring', page: 'careers' },
  ] as { href: string; label: string; page: Page }[],
  /** served by the main eigi.ai site */
  legal: [
    { href: '/privacy-policy', label: 'Privacy policy' },
    { href: '/terms-of-service', label: 'Terms of service' },
    { href: '/data-deletion', label: 'Data deletion' },
  ],
}

const BUDDY_NUMBER = COMPANY.whatsapp
/** A wa.me link that opens a chat with Buddy, first message already typed. */
export const buddy = (text: string, ref = 'play') =>
  `https://wa.me/${BUDDY_NUMBER}?text=${encodeURIComponent(`Hi Buddy, ${text}\n\nref: ${ref}`)}`

/**
 * What the desktop release job publishes about the latest release: the version, link, size and checksum of
 * every build that is out. The page reads it in the browser, so nothing about a release is baked into a build
 * of this site.
 */
export const FEED_URL = import.meta.env.VITE_DESKTOP_FEED_URL || `${LINKS.downloads}stable/latest.json`
