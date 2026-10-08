import { useSyncExternalStore } from 'react'

const WIDE = '(min-width: 901px)'
const subscribe = (cb: () => void) => { const q = matchMedia(WIDE); q.addEventListener('change', cb); return () => q.removeEventListener('change', cb) }

/** True on screens wide enough for the sections that hold still while you scroll; phones get simpler stacks. */
export const useWide = () => useSyncExternalStore(subscribe, () => matchMedia(WIDE).matches, () => true)
