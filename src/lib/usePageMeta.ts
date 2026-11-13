import { useEffect } from 'react'

export type PageMeta = {
  title: string
  description: string
  /** The canonical path. Leave it out for pages that should not be indexed (the 404). */
  path?: string
  /** Share-card copy, when it should differ from the title and description. */
  ogTitle?: string
  ogDescription?: string
}

const SITE = 'https://eigi.ai'
/** The site's address, for anything that builds absolute URLs (the pre-rendered pages, structured data). */
export { SITE as SITE_URL }

/** Sets one attribute on a <head> tag, creating the tag (with `attrs`) when the page lacks it. */
function setHead(tag: 'meta' | 'link', attrs: Record<string, string>, key: string, value: string) {
  const selector = tag + Object.entries(attrs).map(([k, v]) => `[${k}="${v}"]`).join('')
  let element = document.head.querySelector(selector)
  if (!element) {
    element = document.createElement(tag)
    for (const [k, v] of Object.entries(attrs)) element.setAttribute(k, v)
    document.head.appendChild(element)
  }
  element.setAttribute(key, value)
}

const removeHead = (selector: string) => document.head.querySelector(selector)?.remove()

/** Title, description, canonical URL and Open Graph tags for the current route, so each route reads as its own page. */
export function usePageMeta({ title, description, path, ogTitle, ogDescription }: PageMeta) {
  useEffect(() => {
    document.title = title
    setHead('meta', { name: 'description' }, 'content', description)
    setHead('meta', { property: 'og:title' }, 'content', ogTitle ?? title)
    setHead('meta', { property: 'og:description' }, 'content', ogDescription ?? description)
    if (path) {
      setHead('link', { rel: 'canonical' }, 'href', SITE + path)
      setHead('meta', { property: 'og:url' }, 'content', SITE + path)
      removeHead('meta[name="robots"]')
    } else {
      removeHead('link[rel="canonical"]')
      removeHead('meta[property="og:url"]')
      setHead('meta', { name: 'robots' }, 'content', 'noindex')
    }
  }, [title, description, path, ogTitle, ogDescription])
}
