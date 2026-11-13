/** The founders (kept with the company facts). */
export { FOUNDERS } from './company.ts'

export type Team = 'sherpa' | 'sensei'

/**
 * Everyone at Eigi on the Humans page: our FDE Sherpas and the Eigi team.
 * Photos live in src/assets/team/ (4:5 portraits, webp). `photo` is the file name without the extension; when it's
 * left out, the name in lower case with dashes is used (Riya Sharma -> riya-sharma.webp).
 */
export interface Teammate {
  name: string; role: string; team: Team
  /** the file in assets/team, without the extension */
  photo?: string
  /** one line under their name */
  hook?: string
}

export const TRIBE: Teammate[] = [
  { name: 'Yash Pagade', role: 'Operations', team: 'sherpa', hook: 'Blazer on, chaos off.' },
  { name: 'Rashmin Chaudhari', role: 'Chief of Staff', team: 'sherpa', hook: 'Keeps the tribe moving. Knows where everything is.' },
  { name: 'Sanket Rautel', role: 'Senior FDE', team: 'sherpa', hook: 'Debugs best with an ocean view.' },
  { name: 'Aryan Seth', role: 'FDE', team: 'sherpa', hook: 'The future’s so bright, he ships in shades.' },
  { name: 'Aarsh Mishra', role: 'Senior FDE', team: 'sherpa', hook: 'Calm voice, clean deploys, zero panic.' },
  { name: 'Devansh Palaspure', role: 'FDE', team: 'sherpa', hook: 'Spotted at every hackathon worth going to.' },
  { name: 'Rushi Daulatkar', role: 'Research', team: 'sherpa', hook: 'Most likely to read the paper. All of it.' },
  { name: 'Niraj Jaitgude', role: 'Research', team: 'sherpa', hook: 'Asks why until the answer holds.' },
  { name: 'Joe Francis', role: 'Marketing', team: 'sherpa', hook: 'Smile first, then the story.' },
  { name: 'Pawan Patil', role: 'FDE', team: 'sherpa', hook: 'Built this page. Still not done.' },
  { name: 'Chaitanya Pawar', role: 'FDE', team: 'sherpa', hook: 'Arms crossed, problem solved.' },
  { name: 'Sanchal Dongre', role: 'FDE', team: 'sherpa', hook: 'Suit on, systems up.' },
  { name: 'Rachit Khandelwal', role: 'Advisor', team: 'sensei', hook: 'The calm voice behind the big calls.' },
]
