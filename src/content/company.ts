/**
 * The facts about Eigi as a company, in one place: what it is, who it's for, the founders and how to reach us.
 * The site uses them, and the build turns them into what AI and search engines read first (the structured data,
 * the crawler fallback and llms.txt, see src/lib/aeo.ts), so the two never disagree. Plain data, no imports:
 * the build config reads this file too.
 */
export const COMPANY = {
  name: 'Eigi',
  url: 'https://eigi.ai',
  /** What it is, who it's for, what it does: the sentence answer engines should quote. */
  definition: 'Eigi gives founders and small teams AI teammates that do real work across operations, support, sales and admin, inside the tools they already use, set up by a forward-deployed engineer who stays to improve them.',
  audience: 'Founders from pre-seed to Series A, solo or with a team under ten, who want to stay lean. Non-technical founders and service businesses get the most from it.',
  email: 'buddy@eigi.ai',
  /** Buddy, our own Eigi, on WhatsApp */
  whatsapp: '918956086025',
  whatsappDisplay: '+91 89560 86025',
  logo: 'https://eigi.ai/apple-touch-icon.png',
}

/** The founders. */
export const FOUNDERS = [
  { name: 'Aman Khandelwal', role: 'Co-founder & CEO', line: 'Making AI useful for the people building something of their own.' },
  { name: 'Mrunmay Chichkhede', role: 'Co-founder & CTO', line: 'Building the real-time systems that turn that possibility into practice.' },
]

/** The pages search and answer engines should know about, with what each one is for. */
export const PAGES = [
  { path: '/', title: 'Home', about: 'What an Eigi is, the five layers it is built on, the four Eigis, how fast it moves, and security and control.' },
  { path: '/stories/', title: 'Success stories', about: 'Founders and businesses working with Eigi, and the Eigi story.' },
  { path: '/humans/', title: 'Humans at Eigi', about: 'The founders and the team of forward-deployed engineers (sherpas) behind Eigi.' },
  { path: '/fde/', title: 'Forward-deployed engineers', about: 'Eigi’s forward-deployed engineers, who turn complex workflows into AI systems that work in the real world.' },
  { path: '/careers/', title: 'Careers', about: 'Open roles: GTM Intern, Sherpa (AI forward-deployed engineer) and Sensei (FDE engineering lead).' },
  { path: '/download/', title: 'Download the desktop app', about: 'Eigi for macOS, Windows and Ubuntu: the whole of Eigi in one app on your own machine, with your files, your terminal and the apps you already use.' },
  { path: '/privacy-policy', title: 'Privacy policy', about: '' },
  { path: '/terms-of-service', title: 'Terms of service', about: '' },
  { path: '/data-deletion', title: 'Data deletion', about: '' },
]

/** Eigi's own profiles, as the footer's Follow column lists them. */
export const SOCIAL = [
  { name: 'LinkedIn', url: 'https://www.linkedin.com/company/eigi-ai/', short: '/li' },
  { name: 'X', url: 'https://x.com/eigiai', short: '/x', handle: '@eigiai' },
  { name: 'Instagram', url: 'https://www.instagram.com/eigi.ai/', short: '/ig' },
  { name: 'YouTube', url: 'https://www.youtube.com/@Eigi_AI', short: '/yt' },
]
