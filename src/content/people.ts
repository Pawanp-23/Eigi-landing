import type { Activity } from '../components/brand/SherpieScene.tsx'

/** The founders. */
export const FOUNDERS = [
  { name: 'Aman Khandelwal', role: 'Co-founder & CEO', line: 'Making AI useful for the people building something of their own.' },
  { name: 'Mrunmay Chichkhede', role: 'Co-founder & CTO', line: 'Building the real-time systems that turn that possibility into practice.' },
]

export type Team = 'fde' | 'eigi'

/**
 * The tribe deck on the Humans page: everyone at Eigi, our FDE Sherpas and the Eigi team.
 * Photos live in src/assets/team/ (4:5 portraits, webp). `photo` is the file name without the extension; when it's
 * left out, the name in lower case with dashes is used (Riya Sharma -> riya-sharma.webp). No photo: an empty frame.
 * The front shows the photo, role and a one-line hook; the back shows their Sherpie doing their thing (activity:
 * coffee, call, football, sleepy, elder, laptop, music or gaming), speciality, tools and a 'Say hi' link.
 */
export interface Teammate {
  name?: string; role: string; team: Team; activity: Activity
  /** the file in assets/team, without the extension */
  photo?: string
  /** one playful line on the front of the card */
  hook?: string
  speciality?: string; askMe?: string
  /** up to three tools they reach for first */
  tools?: string[]
  /** where 'Say hi' goes: their email (mailto:) or LinkedIn; defaults to buddy@eigi.ai */
  hello?: string
}

/* Names, specialities and tools still to come; hooks are drafts to confirm with each teammate. */
export const TRIBE: Teammate[] = [
  { role: 'Chief of Staff', team: 'eigi', activity: 'coffee', photo: 'chief-of-staff', hook: 'Keeps the tribe moving. Knows where everything is.' },
  { role: 'Sherpa · FDE', team: 'fde', activity: 'call', photo: 'fde-1', hook: 'Blazer on, bugs off.' },
  { role: 'Sherpa · FDE', team: 'fde', activity: 'sleepy', photo: 'fde-2', hook: 'Debugs best with an ocean view.' },
  { role: 'Sherpa · FDE', team: 'fde', activity: 'gaming', photo: 'fde-3', hook: 'The future’s so bright, he ships in shades.' },
  { role: 'Sherpa · FDE', team: 'fde', activity: 'laptop', photo: 'fde-4', hook: 'Spotted at every hackathon worth going to.' },
  { role: 'Sherpa · FDE', team: 'fde', activity: 'football', photo: 'fde-5', hook: 'Smile first, then the fix.' },
  { role: 'Sherpa · FDE', team: 'fde', activity: 'elder', photo: 'fde-6', hook: 'Most likely to read the docs. All of them.' },
  { role: 'Sherpa · FDE', team: 'fde', activity: 'music', photo: 'fde-7', hook: 'Calm voice, clean deploys, zero panic.' },
]

/** The caption under each teammate's Sherpie scene. */
export const ACTIVITY_LABEL: Record<Activity, string> = {
  coffee: 'Runs on coffee',
  call: 'Always on a call',
  football: 'Sunday footballer',
  sleepy: 'Chill guy, elite napper',
  elder: 'The wise one',
  laptop: 'Ships at midnight',
  music: 'Codes to lo-fi',
  gaming: 'One more game',
}

export const TEAM_LABEL: Record<Team, string> = { fde: 'FDE', eigi: 'Eigi team' }

/** What Sherpie shouts when you tap him for a trick. */
export const TRICK_LINES = ['Goal! ⚽', 'Nutmeg!', 'Keepy-uppy 100!', 'Pass it to the team!', 'Say hi to the tribe!', 'Top bins!']

/** The filter chips over the deck. */
export const TRIBE_FILTERS = [{ id: 'all', label: 'All' }, { id: 'fde', label: 'FDE' }, { id: 'eigi', label: 'Eigi team' }] as const
