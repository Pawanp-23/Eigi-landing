/*
 * The Agent360 (Vaani) backend, which stores everything the site's forms send.
 * This site is frontend only: set VITE_APP_BASE_URL to the hosted API, e.g. https://api.eigi.ai
 */

const BASE_URL = String(import.meta.env.VITE_APP_BASE_URL || '').replace(/\/+$/, '')

/** The public endpoints the site calls. Both accept requests from Eigi origins only (CORS). */
export const ENDPOINTS = {
  /** JSON registration for an event, chosen by its slug. Replies `{ registered: true, id }`. */
  eventRegistrations: (event: string) => `/v1/events/${encodeURIComponent(event)}/registrations`,
  /** Multipart application with a PDF résumé, for a role chosen by its slug. Replies `{ applied: true, id }`. */
  careerApplications: (role: string) => `/v1/careers/openings/${encodeURIComponent(role)}/applications`,
}

export type ApiResult = { ok: boolean; status: number; data: Record<string, unknown> }

/** POST to the backend. Network failures and timeouts throw; HTTP errors come back with `ok: false`. */
export async function post(path: string, body: BodyInit, { json = false, timeout }: { json?: boolean; timeout: number }): Promise<ApiResult> {
  const response = await fetch(BASE_URL + path, {
    method: 'POST',
    headers: json ? { 'Content-Type': 'application/json' } : undefined,
    body,
    signal: AbortSignal.timeout(timeout),
  })
  const data = await response.json().catch(() => ({}))
  return { ok: response.ok, status: response.status, data: data && typeof data === 'object' ? data : {} }
}

/** The message the backend wrote for the visitor (`detail`), or a fallback when there is none. */
export function errorMessage(data: Record<string, unknown>, fallback: string): string {
  return typeof data.detail === 'string' && data.detail ? data.detail : fallback
}
