import type { ReactNode } from 'react'
import s from './SherpieScene.module.css'

const INK = '#17211f'
const LINE = { stroke: INK, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' }

/** What a teammate's Sherpie is up to on the back of their card. */
export type Activity = 'coffee' | 'call' | 'football' | 'bike' | 'elder' | 'laptop' | 'music' | 'gaming'

/** Each character's outfit: a puffer jacket (or jersey, cardigan, hoodie) and a scarf. */
const OUTFIT: Record<Activity | 'runner', { coat: string; scarf: string }> = {
  coffee: { coat: '#2f8a5e', scarf: '#e2a630' },
  call: { coat: '#3a62c2', scarf: '#e2a630' },
  football: { coat: '#d45b42', scarf: '#ffffff' },
  bike: { coat: '#e2a630', scarf: '#2f8a5e' },
  elder: { coat: '#9a6a3c', scarf: '#d45b42' },
  laptop: { coat: '#2a7f86', scarf: '#e2a630' },
  music: { coat: '#3a62c2', scarf: '#d45b42' },
  gaming: { coat: '#6b3a80', scarf: '#9fd3b6' },
  runner: { coat: '#2f8a5e', scarf: '#e2a630' },
}

/**
 * Sherpie's face, exactly the mascot's (oval eyes with one shine, warm cheeks, no mouth), with a fluffy pom-pom.
 * The eyes follow the pointer (useLookAt moves [data-eyes]) and blink.
 */
function Face({ pompom = INK, children }: { pompom?: string; children?: ReactNode }) {
  const fluff = pompom === INK ? '#2b3532' : '#ffffff'
  return (
    <g className={s.head}>
      <g transform="translate(40 2) scale(0.62)">
        <circle cx="64" cy="80" r="42" fill="#fff" stroke={INK} strokeWidth="4.5" />
        <path d="M24 66 C24 18 104 18 104 66 Z" fill={INK} />
        <rect x="19" y="56" width="90" height="16" rx="7" fill={INK} />
        <path d="M26 64 H102" stroke="#fff" strokeWidth="2" strokeDasharray="4 4" />
        <g data-eyes>
          <g className={s.lid}>
            <ellipse cx="49" cy="86" rx="5.5" ry="7" fill={INK} />
            <ellipse cx="79" cy="86" rx="5.5" ry="7" fill={INK} />
            <circle cx="51" cy="83" r="1.8" fill="#fff" />
            <circle cx="81" cy="83" r="1.8" fill="#fff" />
          </g>
        </g>
        <circle cx="38" cy="98" r="5" fill="#e2a630" opacity=".55" />
        <circle cx="90" cy="98" r="5" fill="#e2a630" opacity=".55" />
      </g>
      {/* the fluffy pom-pom, wobbling on top */}
      <g className={s.pompom}>
        {/* a light pom-pom gets an ink outline: the same puffs drawn underneath with a stroke */}
        {pompom !== INK && <g fill={pompom} stroke={INK} strokeWidth="2.4">
          <circle cx="79.7" cy="16" r="6" /><circle cx="75" cy="18.4" r="4.4" /><circle cx="84.4" cy="18.4" r="4.4" /><circle cx="76.6" cy="12.8" r="4" /><circle cx="82.8" cy="12.8" r="4" />
        </g>}
        <circle cx="79.7" cy="16" r="6" fill={pompom} />
        <circle cx="75" cy="18.4" r="4.4" fill={pompom} /><circle cx="84.4" cy="18.4" r="4.4" fill={pompom} />
        <circle cx="76.6" cy="12.8" r="4" fill={pompom} /><circle cx="82.8" cy="12.8" r="4" fill={pompom} />
        <circle cx="77.8" cy="14.2" r="1.5" fill={fluff} opacity=".7" /><circle cx="82.4" cy="17.6" r="1.1" fill={fluff} opacity=".7" />
      </g>
      {/* glasses, headphones: whatever sits on the head moves with it */}
      {children}
    </g>
  )
}

/** The puffer: a quilted jacket with a zip, little sneakers, and a scarf (drawn after the head, round the neck). */
function Body({ coat, feet = true, footClass, jersey = false }: { coat: string; feet?: boolean; footClass?: [string, string]; jersey?: boolean }) {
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
      ? <text x="80" y="102" textAnchor="middle" fill="#fff" style={{ font: '800 15px var(--font-display, sans-serif)' }}>10</text>
      : <>
          <path d="M60 89 Q80 94 100 89 M60 101 Q80 106 100 101" stroke={INK} strokeWidth="1.8" opacity=".35" fill="none" />
          <path d="M80 80 V111" stroke={INK} strokeWidth="1.6" opacity=".45" />
          <circle cx="80" cy="84" r="1.6" fill="#fff" opacity=".8" />
        </>}
  </>
}

