import { useSyncExternalStore } from 'react'
import { COOKBOOK, RECIPES, type Recipe } from '../../content/cookbook.ts'
import { track } from '../../lib/analytics.ts'
import { trackAnchor } from '../../lib/cookbook.ts'

/*
 * What the cookbook remembers in the visitor's own browser (never sent anywhere): which steps of each recipe
 * they have ticked off. Pre-rendered HTML shows nothing ticked; the browser fills it in once the page is live.
 */

const KEY = 'eigi-cb-done'
type Ticked = Record<string, number[]>

let memory = '{}'   // when storage is blocked (private mode), ticks last for this visit
const listeners = new Set<() => void>()
function read() { try { return localStorage.getItem(KEY) ?? memory } catch { return memory } }
function parse(s: string): Ticked { try { return JSON.parse(s) as Ticked } catch { return {} } }
function subscribe(onChange: () => void) {
  listeners.add(onChange)
  addEventListener('storage', onChange)   // ticks made in another tab
  return () => { listeners.delete(onChange); removeEventListener('storage', onChange) }
}

/** Every recipe's ticked steps (step indexes), as the browser has them. */
export function useTicked(): Ticked {
  return parse(useSyncExternalStore(subscribe, read, () => '{}'))
}

/** Tick a step of a recipe on or off. */
export function toggleStep(slug: string, step: number) {
  const all = parse(read()), now = all[slug] ?? [], on = !now.includes(step)
  all[slug] = on ? [...now, step] : now.filter(k => k !== step)
  track('step_tick', { recipe: slug, step: step + 1, done: on ? 1 : 0 })
  const r = RECIPES.find(x => x.slug === slug)
  if (on && r && all[slug].length === r.steps.length) track('recipe_complete', { recipe: slug })
  memory = JSON.stringify(all)
  try { localStorage.setItem(KEY, memory) } catch { /* kept in memory instead */ }
  listeners.forEach(l => l())
}

/** Whether every step of a recipe is ticked. */
export const isDone = (r: Recipe, all: Ticked) => all[r.slug]?.length === r.steps.length

/** The track a "/cookbook/#track-a" link asks for (the recipe breadcrumbs link there), or null. */
export function useHashTrack(): Recipe['track'] | null {
  return useSyncExternalStore(
    on => { addEventListener('hashchange', on); return () => removeEventListener('hashchange', on) },
    () => COOKBOOK.tracks.find(t => `#${trackAnchor(t.id)}` === location.hash)?.id ?? null,
    () => null,
  )
}
