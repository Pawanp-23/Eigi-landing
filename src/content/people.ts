/** The founders. */
export const FOUNDERS = [
  { name: 'Aman Khandelwal', role: 'Co-founder & CEO', line: 'Making AI useful for the people building something of their own.' },
  { name: 'Mrunmay Chichkhede', role: 'Co-founder & CTO', line: 'Building the real-time systems that turn that possibility into practice.' },
]

export type Team = 'fde' | 'eigi'

/**
 * The tribe ribbon on the Humans page: everyone at Eigi, our FDE Sherpas and the Eigi team.
 * Add a person here, and drop their photo in src/assets/team/ named after them in lower case with dashes
 * (Riya Sharma -> riya-sharma.webp, .jpg or .png). Until a photo or a name arrives, the card shows an empty frame.
 * superpower and askMe are the fun back of the card, shown when it turns over.
 */
export interface Teammate { name?: string; role: string; team: Team; superpower?: string; askMe?: string }

export const TRIBE: Teammate[] = [
  { role: 'Sherpa · FDE', team: 'fde' },
  { role: 'Sherpa · FDE', team: 'fde' },
  { role: 'Product & design', team: 'eigi' },
  { role: 'Sherpa · FDE', team: 'fde' },
  { role: 'Growth', team: 'eigi' },
  { role: 'Sherpa · FDE', team: 'fde' },
  { role: 'Engineering', team: 'eigi' },
  { role: 'Sherpa · FDE', team: 'fde' },
  { role: 'Operations', team: 'eigi' },
  { role: 'Sherpa · FDE', team: 'fde' },
]

export const TEAM_LABEL: Record<Team, string> = { fde: 'FDE', eigi: 'Eigi team' }

/** The filter chips over the ribbon. */
export const TRIBE_FILTERS = [{ id: 'all', label: 'All' }, { id: 'fde', label: 'FDE' }, { id: 'eigi', label: 'Eigi team' }] as const