function Scarf({ color, className }: { color: string; className?: string }) {
  return <>
    <g className={className}><path d="M89 84 l6 13 l-7.5 1 z" fill={color} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" /></g>
    <rect x="62" y="77" width="36" height="8.5" rx="4.25" fill={color} stroke={INK} strokeWidth="2.4" />
  </>
}

/** A puffy sleeve in the jacket's colour, ending in a round mitten. */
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
type Scene = { under: ReactNode; over?: ReactNode; jersey?: boolean; feet?: boolean }

/** Each scene: arms and props behind the head (under) and, for a few, in front of it (over). */
const SCENES: Record<Activity | 'runner', (coat: string, o: SceneOpts) => Scene> = {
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
      <Arm coat={coat} d="M98 86 Q110 78 108 64" hand={[108, 62]} />
      <rect x="102" y="40" width="11" height="22" rx="3.5" fill={INK} transform="rotate(14 107 51)" />
      <g className={s.waves}><path d="M120 38 q6 6 0 14" /><path d="M126 33 q10 11 0 24" /></g>
      <g transform="translate(14 22)">
        <rect width="34" height="19" rx="9.5" fill="#fff" stroke={INK} strokeWidth="2.6" />
        <g className={s.typing}><circle cx="10" cy="9.5" r="2.2" /><circle cx="17" cy="9.5" r="2.2" /><circle cx="24" cy="9.5" r="2.2" /></g>
      </g>
    </>,
  }),
  football: coat => ({
    jersey: true,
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
    over: <>
      <g fill="none" stroke={INK} strokeWidth="2.2"><circle cx="70.4" cy="55.3" r="7" /><circle cx="89" cy="55.3" r="7" /><path d="M77.4 55 h4.6 M63.4 54 l-5 -2 M96 54 l5 -2" /></g>
      <path d="M69 67 q5.5 6 10.7 0 q5.2 6 10.7 0" fill="#fff" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
    </>,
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
    over: <>
      <path d="M52 50 Q52 14 80 14 Q108 14 108 50" fill="none" stroke={INK} strokeWidth="4.2" strokeLinecap="round" />
      <rect x="45" y="43" width="11" height="19" rx="5.5" fill="#3a62c2" stroke={INK} strokeWidth="2.6" />
      <rect x="104" y="43" width="11" height="19" rx="5.5" fill="#3a62c2" stroke={INK} strokeWidth="2.6" />
    </>,
  }),
  gaming: coat => ({
    under: <>
      <path d="M58 98 q-9 0 -9 11 q0 9 9 7 l6 -4 h32 l6 4 q9 2 9 -7 q0 -11 -9 -11 z" fill="#4a2559" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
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

/** Sherpie doing a thing, in a puffer and a scarf: a coffee break, a call, football, a ride, the wise one, late-night shipping, lo-fi, gaming. */
export function SherpieScene({ activity, className, footClass, ballClass, armClass, scarfClass }: { activity: Activity | 'runner'; className?: string } & SceneOpts) {
  const { coat, scarf } = OUTFIT[activity]
  const scene = SCENES[activity](coat, { footClass, ballClass, armClass })
  return (
    <svg viewBox="0 0 160 150" className={`${s.svg} ${className ?? ''}`} data-activity={activity} aria-hidden="true">
      <ellipse className={s.shadow} cx="80" cy="134" rx="32" ry="5" fill={INK} opacity=".1" />
      <g className={activity === 'runner' ? undefined : s.bob}>
        <Body coat={coat} feet={scene.feet !== false} footClass={footClass} jersey={scene.jersey} />
        {scene.under}
        <Face pompom={activity === 'elder' ? '#e4e6e3' : INK}>{scene.over}</Face>
        <Scarf color={scarf} className={scarfClass ?? s.scarfTail} />
      </g>
    </svg>
  )
}
