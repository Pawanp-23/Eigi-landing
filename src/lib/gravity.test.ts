import { describe, expect, it } from 'vitest'
import { depthAt, project } from './gravity.ts'

describe('the gateway field', () => {
  const one = [{ x: 0, z: 0, w: 1 }]

  it('is flat with nothing on it', () => {
    expect(depthAt(0.3, -0.2, [], 0.3, 0.3)).toBe(0)
  })

  it('sinks deepest right under a body, and less further away', () => {
    const under = depthAt(0, 0, one, 0.3, 0.3)
    expect(under).toBeCloseTo(-0.3)
    expect(depthAt(0.5, 0, one, 0.3, 0.3)).toBeGreaterThan(under)
    expect(depthAt(1.5, 0, one, 0.3, 0.3)).toBeGreaterThan(depthAt(0.5, 0, one, 0.3, 0.3))
  })

  it('makes one deeper well when bodies meet', () => {
    const apart = [{ x: -0.8, z: 0, w: 1 }, { x: 0.8, z: 0, w: 1 }]
    const met = [{ x: 0, z: 0, w: 1 }, { x: 0, z: 0, w: 1 }]
    expect(depthAt(0, 0, met, 0.3, 0.3)).toBeLessThan(depthAt(0, 0, apart, 0.3, 0.3))
  })

  it('draws far lines higher and smaller, and wells lower on the screen', () => {
    const v = { cx: 400, cy: 300, scale: 200 }
    const [, nearY, nearF] = project(0, -1, 0, v)
    const [, farY, farF] = project(0, 1, 0, v)
    expect(farY).toBeLessThan(nearY)
    expect(farF).toBeLessThan(nearF)
    expect(project(0, 0, -0.3, v)[1]).toBeGreaterThan(project(0, 0, 0, v)[1])
  })
})
