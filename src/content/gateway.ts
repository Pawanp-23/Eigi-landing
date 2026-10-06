/**
 * What Eigi is, as a comic page: three panels switch on one by one (you, the sherpas, your Eigis),
 * then all three join in the fourth, the gateway to singularity.
 */
export const GATEWAY = {
  eyebrow: 'What Eigi is',
  title: ['It takes', 'all three.'],
  parts: [
    {
      id: 'you', n: '01', title: 'You', color: 'var(--red)', tint: 'var(--red-t)',
      body: 'Your judgment and the final say. Nothing goes out in your name until you approve it.',
    },
    {
      id: 'sherpa', n: '02', title: 'The sherpas', color: 'var(--green)', tint: 'var(--green-t)',
      body: 'Forward-deployed engineers who learn how you work, set your Eigis up, and stay.',
    },
    {
      id: 'eigi', n: '03', title: 'Your Eigis', color: 'var(--blue)', tint: 'var(--blue-t)',
      body: 'AI teammates that do the work, inside the tools you already use.',
    },
  ],
  gateway: {
    n: '04', title: 'Gateway to singularity', sub: 'Your business, AI-first.',
    cta: 'Talk to Buddy', text: 'I want my business to be AI-first. Where do we start?', ref: 'gateway',
  },
  /** What the speech bubbles say at each step: nothing on yet, then each part, then all three. */
  bubbles: [
    ['Three parts…', 'scroll to meet them'],
    ['First, you.', ''],
    ['+ the sherpas.', ''],
    ['+ your Eigis.', ''],
    ['All three, as one…', '…it’s the gateway!!!'],
  ],
  approval: { draft: 'Eigi drafted 6 payment reminders', approve: 'Approve', edit: 'Edit' },
  setup: ['Map how you work', 'First Eigi goes live', 'Tune it every week'],
  done: ['Replied to 14 new leads', 'Chased 6 unpaid invoices', 'Booked tomorrow’s calls'],
  hint: 'Scroll to assemble',
  vision: 'Our vision of singularity: the distance between an idea and making it happen gets smaller, every day.',
  stats: [
    { figure: '<20%', claim: 'of US businesses with four or fewer employees use AI.', source: 'US Census Bureau, BTOS, May 2026', href: 'https://www.census.gov/library/stories/2026/05/ai-use-businesses.html' },
    { figure: '67%', claim: 'of AI projects bought from specialist partners succeeded.', source: 'MIT NANDA, The GenAI Divide, 2025', href: 'https://fortune.com/2025/08/18/mit-report-95-percent-generative-ai-pilots-at-companies-failing-cfo/' },
  ],
}
