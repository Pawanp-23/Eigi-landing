import type { ReactNode } from 'react'

const INK = '#17211f'
const LINE = { stroke: INK, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

/** What a teammate's Sherpie is up to on the back of their card. */
export type Activity = 'coffee' | 'call' | 'football' | 'bike' | 'elder' | 'laptop' | 'music' | 'gaming'

/** Sherpie's face (the same drawing as the mascot), shrunk to sit on a small body. Eyes follow the pointer via useLookAt. */
function Face({ pompom = INK, cheek = '#e2a630' }: { pompom?: string; cheek?: string }) {
  return (
    <g transform="translate(40 2) scale(0.62)">
      <circle cx="64" cy="80" r="42" fill="#fff" stroke={INK} strokeWidth="4.5" />
      <path d="M24 66 C24 18 104 18 104 66 Z" fill={INK} />
      <rect x="19" y="56" width="90" height="16" rx="7" fill={INK} />
      <path d="M26 64 H102" stroke="#fff" strokeWidth="2" strokeDasharray="4 4" />
      <circle cx="64" cy="20" r="9" fill={pompom} stroke={INK} strokeWidth={pompom === INK ? 0 : 3} />
      <g data-eyes>
        <ellipse cx="49" cy="86" rx="5.5" ry="7" fill={INK} />
        <ellipse cx="79" cy="86" rx="5.5" ry="7" fill={INK} />
        <circle cx="51" cy="83" r="1.8" fill="#fff" />
        <circle cx="81" cy="83" r="1.8" fill="#fff" />
      </g>
      <circle cx="38" cy="98" r="5" fill={cheek} opacity=".55" />
      <circle cx="90" cy="98" r="5" fill={cheek} opacity=".55" />
    </g>
  )
}

/** The little body: torso, and legs unless a prop hides them. Arms are drawn per scene. */
function Body({ legs = true, legClass }: { legs?: boolean; legClass?: [string, string] }) {
  return <>
    {legs && <>
      <g className={legClass?.[0]} style={{ transformOrigin: '72px 106px' }}><path d="M72 106 L69 124" {...LINE} /><ellipse cx="67" cy="126" rx="6" ry="3.5" fill={INK} /></g>
      <g className={legClass?.[1]} style={{ transformOrigin: '88px 106px' }}><path d="M88 106 L91 124" {...LINE} /><ellipse cx="93" cy="126" rx="6" ry="3.5" fill={INK} /></g>
    </>}
    <rect x="60" y="72" width="40" height="38" rx="16" fill="#fff" {...LINE} />
  </>
}

const Ball = ({ x, y, r = 9 }: { x: number; y: number; r?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#fff" stroke={INK} strokeWidth="2.5" />
    <path d={`M0 ${-r * 0.42} L${r * 0.4} ${-r * 0.13} L${r * 0.25} ${r * 0.34} L${-r * 0.25} ${r * 0.34} L${-r * 0.4} ${-r * 0.13} Z`} fill={INK} />
  </g>
)

const SCENES: Record<Activity | 'runner', (o: { legClass?: [string, string]; ballClass?: string }) => ReactNode> = {
  coffee: () => <>
    <Body />
    <path d="M62 86 Q52 96 58 104" {...LINE} fill="none" />
    <path d="M98 86 Q108 84 110 92" {...LINE} fill="none" />
    <path d="M104 88 h16 v12 a6 6 0 0 1 -6 6 h-4 a6 6 0 0 1 -6 -6 z" fill="#fff" {...LINE} />
    <path d="M120 92 q6 0 6 5 t-6 5" fill="none" {...LINE} strokeWidth="2.5" />
    <path d="M108 82 q-3 -5 0 -9 t0 -9 M115 82 q-3 -5 0 -9 t0 -9" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" opacity=".55" />
  </>,
  call: () => <>
    <Body />
    <path d="M62 86 Q52 96 58 104" {...LINE} fill="none" />
    <path d="M98 84 Q112 76 108 60" {...LINE} fill="none" />
    <rect x="102" y="40" width="11" height="22" rx="3" fill={INK} transform="rotate(14 107 51)" />
    <path d="M120 38 q6 6 0 14 M126 33 q10 11 0 24" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
    <g transform="translate(16 26)"><rect width="32" height="18" rx="9" fill="#fff" stroke={INK} strokeWidth="2.5" /><circle cx="9" cy="9" r="2" fill={INK} /><circle cx="16" cy="9" r="2" fill={INK} /><circle cx="23" cy="9" r="2" fill={INK} /></g>
  </>,
  football: () => <>
    <Body />
    <path d="M62 84 Q50 74 50 62" {...LINE} fill="none" />
    <path d="M98 86 Q108 96 104 104" {...LINE} fill="none" />
    <Ball x={108} y={124} r={10} />
    <path d="M42 56 l-4 -6 M50 50 l0 -8 M58 56 l4 -6" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
  </>,
  bike: () => <>
    <circle cx="48" cy="126" r="17" fill="none" {...LINE} />
    <circle cx="114" cy="126" r="17" fill="none" {...LINE} />
    <path d="M48 126 L70 104 L100 104 L114 126 M70 104 L82 126 L100 104 M100 104 L104 88 L114 86" fill="none" {...LINE} />
    <Body legs={false} />
    <path d="M70 108 L82 126 M90 108 L82 126" {...LINE} />
    <path d="M98 86 Q108 82 113 86" {...LINE} fill="none" />
    <path d="M62 86 Q70 92 78 90" {...LINE} fill="none" />
    <path d="M16 112 h14 M10 122 h12 M18 132 h10" stroke={INK} strokeWidth="2.5" strokeLinecap="round" opacity=".5" />
  </>,
  elder: () => <>
    <Body />
    <path d="M62 86 Q54 96 60 104" {...LINE} fill="none" />
    <path d="M98 86 Q106 94 110 100" {...LINE} fill="none" />
    <path d="M112 98 L118 132 M112 98 q-2 -8 6 -8" fill="none" stroke="#8a5a2b" strokeWidth="3.5" strokeLinecap="round" />
  </>,
  laptop: () => <>
    <Body />
    <path d="M62 86 Q58 98 72 104 M98 86 Q102 98 88 104" {...LINE} fill="none" />
    <path d="M54 92 h52 l-6 22 h-40 z" fill={INK} />
    <path d="M44 114 h72" {...LINE} strokeWidth="4" />
    <text x="80" y="108" textAnchor="middle" fill="#9fd3b6" style={{ font: '700 10px monospace' }}>{'</>'}</text>
    <path d="M118 34 a10 10 0 1 0 8 14 a8 8 0 1 1 -8 -14 z" fill="#e2a630" stroke={INK} strokeWidth="2" />
  </>,
  music: () => <>
    <Body />
    <path d="M62 86 Q52 96 58 104 M98 86 Q108 96 102 104" {...LINE} fill="none" />
    <path d="M52 50 Q52 14 80 14 Q108 14 108 50" fill="none" stroke={INK} strokeWidth="4" />
    <rect x="46" y="44" width="10" height="18" rx="5" fill="#3a62c2" stroke={INK} strokeWidth="2.5" />
    <rect x="104" y="44" width="10" height="18" rx="5" fill="#3a62c2" stroke={INK} strokeWidth="2.5" />
    <g fill={INK}><path d="M122 30 v14" stroke={INK} strokeWidth="2.5" /><ellipse cx="119" cy="45" rx="4" ry="3" /><path d="M134 46 v12" stroke={INK} strokeWidth="2.5" /><ellipse cx="131" cy="59" rx="4" ry="3" /><path d="M122 30 L134 34 v12" fill="none" stroke={INK} strokeWidth="2.5" /></g>
  </>,
  gaming: () => <>
    <Body />
    <path d="M62 86 Q60 96 66 100 M98 86 Q100 96 94 100" {...LINE} fill="none" />
    <path d="M58 98 q-8 0 -8 10 q0 8 8 6 l6 -4 h32 l6 4 q8 2 8 -6 q0 -10 -8 -10 z" fill="#5b2a6e" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M62 103 v6 M59 106 h6" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    <circle cx="96" cy="104" r="2" fill="#e2a630" /><circle cx="101" cy="107" r="2" fill="#d45b42" />
    <text x="122" y="40" fill={INK} style={{ font: '700 13px var(--font-mono, monospace)' }}>+1</text>
  </>,
  /** The runner on top of the deck: legs and ball animate through classes passed in. */
  runner: ({ legClass, ballClass }) => <>
    <Body legClass={legClass} />
    <path d="M62 84 Q52 78 50 70" {...LINE} fill="none" />
    <path d="M98 84 Q108 92 112 88" {...LINE} fill="none" />
    <g className={ballClass}><Ball x={108} y={124} r={9} /></g>
  </>,
}

/** What sits in front of the face: the wise one's round glasses and white mustache. */
const OVER: Partial<Record<Activity, ReactNode>> = {
  elder: <>
    <g fill="none" stroke={INK} strokeWidth="2.2"><circle cx="70.4" cy="55.3" r="7" /><circle cx="89" cy="55.3" r="7" /><path d="M77.4 55 h4.6 M63.4 54 l-5 -2 M96 54 l5 -2" /></g>
    <path d="M69 67 q5.5 6 10.7 0 q5.2 6 10.7 0" fill="#fff" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
  </>,
}

/** Sherpie doing a thing: a coffee break, a call, football, a ride, the wise elder, late-night shipping, lo-fi, gaming. */
export function SherpieScene({ activity, className, legClass, ballClass }: { activity: Activity | 'runner'; className?: string; legClass?: [string, string]; ballClass?: string }) {
  return (
    <svg viewBox="0 0 160 150" className={className} aria-hidden="true" style={{ overflow: 'visible' }}>
      <ellipse cx="80" cy="134" rx="40" ry="5" fill={INK} opacity=".1" />
      {SCENES[activity]({ legClass, ballClass })}
      <Face pompom={activity === 'elder' ? '#d9dcd9' : INK} cheek={activity === 'gaming' ? '#d45b42' : '#e2a630'} />
      {activity !== 'runner' && OVER[activity]}
    </svg>
  )
}
