import type { Activity } from '../components/brand/SherpieScene.tsx'

/** The founders. */
export const FOUNDERS = [
  { name: 'Aman Khandelwal', role: 'Co-founder & CEO', line: 'Making AI useful for the people building something of their own.' },
  { name: 'Mrunmay Chichkhede', role: 'Co-founder & CTO', line: 'Building the real-time systems that turn that possibility into practice.' },
]

export type Team = 'sherpa' | 'sensei'

/**
 * The tribe deck on the Humans page: everyone at Eigi, our FDE Sherpas and the Eigi team.
 * Photos live in src/assets/team/ (4:5 portraits, webp). `photo` is the file name without the extension; when it's
 * left out, the name in lower case with dashes is used (Riya Sharma -> riya-sharma.webp). No photo: an empty frame.
 * The front shows the photo, role and a one-line hook; the back shows their Sherpie doing their thing (activity:
 * coffee, call, football, sleepy, research, paint, elder, laptop, music or gaming), their profile as JSON and a 'Say hi' link.
 */
export interface Teammate {
  name?: string; role: string; team: Team; activity: Activity
  /** the file in assets/team, without the extension */
  photo?: string
  /** one playful line on the front of the card */
  hook?: string
  /** a little sticker on the photo (e.g. 'Made this page') */
  badge?: string
  /** the JSON on the back of the card: defaults to 'always on' and 'coffee' */
  status?: string; bloodType?: string
  /** where 'Say hi' goes: their email (mailto:) or LinkedIn; defaults to buddy@eigi.ai */
  hello?: string
}

/* 'Say hi' links still to come; hooks are drafts to confirm with each teammate. */
export const TRIBE: Teammate[] = [
  { name: 'Yash Pagade', role: 'Operations', team: 'sherpa', activity: 'running', status: 'running 24/7', hook: 'Blazer on, chaos off.' },
  { name: 'Rashmin Chaudhari', role: 'Chief of Staff', team: 'sherpa', activity: 'yap', status: 'still talking', hook: 'Keeps the tribe moving. Knows where everything is.' },
  { name: 'Sanket Rautel', role: 'Senior FDE', team: 'sherpa', activity: 'call', status: 'always on call', hook: 'Debugs best with an ocean view.' },
  { name: 'Aryan Seth', role: 'FDE', team: 'sherpa', activity: 'gaming', hook: 'The future’s so bright, he ships in shades.' },
  { name: 'Aarsh Mishra', role: 'Senior FDE', team: 'sherpa', activity: 'music', hook: 'Calm voice, clean deploys, zero panic.' },
  { name: 'Devansh Palaspure', role: 'FDE', team: 'sherpa', activity: 'blocks', hook: 'Spotted at every hackathon worth going to.' },
  { name: 'Rushi Daulatkar', role: 'Research', team: 'sherpa', activity: 'research', hook: 'Most likely to read the paper. All of it.' },
  { name: 'Niraj Jaitgude', role: 'Research', team: 'sherpa', activity: 'research', hook: 'Asks why until the answer holds.' },
  { name: 'Joe Francis', role: 'Marketing', team: 'sherpa', activity: 'football', hook: 'Smile first, then the story.' },
  { name: 'Pawan Patil', role: 'FDE', team: 'sherpa', activity: 'paint', badge: 'Made this page', status: 'shipping vibes', bloodType: 'cold brew', hook: 'Built this page. Taught Sherpie to jump. Still not done.' },
  { name: 'Chaitanya Pawar', role: 'FDE', team: 'sherpa', activity: 'cricket', hook: 'Arms crossed, problem solved.' },
  { name: 'Sanchal Dongre', role: 'FDE', team: 'sherpa', activity: 'coffee', hook: 'Suit on, systems up.' },
  { name: 'Rachit Khandelwal', role: 'Advisor', team: 'sensei', activity: 'elder', hook: 'The calm voice behind the big calls.' },
]

/** The caption under each teammate's Sherpie scene. */
export const ACTIVITY_LABEL: Record<Activity, string> = {
  coffee: 'Runs on coffee',
  call: 'Always on a call',
  football: 'Sunday footballer',
  sleepy: 'Chill guy, elite napper',
  research: 'The research duo',
  lab: 'Runs the experiment',
  paint: 'Paints in pixels',
  cricket: 'Weekend cricketer',
  elder: 'The wise one',
  laptop: 'Ships at midnight',
  blocks: 'The Midnight Architect',
  running: 'Running 24/7',
  yap: 'Yaps a lot!',
  music: 'Codes to lo-fi',
  gaming: 'One more game',
}

export const TEAM_LABEL: Record<Team, string> = { sherpa: 'Sherpa', sensei: 'Sensei' }

/** Each teammate's colour, in deck order: their tag, the highlight on their role, their card's tint and shadow. */
/* all deep enough for white text on the tag (4.7:1 or more), except Pawan's yellow, which takes ink text */
export const TRIBE_COLORS = ['#27744f', '#3a62c2', '#c0442c', '#6b3a80', '#1f6b72', '#a83f68', '#8a5520', '#4a6fcf', '#e2a630', '#3f8f6b', '#2e5f86', '#7a4e2d', '#17211f']

/** What Sherpie shouts when you tap him for a trick. */
export const TRICK_LINES = ['Goal! ⚽', 'Nutmeg!', 'Keepy-uppy 100!', 'Pass it to the team!', 'Say hi to the tribe!', 'Top bins!']

/** The filter chips over the deck. */
export const TRIBE_FILTERS = [{ id: 'all', label: 'All' }, { id: 'sherpa', label: 'Sherpas' }, { id: 'sensei', label: 'Sensei' }] as const
