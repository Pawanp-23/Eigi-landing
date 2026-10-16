import type { ReactNode } from 'react'
import s from './SherpieScene.module.css'

const INK = '#17211f'

/** What a teammate's Sherpie is up to on the back of their card. */
export type Activity = 'coffee' | 'call' | 'football' | 'sleepy' | 'research' | 'paint' | 'cricket' | 'elder' | 'laptop' | 'blocks' | 'running' | 'yap' | 'lab' | 'music' | 'gaming'
type Who = Activity | 'runner'

type Hat = 'beanie' | 'fisher' | 'capBack' | 'nightcap' | 'flatcap' | 'hood' | 'stripe' | 'snapback' | 'mortar' | 'beret' | 'sunhat' | 'hardhat' | 'headband' | 'goggles'
type Eyewear = 'none' | 'round' | 'square' | 'closed'

/** Each character's own look: headwear, eyewear, coat and scarf. No two alike; the runner wears the brand look. */
const LOOK: Record<Who, { hat: Hat; hatColor: string; eyes: Eyewear; coat: string; scarf?: string; jersey?: boolean; pyjamas?: boolean; labcoat?: boolean }> = {
  runner: { hat: 'beanie', hatColor: INK, eyes: 'none', coat: '#2f8a5e', scarf: '#e2a630' },
  coffee: { hat: 'beanie', hatColor: INK, eyes: 'none', coat: '#2f8a5e', scarf: '#e2a630' },
  call: { hat: 'fisher', hatColor: '#3a62c2', eyes: 'none', coat: '#5b7fd6', scarf: '#e2a630' },
  football: { hat: 'capBack', hatColor: '#d45b42', eyes: 'none', coat: '#d45b42', jersey: true },
  sleepy: { hat: 'nightcap', hatColor: '#8fb3e8', eyes: 'closed', coat: '#c9daf5', pyjamas: true },
  lab: { hat: 'goggles', hatColor: '#3a62c2', eyes: 'none', coat: '#f4f6f5', labcoat: true },
  research: { hat: 'mortar', hatColor: INK, eyes: 'none', coat: '#b0476a', scarf: '#e2a630' },
  paint: { hat: 'beret', hatColor: '#d45b42', eyes: 'none', coat: '#f3efe4', scarf: '#3a62c2' },
  cricket: { hat: 'sunhat', hatColor: '#f3efe4', eyes: 'none', coat: '#f3efe4', scarf: '#2f8a5e' },
  elder: { hat: 'flatcap', hatColor: '#7a5230', eyes: 'round', coat: '#9a6a3c', scarf: '#d45b42' },
  blocks: { hat: 'hardhat', hatColor: '#f2b632', eyes: 'none', coat: '#e07a3a' },
  running: { hat: 'headband', hatColor: '#d45b42', eyes: 'none', coat: '#3a62c2', jersey: true },
  yap: { hat: 'beanie', hatColor: '#a83f68', eyes: 'none', coat: '#f0c04a', scarf: '#a83f68' },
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
    case 'nightcap': return <>
      {/* a floppy nightcap flopping over to one side, with a pom-pom on its tip */}
      <path d={`M${HX - 26} 42 C${HX - 24} 18 ${HX + 6} 8 ${HX + 26} 22 C${HX + 38} 30 ${HX + 40} 44 ${HX + 36} 52 L${HX + 30} 50 C${HX + 30} 44 ${HX + 26} 38 ${HX + 22} 38 L${HX + 26} 42 Z`} fill={color} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d={`M${HX - 14} 26 l3 5 M${HX - 2} 20 l2 5 M${HX + 12} 18 l1 5`} stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity=".8" />
      <rect x={HX - 28} y="37" width="56" height="9" rx="4.5" fill="#fff" stroke={INK} strokeWidth="2.4" />
      <g className={s.pompom}><circle cx={HX + 36} cy="56" r="5.5" fill="#fff" stroke={INK} strokeWidth="2.2" /></g>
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
    case 'mortar': return <>
      {/* a graduation cap: skull cap, flat board, a tassel that swings */}
      <path d={`M${HX - 24} 42 C${HX - 24} 28 ${HX + 24} 28 ${HX + 24} 42 Z`} fill={color} />
      <path d={`M${HX - 36} 27 L${HX} 15 L${HX + 36} 27 L${HX} 39 Z`} fill={color} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <g className={s.tassel}><path d={`M${HX} 27 L${HX + 27} 31 V45`} fill="none" stroke="#e2a630" strokeWidth="2.4" strokeLinecap="round" /><circle cx={HX + 27} cy="47" r="3" fill="#e2a630" stroke={INK} strokeWidth="1.4" /></g>
      <circle cx={HX} cy="27" r="2.2" fill="#e2a630" />
    </>
    case 'beret': return <>
      {/* an artist's beret, slouched to one side, with a little stalk */}
      <path d={`M${HX - 29} 42 C${HX - 32} 22 ${HX + 18} 12 ${HX + 33} 28 C${HX + 37} 34 ${HX + 31} 42 ${HX + 22} 42 Z`} fill={color} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d={`M${HX - 2} 17 q1 -5 4 -6`} fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d={`M${HX - 18} 30 q14 -9 30 -6`} fill="none" stroke="#fff" strokeWidth="1.6" opacity=".45" />
    </>
    case 'sunhat': return <>
      {/* a floppy white cricket sun hat, with a green band */}
      <ellipse cx={HX} cy="41" rx="38" ry="8" fill={color} stroke={INK} strokeWidth="2.6" />
      <path d={`M${HX - 24} 41 C${HX - 24} 16 ${HX + 24} 16 ${HX + 24} 41 Z`} fill={color} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d={`M${HX - 24} 37 H${HX + 24}`} stroke="#2f8a5e" strokeWidth="4.5" />
      <path d={`M${HX - 12} 24 q8 -4 16 -2`} fill="none" stroke={INK} strokeWidth="1.4" opacity=".3" />
    </>
    case 'hardhat': return <>
      {/* a builder's hard hat with a ridge and a little headlamp for the night shift */}
      <path d={`M${HX - 25} 41 C${HX - 25} 15 ${HX + 25} 15 ${HX + 25} 41 Z`} fill={color} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d={`M${HX} 17 V40`} stroke={INK} strokeWidth="2" opacity=".35" />
      <rect x={HX - 31} y="38" width="62" height="7" rx="3.5" fill={color} stroke={INK} strokeWidth="2.4" />
      <circle cx={HX} cy="31" r="4.2" fill="#fff6c8" stroke={INK} strokeWidth="1.8" />
    </>
    case 'goggles': return <>
      {/* a tuft of hair and lab goggles pushed up on the forehead */}
      <path d={`M${HX - 14} 30 q6 -12 14 -6 q6 -10 14 2`} fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
      <path d={`M${HX - 27} 41 H${HX + 27}`} stroke={color} strokeWidth="4" strokeLinecap="round" />
      <rect x={HX - 17} y="34" width="15" height="12" rx="5" fill="#bfe4f2" stroke={INK} strokeWidth="2.2" />
      <rect x={HX + 2} y="34" width="15" height="12" rx="5" fill="#bfe4f2" stroke={INK} strokeWidth="2.2" />
      <path d={`M${HX - 14} 37 l4 0 M${HX + 5} 37 l4 0`} stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    </>
    case 'headband': return <>
      {/* a sweatband, ends flying out behind */}
      <rect x={HX - 27} y="34" width="54" height="9" rx="4.5" fill={color} stroke={INK} strokeWidth="2.4" />
      <g className={s.tails}><path d={`M${HX - 26} 38 q-12 -2 -18 -8 M${HX - 26} 41 q-12 4 -20 2`} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" /></g>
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
        {eyes === 'closed'
          ? ex.map(x => <path key={x} d={`M${x - 4} ${ey} q4 3.6 8 0`} fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />)
          : <g className={s.lid}>
              {ex.map(x => <ellipse key={x} cx={x} cy={ey} rx="3.4" ry="4.3" fill={INK} />)}
              {ex.map(x => <circle key={x} cx={x + 1.2} cy={ey - 1.9} r="1.15" fill="#fff" />)}
            </g>}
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
  const { coat, jersey, hat, pyjamas, labcoat } = LOOK[who]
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
    {labcoat
      ? <><path d="M72 74 L80 92 L88 74" fill="none" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" /><path d="M80 92 V111" stroke={INK} strokeWidth="1.6" opacity=".5" /><rect x="86" y="96" width="8" height="6" rx="1.5" fill="none" stroke={INK} strokeWidth="1.6" /><path d="M88 95 v-3" stroke="#d45b42" strokeWidth="1.6" strokeLinecap="round" /></>
      : pyjamas
      ? <><path d="M66 74 v37 M74 72 v40 M86 72 v40 M94 74 v37" stroke="#8fb3e8" strokeWidth="3" opacity=".9" /><circle cx="80" cy="92" r="1.6" fill={INK} /><circle cx="80" cy="102" r="1.6" fill={INK} /></>
      : jersey
      ? <><text x="80" y="102" textAnchor="middle" fill="#fff" style={{ font: `800 ${who === 'running' ? 11 : 15}px var(--font-display, sans-serif)` }}>{who === 'running' ? '24/7' : '10'}</text><path d="M60 82 h40" stroke="#fff" strokeWidth="2" opacity=".5" /></>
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

type SceneOpts = { footClass?: [string, string]; ballClass?: string; armClass?: [string, string]; scarfClass?: string }
type Scene = { under: ReactNode; onHead?: ReactNode; top?: ReactNode; feet?: boolean }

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
  sleepy: coat => ({
    under: <>
      {/* hugging a pillow, drifting off; Zzz float up */}
      <rect x="54" y="90" width="52" height="22" rx="11" fill="#fff" stroke={INK} strokeWidth="2.6" />
      <path d="M62 94 q-3 7 0 14 M98 94 q3 7 0 14" fill="none" stroke={INK} strokeWidth="1.6" opacity=".4" />
      <Arm coat={coat} d="M62 88 Q58 96 66 100" hand={[67, 100]} />
      <Arm coat={coat} d="M98 88 Q102 96 94 100" hand={[93, 100]} />
      <g className={s.zzz}>
        <text x="112" y="40">z</text><text x="121" y="28">z</text><text x="131" y="15">Z</text>
      </g>
    </>,
  }),
  lab: coat => ({
    under: <>
      <Arm coat={coat} d="M62 88 Q54 96 58 104" hand={[58, 105]} />
      {/* a flask held up, bubbling */}
      <g className={s.peer}>
        <Arm coat={coat} d="M98 88 Q108 84 110 76" hand={[110, 74]} />
        <path d="M106 52 h8 v8 l7 14 a3 3 0 0 1 -3 4 h-16 a3 3 0 0 1 -3 -4 l7 -14 z" fill="#fff" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M101.5 72 l4 -8 h9 l4 8 a2 2 0 0 1 -2 3 h-13 a2 2 0 0 1 -2 -3 z" fill="#7fc8a9" />
        <g className={s.fizz}><circle cx="108" cy="47" r="1.8" fill="#7fc8a9" /><circle cx="113" cy="42" r="1.4" fill="#7fc8a9" /><circle cx="109" cy="37" r="1.1" fill="#7fc8a9" /></g>
      </g>
    </>,
  }),
  research: coat => ({
    under: <>
      {/* an open book held up, a magnifying glass in the other hand */}
      <path d="M56 96 q12 -7 24 0 q12 -7 24 0 v17 q-12 -7 -24 0 q-12 -7 -24 0 z" fill="#fff" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M80 96 v17 M61 101 q7 -3 14 0 M61 106 q7 -3 14 0 M85 101 q7 -3 14 0 M85 106 q7 -3 14 0" fill="none" stroke={INK} strokeWidth="1.4" opacity=".45" />
      <Arm coat={coat} d="M62 88 Q56 96 60 102" hand={[60, 103]} />
      <g className={s.peer}>
        <Arm coat={coat} d="M98 88 Q110 84 112 74" hand={[112, 72]} />
        <path d="M114 70 L119 63" stroke="#6b4423" strokeWidth="3.4" strokeLinecap="round" />
        <circle cx="123" cy="57" r="8" fill="#cfe7f5" fillOpacity=".7" stroke={INK} strokeWidth="2.6" />
        <path d="M119 54 q2 -3 5 -3" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    </>,
  }),
  paint: coat => ({
    under: <>
      {/* paint on the smock, a palette in one hand, a brush in the other, a stroke being painted in the air */}
      <circle cx="68" cy="100" r="2.6" fill="#d45b42" /><circle cx="90" cy="96" r="2.2" fill="#3a62c2" /><circle cx="84" cy="106" r="2" fill="#e2a630" />
      <g transform="rotate(-12 52 104)">
        <ellipse cx="52" cy="104" rx="14" ry="9.5" fill="#e8c79a" stroke={INK} strokeWidth="2.4" />
        <circle cx="46" cy="101" r="2.6" fill="#d45b42" /><circle cx="53" cy="99" r="2.6" fill="#3a62c2" /><circle cx="59" cy="102" r="2.6" fill="#2f8a5e" /><circle cx="56" cy="108" r="2.4" fill="#e2a630" />
      </g>
      <Arm coat={coat} d="M62 88 Q56 96 58 102" hand={[58, 103]} />
      <g className={s.brush}>
        <Arm coat={coat} d="M98 88 Q108 86 112 80" hand={[112, 79]} />
        <path d="M113 78 L124 62" stroke="#6b4423" strokeWidth="3" strokeLinecap="round" />
        <path d="M124 62 l3 -5 q1 -2 -1 -3 l-3 2 z" fill="#d45b42" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      </g>
      <g className={s.stroke}><path d="M112 40 q10 -10 22 -2 t18 -4" /></g>
    </>,
  }),
  cricket: coat => ({
    under: <>
      {/* bat up on the shoulder, a red ball bouncing at his feet */}
      <g className={s.bat}>
        <path d="M104 98 L128 50" stroke="#c9a46a" strokeWidth="9" strokeLinecap="round" />
        <path d="M100 106 L106 94" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <path d="M107 92 L129 49" fill="none" stroke={INK} strokeWidth="2" opacity=".5" />
        <Arm coat={coat} d="M98 88 Q104 96 102 100" hand={[102, 101]} />
      </g>
      <Arm coat={coat} d="M62 88 Q56 96 60 102" hand={[60, 103]} />
      <g className={s.bounce}><circle cx="46" cy="126" r="6" fill="#c0442c" stroke={INK} strokeWidth="2" /><path d="M41 124 q5 4 10 0" fill="none" stroke="#fff" strokeWidth="1.2" /></g>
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
  blocks: coat => ({
    under: <>
      <Arm coat={coat} d="M62 88 Q52 84 50 76" hand={[50, 74]} />
      <Arm coat={coat} className={s.wave} d="M98 86 Q108 78 109 66" hand={[109, 64]} />
    </>,
  }),
  running: coat => ({
    under: <>
      <g className={s.speed}><path d="M10 92 h18" /><path d="M4 106 h20" /><path d="M12 120 h14" /></g>
      <Arm coat={coat} className={s.pumpL} d="M62 88 Q52 94 54 104" hand={[54, 105]} />
      <Arm coat={coat} className={s.pumpR} d="M98 88 Q108 82 110 74" hand={[110, 72]} />
    </>,
  }),
  yap: coat => ({
    under: <>
      <Arm coat={coat} className={s.wave} d="M62 86 Q52 78 51 68" hand={[51, 66]} />
      <Arm coat={coat} className={s.gesture} d="M98 88 Q108 86 112 80" hand={[113, 78]} />
      <g className={s.bubbles}>
        <g><rect x="100" y="14" width="44" height="18" rx="9" fill="#fff" stroke={INK} strokeWidth="2" /><text x="122" y="27" textAnchor="middle" fill={INK} style={{ font: '700 9.5px var(--font-display, sans-serif)' }}>so basically</text></g>
        <g><rect x="8" y="22" width="40" height="18" rx="9" fill="#fff" stroke={INK} strokeWidth="2" /><text x="28" y="35" textAnchor="middle" fill={INK} style={{ font: '700 9.5px var(--font-display, sans-serif)' }}>and also…</text></g>
        <g><rect x="112" y="44" width="30" height="18" rx="9" fill="#a83f68" stroke={INK} strokeWidth="2" /><text x="127" y="57" textAnchor="middle" fill="#fff" style={{ font: '800 10px var(--font-display, sans-serif)' }}>!!</text></g>
      </g>
    </>,
    // a mouth that won't stop
    onHead: <ellipse className={s.mouth} cx="80" cy="69" rx="3.4" ry="2.6" fill={INK} />,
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
    </>,
    // the ball goes over everything, so a header shows in front of the beanie
    top: <Ball x={110} y={124} r={8.5} className={ballClass} />,
  }),
}

/** Sherpie doing a thing, each in their own hat, glasses and coat: a coffee break, a call, football, a nap, research, painting, the wise one, late-night shipping, lo-fi, gaming. */
/** The blocks he builds with, left to right, bottom up: [x, y, colour]. Three steps, the way up. */
const BLOCKS: [number, number, string][] = [
  [62, 112, '#4f9a5c'], [84, 112, '#3a62c2'], [106, 112, '#d45b42'],
  [84, 90, '#e2a630'], [106, 90, '#e07a3a'], [106, 68, '#7d4a92'],
]

/** The Midnight Architect: a moonlit night, a small Sherpie tossing up a staircase of blocks, then climbing it. */
function Architect({ children }: { children: ReactNode }) {
  return <>
    <path d="M22 22 a9 9 0 1 0 8 13 a7 7 0 1 1 -8 -13 z" fill="#e2a630" stroke={INK} strokeWidth="1.6" className={s.twinkle} />
    <g fill={INK} opacity=".55"><circle cx="46" cy="16" r="1.4" /><circle cx="138" cy="24" r="1.6" /><circle cx="122" cy="10" r="1.1" /></g>
    <path d="M14 134 H146" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
    {BLOCKS.map(([x, y, c], i) => (
      <g key={i} className={s.block} data-i={i}>
        <rect x={x} y={y} width="22" height="22" rx="3" fill={c} stroke={INK} strokeWidth="2.2" />
        <path d={`M${x + 4} ${y + 6} h14 M${x + 4} ${y + 12} h9`} stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".35" />
      </g>
    ))}
    <g className={s.climber}><g transform="scale(0.5)">{children}</g></g>
  </>
}

/** One small figure for the duo: body, arms and props, head and scarf, at half size. */
function Mini({ who }: { who: Activity }) {
  const look = LOOK[who], scene = SCENES[who](look.coat, {})
  return <g transform="scale(0.5)"><g className={s.bob}>
    <Body who={who} />{scene.under}<Head who={who}>{scene.onHead}</Head>{look.scarf && <Scarf color={look.scarf} className={s.scarfTail} />}
  </g></g>
}

/**
 * The research duo: two researchers walk in from either side, one with papers, one with a flask, each working
 * their own field (a formula floats over one, an atom over the other), and when they meet, a lightbulb.
 */
function ResearchDuo() {
  return <>
    <path d="M14 134 H146" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
    <g className={s.duoL}>
      <g transform="translate(12 69)"><Mini who="research" /></g>
      <text className={s.fieldL} x="22" y="70" fill={INK} style={{ font: 'italic 700 12px var(--font-serif, serif)' }}>{'\u03a3x\u00b2'}</text>
    </g>
    <g className={s.duoR}>
      <g transform="translate(68 69)"><Mini who="lab" /></g>
      <g className={s.fieldR}>
        <ellipse cx="128" cy="66" rx="10" ry="4" fill="none" stroke={INK} strokeWidth="1.4" />
        <ellipse cx="128" cy="66" rx="10" ry="4" fill="none" stroke={INK} strokeWidth="1.4" transform="rotate(60 128 66)" />
        <ellipse cx="128" cy="66" rx="10" ry="4" fill="none" stroke={INK} strokeWidth="1.4" transform="rotate(-60 128 66)" />
        <circle cx="128" cy="66" r="2" fill="#d45b42" />
      </g>
    </g>
    <g className={s.bulb}>
      <g className={s.rays} stroke="#e2a630" strokeWidth="2.2" strokeLinecap="round"><path d="M80 6 v-4 M66 12 l-3 -3 M94 12 l3 -3 M60 24 h-4 M100 24 h4" /></g>
      <path d="M80 12 a11 11 0 0 1 6 20 v4 h-12 v-4 a11 11 0 0 1 6 -20 z" fill="#f6d36b" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M75 39 h10 M76 42 h8" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </g>
  </>
}

export function SherpieScene({ activity, className, footClass, ballClass, armClass, scarfClass }: { activity: Who; className?: string } & SceneOpts) {
  const look = LOOK[activity]
  const scene = SCENES[activity](look.coat, { footClass, ballClass, armClass })
  if (activity === 'research') return (
    <svg viewBox="0 0 160 150" className={`${s.svg} ${className ?? ''}`} data-activity={activity} aria-hidden="true"><ResearchDuo /></svg>
  )
  if (activity === 'blocks') return (
    <svg viewBox="0 0 160 150" className={`${s.svg} ${className ?? ''}`} data-activity={activity} aria-hidden="true">
      <Architect>
        <g className={s.bob}>
          <Body who={activity} />
          {scene.under}
          <Head who={activity} />
        </g>
      </Architect>
    </svg>
  )
  return (
    <svg viewBox="0 0 160 150" className={`${s.svg} ${className ?? ''}`} data-activity={activity} aria-hidden="true">
      <ellipse className={s.shadow} cx="80" cy="134" rx="32" ry="5" fill={INK} opacity=".1" />
      <g className={activity === 'runner' ? undefined : s.bob}>
        <Body who={activity} feet={scene.feet !== false} footClass={activity === 'running' ? [s.runL, s.runR] : footClass} />
        {scene.under}
        <Head who={activity}>{scene.onHead}</Head>
        {look.scarf && <Scarf color={look.scarf} className={scarfClass ?? s.scarfTail} />}
        {scene.top}
      </g>
    </svg>
  )
}

/** Every look a walker can wear: the tribe's outfits (the duo and the architect have their own scenes). */
export type WalkerLook = Exclude<Who, 'research' | 'blocks'>

/**
 * A Sherpie on the move, in one of the tribe's outfits: legs stepping, mittens swinging, a little bounce
 * in every step. Faces right; flip it with CSS to walk the other way. Cropped tight to the character, feet
 * on the bottom edge.
 */
export function SherpieWalker({ look, className }: { look: WalkerLook; className?: string }) {
  const { coat, scarf } = LOOK[look]
  return (
    <svg viewBox="40 6 80 126" className={`${s.svg} ${s.walker} ${className ?? ''}`} aria-hidden="true">
      <ellipse className={s.walkShadow} cx="80" cy="128" rx="26" ry="4" fill={INK} opacity=".12" />
      <g className={s.stride}>
        <Arm d="M62 84 Q55 94 55 103" hand={[55, 104]} coat={coat} className={s.swingBack} />
        <Body who={look} footClass={[s.stepL, s.stepR]} />
        <Head who={look} />
        {scarf && <Scarf color={scarf} className={s.scarfTail} />}
        <Arm d="M98 84 Q105 94 105 103" hand={[105, 104]} coat={coat} className={s.swingFront} />
      </g>
    </svg>
  )
}
