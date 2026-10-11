import { useEffect } from 'react'

export type PageMeta = { title: string; description: string; path: string }

const SITE = 'https://www.eigi.ai'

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

/** Title, description, canonical URL and Open Graph tags for the current route, so each route reads as its own page. */
export function usePageMeta({ title, description, path }: PageMeta) {
  useEffect(() => {
    document.title = title
    setHead('meta', { name: 'description' }, 'content', description)
    setHead('meta', { property: 'og:title' }, 'content', title)
    setHead('meta', { property: 'og:description' }, 'content', description)
    setHead('link', { rel: 'canonical' }, 'href', SITE + path)
  }, [title, description, path])
}
