import type { Activity } from '../components/brand/SherpieScene.tsx'

/** The founders. */
export const FOUNDERS = [
  { name: 'Aman Khandelwal', role: 'Co-founder & CEO', line: 'Making AI useful for the people building something of their own.' },
  { name: 'Mrunmay Chichkhede', role: 'Co-founder & CTO', line: 'Building the real-time systems that turn that possibility into practice.' },
]

export type Team = 'fde' | 'eigi'

/**
 * The tribe deck on the Humans page: everyone at Eigi, our FDE Sherpas and the Eigi team.
 * Add a person here, and drop their photo in src/assets/team/ named after them in lower case with dashes
 * (Riya Sharma -> riya-sharma.webp, .jpg or .png). Until a photo or a name arrives, the card shows an empty frame.
 * The back of the card shows their speciality, what to ask them about, and their Sherpie doing their thing
 * (activity: coffee, call, football, bike, elder, laptop, music or gaming).
 */
export interface Teammate { name?: string; role: string; team: Team; activity: Activity; speciality?: string; askMe?: string }

export const TRIBE: Teammate[] = [
  { role: 'Sherpa · FDE', team: 'fde', activity: 'call' },
  { role: 'Sherpa · FDE', team: 'fde', activity: 'coffee' },
  { role: 'Product & design', team: 'eigi', activity: 'music' },
  { role: 'Sherpa · FDE', team: 'fde', activity: 'football' },
  { role: 'Growth', team: 'eigi', activity: 'bike' },
  { role: 'Sherpa · FDE', team: 'fde', activity: 'laptop' },
  { role: 'Engineering', team: 'eigi', activity: 'gaming' },
  { role: 'Sensei · FDE lead', team: 'fde', activity: 'elder' },
]

/** The caption under each teammate's Sherpie scene. */
export const ACTIVITY_LABEL: Record<Activity, string> = {
  coffee: 'Runs on coffee',
  call: 'Always on a call',
  football: 'Sunday footballer',
  bike: 'Rides in on two wheels',
  elder: 'The wise one',
  laptop: 'Ships at midnight',
  music: 'Codes to lo-fi',
  gaming: 'One more game',
}

export const TEAM_LABEL: Record<Team, string> = { fde: 'FDE', eigi: 'Eigi team' }

/** The filter chips over the ribbon. */
export const TRIBE_FILTERS = [{ id: 'all', label: 'All' }, { id: 'fde', label: 'FDE' }, { id: 'eigi', label: 'Eigi team' }] as const
