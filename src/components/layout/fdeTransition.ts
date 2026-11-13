import { LINKS } from '../../content/site.ts'

export type PageSwap = { activation?: { entry?: { url?: string } } | null; viewTransition?: { ready: Promise<unknown>; skipTransition: () => void } | null }

/**
 * On `pageswap` to the FDE page, skip the site's page-to-page view transition: the doorway is the transition,
 * and the FDE page doesn't take part in it. Skipping rejects the transition's `ready` with an AbortError; that's
 * expected here, so it's handled first, or every visit would log an unhandled error.
 */
export function skipIntoFde({ activation, viewTransition }: PageSwap) {
  const url = activation?.entry?.url
  if (!url || !viewTransition || !new URL(url).pathname.startsWith(LINKS.fde)) return
  viewTransition.ready.catch(() => {})
  viewTransition.skipTransition()
}
