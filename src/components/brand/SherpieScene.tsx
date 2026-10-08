import type { ReactNode } from 'react'
import s from './SherpieScene.module.css'

const INK = '#17211f'
const LINE = { stroke: INK, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' }

/** What a teammate's Sherpie is up to on the back of their card. */
export type Activity = 'coffee' | 'call' | 'football' | 'bike' | 'elder' | 'laptop' | 'music' | 'gaming'
type Who = Activity | 'runner'

type Hat = 'beanie' | 'fisher' | 'capBack' | 'helmet' | 'flatcap' | 'hood' | 'stripe' | 'snapback'
type Eyewear = 'none' | 'round' | 'square'

/** Each character's own look: headwear, eyewear, coat and scarf. No two alike; the runner wears the brand look. */
const LOOK: Record<Who, { hat: Hat; hatColor: string; eyes: Eyewear; coat: string; scarf?: string; jersey?: boolean }> = {
  runner: { hat: 'beanie', hatColor: INK, eyes: 'none', coat: '#2f8a5e', scarf: '#e2a630' },
  coffee: { hat: 'beanie', hatColor: INK, eyes: 'none', coat: '#2f8a5e', scarf: '#e2a630' },
  call: { hat: 'fisher', hatColor: '#3a62c2', eyes: 'none', coat: '#5b7fd6', scarf: '#e2a630' },
  football: { hat: 'capBack', hatColor: '#d45b42', eyes: 'none', coat: '#d45b42', jersey: true },
  bike: { hat: 'helmet', hatColor: '#e2a630', eyes: 'none', coat: '#f0c04a', scarf: '#2f8a5e' },
  elder: { hat: 'flatcap', hatColor: '#7a5230', eyes: 'round', coat: '#9a6a3c', scarf: '#d45b42' },
  laptop: { hat: 'hood', hatColor: '#2a7f86', eyes: 'square', coat: '#2a7f86' },
  music: { hat: 'stripe', hatColor: '#d45b42', eyes: 'none', coat: '#2b3a67', scarf: '#e2a630' },
  gaming: { hat: 'snapback', hatColor: '#6b3a80', eyes: 'none', coat: '#7d4a92', scarf: '#9fd3b6' },
}

/* the head, in scene units: centre (80, 52), radius 26 */
const HX = 80, HY = 52, HR = 26

/** A fluffy pom-pom: a cluster of puffs, outlined when it's light. */
function Pompom({ color, y = 16 }: { color: string; y?: number }) {
  const puffs: [number, number, number][] = [[0, 0, 6], [-4.7, 2.4, 4.4], [4.7, 2.4, 4.4], [-3.1, -3.2, 4], [3.1, -3.2, 4]]
  const light = color !== INK
  return (
    <g className={s.pompom}>
      {light && <g fill={color} stroke={INK} strokeWidth="2.4">{puffs.map(([dx, dy, r], i) => <circle key={i} cx={HX + dx} cy={y + dy} r={r} />)}</g>}
      {puffs.map(([dx, dy, r], i) => <circle key={i} cx={HX + dx} cy={y + dy} r={r} fill={color} />)}
      <circle cx={HX - 2} cy={y - 2} r="1.5" fill={light ? '#fff' : '#2b3532'} opacity=".8" />
    </g>
  )
}

/** Headwear, drawn over the head. */
function HatFront({ hat, color }: { hat: Hat; color: string }) {
  const dome = `M${HX - 25} 43 C${HX - 25} 13 ${HX + 25} 13 ${HX + 25} 43 Z`
  switch (hat) {
    case 'beanie': return <>
      <path d={dome} fill={color} />
      <rect x={HX - 28} y="36.5" width="56" height="10" rx="4.5" fill={color} />
      <path d={`M${HX - 24} 41.5 H${HX + 24}`} stroke="#fff" strokeWidth="1.3" strokeDasharray="2.5 2.5" />
      <Pompom color={color} />
    </>
    case 'fisher': return <>
      <path d={`M${HX - 25} 40 C${HX - 25} 16 ${HX + 25} 16 ${HX + 25} 40 Z`} fill={color} stroke={INK} strokeWidth="2.6" />
      {[-14, -5, 4, 13].map(dx => <path key={dx} d={`M${HX + dx} 24 v12`} stroke={INK} strokeWidth="1.4" opacity=".35" />)}
      <rect x={HX - 28} y="36" width="56" height="12" rx="5" fill={color} stroke={INK} strokeWidth="2.6" />
      <path d={`M${HX - 24} 42 H${HX + 24}`} stroke="#fff" strokeWidth="1.3" strokeDasharray="2.5 2.5" opacity=".9" />
    </>
    case 'capBack': return <>
      <path d={`M${HX - 26} 42 C${HX - 26} 15 ${HX + 26} 15 ${HX + 26} 42 Z`} fill={color} stroke={INK} strokeWidth="2.6" />
      <path d={`M${HX - 24} 38 q-14 -2 -18 6 q8 3 18 0 z`} fill={color} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <circle cx={HX} cy="18" r="2.6" fill={INK} />
      <path d={`M${HX + 4} 22 C${HX + 12} 24 ${HX + 18} 30 ${HX + 20} 38`} stroke="#fff" strokeWidth="1.6" fill="none" opacity=".6" />
      {/* the sweatband */}
      <rect x={HX - 26} y="40" width="52" height="6" rx="3" fill="#fff" stroke={INK} strokeWidth="2" />
    </>
    case 'helmet': return <>
      <path d={`M${HX - 28} 44 C${HX - 28} 10 ${HX + 28} 10 ${HX + 28} 44 Z`} fill={color} stroke={INK} strokeWidth="2.6" />
      {[-10, 0, 10].map(dx => <path key={dx} d={`M${HX + dx - 2} 18 q2 -1 4 0 v8 q-2 1 -4 0 z`} fill={INK} opacity=".75" />)}
      <path d={`M${HX - 28} 44 H${HX + 28}`} stroke={INK} strokeWidth="3" strokeLinecap="round" />
      {/* goggles pushed up on the helmet */}
      <path d={`M${HX - 22} 36 H${HX + 22}`} stroke={INK} strokeWidth="2.4" />
      <rect x={HX - 16} y="31" width="13" height="9" rx="4.5" fill="#9fd3e8" stroke={INK} strokeWidth="2.2" />
      <rect x={HX + 3} y="31" width="13" height="9" rx="4.5" fill="#9fd3e8" stroke={INK} strokeWidth="2.2" />
      {/* chin straps down the sides */}
      <path d={`M${HX - 26} 44 L${HX - 21} 70 M${HX + 26} 44 L${HX + 21} 70`} stroke={INK} strokeWidth="1.8" strokeLinecap="round" opacity=".6" />
    </>
    case 'flatcap': return <>
      <path d={`M${HX - 26} 40 C${HX - 26} 22 ${HX + 24} 16 ${HX + 30} 34 L${HX + 34} 40 Z`} fill={color} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d={`M${HX + 12} 40 q12 -2 22 0`} stroke={INK} strokeWidth="2.6" fill="none" />
      <path d={`M${HX - 20} 32 q20 -10 40 -4`} stroke="#fff" strokeWidth="1.4" fill="none" opacity=".35" />
      <circle cx={HX - 2} cy="22" r="2" fill={INK} />
    </>
    case 'hood': return <>
      <path d={`M${HX - 27} 54 C${HX - 27} 26 ${HX - 14} 22 ${HX} 22 C${HX + 14} 22 ${HX + 27} 26 ${HX + 27} 54`} stroke={color} strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d={`M${HX - 31} 56 C${HX - 32} 22 ${HX + 32} 22 ${HX + 31} 56`} stroke={INK} strokeWidth="2.4" fill="none" />
      <path d={`M${HX - 22.5} 56 C${HX - 22} 31 ${HX + 22} 31 ${HX + 22.5} 56`} stroke={INK} strokeWidth="2" fill="none" opacity=".6" />
      <path d={`M${HX - 8} 77 v10 M${HX + 8} 77 v10`} stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <circle cx={HX - 8} cy="88" r="1.8" fill="#fff" stroke={INK} strokeWidth="1" /><circle cx={HX + 8} cy="88" r="1.8" fill="#fff" stroke={INK} strokeWidth="1" />
    </>
    case 'stripe': return <>
      <path d={dome} fill={color} stroke={INK} strokeWidth="2.6" />
      <path d={`M${HX - 22} 30 Q${HX} 24 ${HX + 22} 30 M${HX - 25} 37 Q${HX} 31 ${HX + 25} 37`} stroke="#fff" strokeWidth="3.4" fill="none" />
      <rect x={HX - 28} y="36.5" width="56" height="10" rx="4.5" fill={color} stroke={INK} strokeWidth="2.4" />
      <Pompom color="#ffffff" y={15} />
    </>
    case 'snapback': return <>
      <path d={`M${HX - 26} 42 C${HX - 26} 15 ${HX + 26} 15 ${HX + 26} 42 Z`} fill={color} stroke={INK} strokeWidth="2.6" />
      <path d={`M${HX - 8} 40 q20 -6 38 2 q-2 6 -10 6 h-28 z`} fill={INK} />
      <path d={`M${HX - 6} 27 l2.2 4.5 l5 .7 l-3.6 3.5 l.9 5 l-4.5 -2.4 l-4.5 2.4 l.9 -5 l-3.6 -3.5 l5 -.7 z`} fill="#e2a630" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      <circle cx={HX} cy="17" r="2.6" fill={INK} />
    </>
  }
}

/** Sherpie's face, the mascot's own (oval eyes with one shine, warm cheeks, no mouth). Eyes follow the pointer and blink. */
function Head({ who, children }: { who: Who; children?: ReactNode }) {
  const { hat, hatColor, eyes } = LOOK[who]
  const ex = [HX - 9.5, HX + 9.5], ey = HY + 4
  return (
    <g className={s.head}>
      {hat === 'hood' && <path d={`M${HX - 31} 58 C${HX - 33} 18 ${HX + 33} 18 ${HX + 31} 58 Q${HX} 74 ${HX - 31} 58 Z`} fill={hatColor} stroke={INK} strokeWidth="2.6" />}
      <circle cx={HX} cy={HY} r={HR} fill="#fff" stroke={INK} strokeWidth="2.8" />
      <g data-eyes>
        <g className={s.lid}>
          {ex.map(x => <ellipse key={x} cx={x} cy={ey} rx="3.4" ry="4.3" fill={INK} />)}
          {ex.map(x => <circle key={x} cx={x + 1.2} cy={ey - 1.9} r="1.15" fill="#fff" />)}
        </g>
      </g>
      <circle cx={HX - 16} cy={HY + 11} r="3.1" fill="#e2a630" opacity=".55" />
      <circle cx={HX + 16} cy={HY + 11} r="3.1" fill="#e2a630" opacity=".55" />
      {eyes === 'round' && <g fill="none" stroke={INK} strokeWidth="2"><circle cx={ex[0]} cy={ey} r="6.6" /><circle cx={ex[1]} cy={ey} r="6.6" /><path d={`M${ex[0] + 6.6} ${ey} h${19 - 13.2} M${ex[0] - 6.6} ${ey - 1} l-4 -2 M${ex[1] + 6.6} ${ey - 1} l4 -2`} /></g>}
      {eyes === 'square' && <g fill="#fff" fillOpacity=".25" stroke={INK} strokeWidth="2.2"><rect x={ex[0] - 6.5} y={ey - 5.5} width="13" height="11" rx="2.5" /><rect x={ex[1] - 6.5} y={ey - 5.5} width="13" height="11" rx="2.5" /><path d={`M${ex[0] + 6.5} ${ey - 1} h6`} /></g>}
      <HatFront hat={hat} color={hatColor} />
      {children}
    </g>
  )
}

/** The coat: a quilted puffer (or a jersey, or a hoodie with a pocket), little sneakers below. */
function Body({ who, feet = true, footClass }: { who: Who; feet?: boolean; footClass?: [string, string] }) {
  const { coat, jersey, hat } = LOOK[who]
  const sneaker = (x: number, cls?: string) => (
    <g className={cls}>
      <path d={`M${x} 108 v12`} stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <path d={`M${x - 7} 126 q0 -6 7 -6 q8 0 9 6 z`} fill={INK} />
      <path d={`M${x - 7.5} 126.5 h17`} stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </g>
  )
  return <>
    {feet && <>{sneaker(71, footClass?.[0])}{sneaker(89, footClass?.[1])}</>}
    <rect x="58" y="72" width="44" height="40" rx="18" fill={coat} stroke={INK} strokeWidth="3" />
    {jersey
      ? <><text x="80" y="102" textAnchor="middle" fill="#fff" style={{ font: '800 15px var(--font-display, sans-serif)' }}>10</text><path d="M60 82 h40" stroke="#fff" strokeWidth="2" opacity=".5" /></>
      : hat === 'hood'
        ? <path d="M66 98 h28 v7 q-14 5 -28 0 z" fill="none" stroke={INK} strokeWidth="1.8" opacity=".5" />
        : <>
            <path d="M60 89 Q80 94 100 89 M60 101 Q80 106 100 101" stroke={INK} strokeWidth="1.8" opacity=".35" fill="none" />
            <path d="M80 80 V111" stroke={INK} strokeWidth="1.6" opacity=".45" />
          </>}
  </>
}

function Scarf({ color, className }: { color: string; className?: string }) {
  return <>
    <g className={className}><path d="M89 84 l6 13 l-7.5 1 z" fill={color} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" /></g>
    <rect x="62" y="77" width="36" height="8.5" rx="4.25" fill={color} stroke={INK} strokeWidth="2.4" />
  </>
}

/** A puffy sleeve in the coat's colour, ending in a round mitten. */
const Arm = ({ d, hand, coat, className }: { d: string; hand: [number, number]; coat: string; className?: string }) => (
  <g className={className}>
    <path d={d} stroke={INK} strokeWidth="9.5" strokeLinecap="round" fill="none" />
    <path d={d} stroke={coat} strokeWidth="5" strokeLinecap="round" fill="none" />
    <circle cx={hand[0]} cy={hand[1]} r="4.4" fill="#fff" stroke={INK} strokeWidth="2.6" />
  </g>
)

const Ball = ({ x, y, r = 9, className }: { x: number; y: number; r?: number; className?: string }) => (
  <g className={className}>
    <circle cx={x} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth="2.6" />
    <path d={`M${x} ${y - r * 0.45} l${r * 0.43} ${r * 0.31} l${-r * 0.16} ${r * 0.5} h${-r * 0.54} l${-r * 0.16} ${-r * 0.5} z`} fill={INK} />
  </g>
)

const Wheel = ({ x }: { x: number }) => (
  <g className={s.spin}>
    <circle cx={x} cy="126" r="17" {...LINE} />
    <path d={`M${x - 17} 126 H${x + 17} M${x} 109 V143 M${x - 12} 114 L${x + 12} 138 M${x + 12} 114 L${x - 12} 138`} stroke={INK} strokeWidth="1.4" opacity=".5" />
  </g>
)

type SceneOpts = { footClass?: [string, string]; ballClass?: string; armClass?: [string, string]; scarfClass?: string }
type Scene = { under: ReactNode; onHead?: ReactNode; feet?: boolean }

/** Each scene: arms and props behind the head, and (onHead) what moves with the head. */
const SCENES: Record<Who, (coat: string, o: SceneOpts) => Scene> = {
  coffee: coat => ({
    under: <>
      <Arm coat={coat} d="M62 88 Q54 96 58 104" hand={[58, 105]} />
      <g className={s.sip}>
        <Arm coat={coat} d="M98 88 Q107 88 108 94" hand={[108, 95]} />
        <path d="M104 86 h17 v11 a7 7 0 0 1 -7 7 h-3 a7 7 0 0 1 -7 -7 z" fill="#fff" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
        <path d="M121 90 q6 0 6 5 t-6 5" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M105 90 h15" stroke="#8a5a2b" strokeWidth="3" strokeLinecap="round" opacity=".6" />
      </g>
      <g className={s.steam}><path d="M109 80 q-3 -5 0 -9 t0 -9" /><path d="M116 80 q-3 -5 0 -9 t0 -9" /></g>
    </>,
  }),
  call: coat => ({
    under: <>
      <Arm coat={coat} d="M62 88 Q54 96 58 104" hand={[58, 105]} />
      <Arm coat={coat} d="M98 88 Q106 96 102 104" hand={[102, 105]} />
      <g className={s.waves}><path d="M118 44 q6 6 0 14" /><path d="M124 39 q10 11 0 24" /></g>
      <g transform="translate(12 18)">
        <rect width="34" height="19" rx="9.5" fill="#fff" stroke={INK} strokeWidth="2.6" />
        <g className={s.typing}><circle cx="10" cy="9.5" r="2.2" /><circle cx="17" cy="9.5" r="2.2" /><circle cx="24" cy="9.5" r="2.2" /></g>
      </g>
    </>,
    // a headset: band over the beanie, an ear cup and a mic reaching for the mouth
    onHead: <>
      <path d="M53 46 Q53 24 80 22 Q107 24 107 46" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
      <rect x="101" y="42" width="10" height="16" rx="5" fill={INK} />
      <path d="M106 57 Q104 70 92 70" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="91" cy="70" r="3" fill="#d45b42" stroke={INK} strokeWidth="1.6" />
    </>,
  }),
  football: coat => ({
    under: <>
      <Arm coat={coat} className={s.wave} d="M62 86 Q52 78 51 66" hand={[51, 64]} />
      <Arm coat={coat} d="M98 88 Q106 96 104 104" hand={[104, 105]} />
      <Ball x={110} y={124} r={10} className={s.roll} />
    </>,
  }),
  bike: coat => ({
    feet: false,
    under: <>
      <g className={s.whoosh}><path d="M8 114 h16" /><path d="M2 124 h14" /><path d="M10 134 h12" /></g>
      <Wheel x={46} /><Wheel x={114} />
      <path d="M46 126 L70 106 L100 106 L114 126 M70 106 L82 126 L100 106 M100 106 L104 90 L116 88" {...LINE} />
      <path d="M71 110 L82 126 M89 110 L82 126" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <Arm coat={coat} d="M98 88 Q108 84 114 88" hand={[115, 88]} />
      <Arm coat={coat} d="M62 88 Q70 94 78 92" hand={[79, 92]} />
    </>,
  }),
  elder: coat => ({
    under: <>
      <Arm coat={coat} d="M62 88 Q55 96 60 104" hand={[60, 105]} />
      <path d="M112 98 L118 132 M112 98 q-2 -8 6 -8" fill="none" stroke="#6b4423" strokeWidth="3.6" strokeLinecap="round" />
      <Arm coat={coat} d="M98 88 Q106 94 110 99" hand={[111, 100]} />
    </>,
    onHead: <path d="M70.5 67 q4.75 5.4 9.5 0 q4.75 5.4 9.5 0" fill="#fff" stroke={INK} strokeWidth="2" strokeLinejoin="round" />,
  }),
  laptop: coat => ({
    under: <>
      <path d="M118 30 a10 10 0 1 0 8 14 a8 8 0 1 1 -8 -14 z" fill="#e2a630" stroke={INK} strokeWidth="2" className={s.twinkle} />
      <path d="M54 92 h52 l-6 22 h-40 z" fill={INK} />
      <text x="80" y="108" textAnchor="middle" fill="#9fd3b6" style={{ font: '700 10px monospace' }}>{'</>'}</text>
      <path d="M44 114 h72" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
      <Arm coat={coat} className={s.tapL} d="M62 88 Q58 100 70 108" hand={[71, 109]} />
      <Arm coat={coat} className={s.tapR} d="M98 88 Q102 100 90 108" hand={[89, 109]} />
    </>,
  }),
  music: coat => ({
    under: <>
      <Arm coat={coat} d="M62 88 Q54 96 58 104" hand={[58, 105]} />
      <Arm coat={coat} d="M98 88 Q106 96 102 104" hand={[102, 105]} />
      <g className={s.notes}>
        <g><path d="M124 34 v13" stroke={INK} strokeWidth="2.4" /><ellipse cx="121" cy="48" rx="4" ry="3" fill={INK} /></g>
        <g><path d="M136 46 v12" stroke={INK} strokeWidth="2.4" /><ellipse cx="133" cy="59" rx="4" ry="3" fill={INK} /><path d="M136 46 l6 3" stroke={INK} strokeWidth="2.4" strokeLinecap="round" /></g>
      </g>
    </>,
    onHead: <>
      <path d="M51 50 Q51 18 80 18 Q109 18 109 50" fill="none" stroke={INK} strokeWidth="4.2" strokeLinecap="round" />
      <rect x="44" y="42" width="11" height="19" rx="5.5" fill="#9fd3b6" stroke={INK} strokeWidth="2.6" />
      <rect x="105" y="42" width="11" height="19" rx="5.5" fill="#9fd3b6" stroke={INK} strokeWidth="2.6" />
    </>,
  }),
  gaming: coat => ({
    under: <>
      <path d="M58 98 q-9 0 -9 11 q0 9 9 7 l6 -4 h32 l6 4 q9 2 9 -7 q0 -11 -9 -11 z" fill="#2b3532" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M62 104 v6 M59 107 h6" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      <circle className={s.blinkA} cx="96" cy="104" r="2.3" fill="#e2a630" />
      <circle className={s.blinkB} cx="101.5" cy="108" r="2.3" fill="#d45b42" />
      <Arm coat={coat} d="M62 88 Q58 96 62 102" hand={[62, 103]} />
      <Arm coat={coat} d="M98 88 Q102 96 98 102" hand={[98, 103]} />
      <text className={s.plusOne} x="120" y="40" fill={INK} style={{ font: '700 14px var(--font-mono, monospace)' }}>+1</text>
    </>,
  }),
  /** The runner on top of the deck: feet, arms, scarf and ball animate through the classes passed in. */
  runner: (coat, { ballClass, armClass }) => ({
    under: <>
      <Arm coat={coat} className={armClass?.[0]} d="M62 86 Q53 80 51 72" hand={[51, 70]} />
      <Arm coat={coat} className={armClass?.[1]} d="M98 88 Q107 94 111 90" hand={[112, 89]} />
      <Ball x={110} y={124} r={8.5} className={ballClass} />
    </>,
  }),
}

/** Sherpie doing a thing, each in their own hat, glasses and coat: a coffee break, a call, football, a ride, the wise one, late-night shipping, lo-fi, gaming. */
export function SherpieScene({ activity, className, footClass, ballClass, armClass, scarfClass }: { activity: Who; className?: string } & SceneOpts) {
  const look = LOOK[activity]
  const scene = SCENES[activity](look.coat, { footClass, ballClass, armClass })
  return (
    <svg viewBox="0 0 160 150" className={`${s.svg} ${className ?? ''}`} data-activity={activity} aria-hidden="true">
      <ellipse className={s.shadow} cx="80" cy="134" rx="32" ry="5" fill={INK} opacity=".1" />
      <g className={activity === 'runner' ? undefined : s.bob}>
        <Body who={activity} feet={scene.feet !== false} footClass={footClass} />
        {scene.under}
        <Head who={activity}>{scene.onHead}</Head>
        {look.scarf && <Scarf color={look.scarf} className={scarfClass ?? s.scarfTail} />}
      </g>
    </svg>
  )
}
