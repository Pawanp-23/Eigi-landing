/**
 * The gateway's field: a sheet of contour lines that bodies press wells into, seen at a tilt.
 * Pure maths, so the drawing code stays simple and this part can be tested.
 */

export interface Body { x: number; z: number; w: number }
export interface Wave { r: number; amp: number }

/** How far the sheet sinks at (x, z): a soft well under each body, plus a travelling ripple. Negative is down. */
export function depthAt(x: number, z: number, bodies: readonly Body[], spread: number, pull: number, wave?: Wave): number {
  let h = 0
  for (const b of bodies) h -= (b.w * pull) / (1 + ((x - b.x) ** 2 + (z - b.z) ** 2) / (spread * spread))
  if (wave && wave.amp > 0) {
    const u = Math.hypot(x, z) - wave.r
    h += wave.amp * Math.sin(u * 13) * Math.exp(-(u * u) / 0.03)
  }
  return h
}

/** The camera: tilted so far lines sit higher and smaller, and a well reads as going down into the page. */
export interface View { cx: number; cy: number; scale: number }
const TILT_SIN = 0.78, TILT_COS = 0.62, FOCAL = 3.2

export function project(x: number, z: number, h: number, v: View): [number, number, number] {
  const f = FOCAL / (FOCAL + z * TILT_COS)
  return [v.cx + x * v.scale * f, v.cy + (-z * TILT_SIN - h * TILT_COS) * v.scale * f, f]
}
