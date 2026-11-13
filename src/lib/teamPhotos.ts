/** Team photos in src/assets/team, by file name: Riya Sharma -> riya-sharma.webp (or the teammate's own `photo`). */
const TEAM_PHOTOS = import.meta.glob<string>('../assets/team/*.webp', { eager: true, import: 'default' })

/** A teammate's photo, or undefined when there isn't one yet. */
export const photoOf = (name = '', photo?: string): string | undefined =>
  TEAM_PHOTOS[`../assets/team/${photo ?? name.toLowerCase().replace(/\s+/g, '-')}.webp`]
