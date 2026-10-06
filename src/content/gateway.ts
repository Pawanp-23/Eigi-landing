/**
 * What Eigi is: three parts, drawn as three bodies in a field of contour lines, that come together as you scroll
 * until they meet in a single point.
 * Each part on its own falls short (from "what you've probably tried"); all three as one is the gateway.
 */
export const GATEWAY = {
  eyebrow: 'What Eigi is',
  title: ['Three parts,', 'one point.'],
  lede: 'You, the engineers who set it up, and the Eigis who do the work. Keep scrolling and watch them become one.',
  parts: [
    { id: 'you', title: 'You', note: 'Your judgment. The final say.', alone: 'Just you, doing ten jobs.' },
    { id: 'sherpa', title: 'Forward-deployed engineers', note: 'Your sherpas. They set it up and stay.', alone: 'Consultants, at enterprise pace.' },
    { id: 'eigi', title: 'Your Eigis', note: 'AI teammates that do the work.', alone: 'A subscription and a blank chat box.' },
  ],
  steps: [
    { label: 'Apart', text: 'On its own, each one falls short.' },
    { label: 'Together', text: 'Any two still leave a gap: advice without hands, or tools without a plan.' },
    { label: 'As one', text: 'All three, working as one.' },
    { label: 'Singularity', text: 'One point, where an idea turns into work that’s done.' },
  ],
  final: { title: 'Gateway to singularity.', sub: 'Your business, AI-first.', cta: 'Talk to Buddy', text: 'I want my business to be AI-first. Where do we start?', ref: 'gateway' },
  vision: 'Our vision of singularity: the distance between an idea and making it happen gets smaller, every day.',
  stats: [
    { figure: '<20%', claim: 'of US businesses with four or fewer employees use AI.', source: 'US Census Bureau, BTOS, May 2026', href: 'https://www.census.gov/library/stories/2026/05/ai-use-businesses.html' },
    { figure: '67%', claim: 'of AI projects bought from specialist partners succeeded.', source: 'MIT NANDA, The GenAI Divide, 2025', href: 'https://fortune.com/2025/08/18/mit-report-95-percent-generative-ai-pilots-at-companies-failing-cfo/' },
  ],
}
