import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';

// Playful mascots that sneak onto the hero and mess with the real UI: they
// rise from behind buttons and cards, peek in from the page edge, rappel down
// from the header, and climb up from the section below. A small director runs
// at most two acts at a time, only while the hero is on screen. Original
// characters. Styles: theme/eigi-mascots.css.

const INK = '#141414';
const W = 52;
const H = 65;

const SKIN = '#f2d0b1';
// Dark brown hair so it never blends with the black suit sleeves.
const HAIR = '#4a3426';
const SUIT = '#1d1d20';
const SHOE = '#151517';

// The crew: four chibi engineers in black suits and sunglasses; each keeps
// his own hair and one signature detail.
type Role = 'builder' | 'lead' | 'dev' | 'data';
type Arms = 'rest' | 'point' | 'wave' | 'hang' | 'crossed';

// Same suit for everyone; the lead wears the eigi-red tie.
const outfit: Record<Role, { shirt: string; pants: string; tie: string }> = {
  builder: { shirt: SUIT, pants: SUIT, tie: '#141414' },
  lead: { shirt: SUIT, pants: SUIT, tie: '#d45b42' },
  dev: { shirt: SUIT, pants: SUIT, tie: '#141414' },
  data: { shirt: SUIT, pants: SUIT, tie: '#141414' },
};

type Pt = [number, number];
const arms: Record<Arms, { l: string; r: string; lh: Pt; rh: Pt }> = {
  rest: {
    l: 'M21 49 Q15 55 15 61',
    r: 'M43 49 Q49 55 49 61',
    lh: [15, 62],
    rh: [49, 62],
  },
  point: {
    l: 'M21 49 Q15 55 15 61',
    r: 'M43 49 Q52 48 57 44',
    lh: [15, 62],
    rh: [58, 43],
  },
  wave: {
    l: 'M21 49 Q15 55 15 61',
    r: 'M43 49 Q50 42 50 34',
    lh: [15, 62],
    rh: [50, 32],
  },
  hang: {
    l: 'M21 49 Q9 32 28 5',
    r: 'M43 49 Q55 32 36 3',
    lh: [28, 4],
    rh: [36, 2],
  },
  // Folded across the chest (drawn in front of the torso)
  crossed: {
    l: 'M21 49 Q19 56 38 54',
    r: 'M43 49 Q45 57 26 56',
    lh: [39, 54],
    rh: [25, 56],
  },
};

/** A personal outfit for the team badges (the roaming crew wear suits). */
export type Look = {
  top:
    | 'suit'
    | 'blazer'
    | 'hoodie'
    | 'tee'
    | 'shirt'
    | 'sweater'
    | 'cardigan'
    | 'turtleneck'
    | 'jacket'
    | 'holiday'
    | 'vest'
    | 'tux';
  color: string;
  pants: string;
  shoe?: string;
  accent?: string;
  hair: Role;
  eyes: 'shades' | 'round' | 'eyes';
  smile?: 'big' | 'smirk';
  hat?: 'hard';
  /** A small glint by the shades. */
  sparkle?: boolean;
};

const LINE = '#141414';

// Torso details for each kind of top.
function Top({ look }: { look: Look }) {
  const a = look.accent ?? '#ffffff';

  switch (look.top) {
    case 'blazer':
      return (
        <>
          <rect
            x="28.6"
            y="44"
            width="6.8"
            height="20"
            fill={a}
          />
          <path
            d="M27 43.8 L30 53 M37 43.8 L34 53"
            fill="none"
            stroke="#5a6a8a"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle
            cx="26"
            cy="57"
            r="0.9"
            fill="#c8c8c8"
          />
        </>
      );
    case 'hoodie':
      return (
        <>
          <path
            d="M23 44.4 Q32 50.5 41 44.4"
            fill="none"
            stroke="#6b6b72"
            strokeWidth="2.4"
          />
          <path
            d="M29.5 47.4 V52.4 M34.5 47.4 V52.4"
            stroke={a}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M25 58.5 H39"
            stroke="#6b6b72"
            strokeWidth="1.6"
          />
        </>
      );
    case 'tee':
      return (
        <>
          <path
            d="M28 43.8 Q32 47 36 43.8"
            fill="none"
            stroke={LINE}
            strokeWidth="1.4"
          />
          <circle
            cx="37.4"
            cy="51"
            r="2.2"
            fill={a}
          />
        </>
      );
    case 'shirt':
      return (
        <>
          <path
            d="M27.4 43.8 L32 48 L36.6 43.8 L35 47.8 L32 48 L29 47.8 Z"
            fill="#ffffff"
            stroke={LINE}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M32 48 V63"
            stroke="#7a95b8"
            strokeWidth="1.2"
          />
          {[52, 56.5, 61].map((y) => (
            <circle
              key={y}
              cx="32"
              cy={y}
              r="0.8"
              fill="#4a5a78"
            />
          ))}
        </>
      );
    case 'sweater':
      return (
        <>
          <path
            d="M28 43.8 L32 47.6 L36 43.8 L34.5 46.6 L32 47.6 L29.5 46.6 Z"
            fill="#ffffff"
            stroke={LINE}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M20.5 61.5 H43.5"
            stroke={a}
            strokeWidth="1.6"
          />
        </>
      );
    case 'cardigan':
      return (
        <>
          <rect
            x="29"
            y="44"
            width="6"
            height="20"
            fill={a}
          />
          <path
            d="M29 44 V64 M35 44 V64"
            stroke={LINE}
            strokeWidth="1.2"
          />
          {[50, 55, 60].map((y) => (
            <circle
              key={y}
              cx="36.6"
              cy={y}
              r="0.9"
              fill="#f3e6cf"
            />
          ))}
        </>
      );
    case 'turtleneck':
      return (
        <>
          <rect
            x="26"
            y="41.5"
            width="12"
            height="5"
            rx="2.5"
            fill={look.color}
            stroke={LINE}
            strokeWidth="1.4"
          />
          <path
            d="M27 42.8 H37 M27 44.6 H37"
            stroke="#3a4a6a"
            strokeWidth="0.9"
          />
        </>
      );
    case 'jacket':
      return (
        <>
          <rect
            x="28.4"
            y="44"
            width="7.2"
            height="20"
            fill={a}
          />
          <path
            d="M34.2 44 V64"
            stroke="#8a8a90"
            strokeWidth="1.2"
            strokeDasharray="1.4 1.2"
          />
          <path
            d="M26.6 43.8 L28.8 50 L26 51.4 M37.4 43.8 L35.2 50 L38 51.4"
            fill="none"
            stroke="#5a5a60"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </>
      );
    case 'holiday':
      return (
        <>
          <path
            d="M27.4 43.8 L32 49 L36.6 43.8"
            fill="none"
            stroke={LINE}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {[
            [23.5, 50],
            [40, 49],
            [26, 58],
            [37.5, 59],
            [32, 54],
          ].map(([x, y]) => (
            <g
              key={`${x}-${y}`}
              fill={a}
            >
              <circle
                cx={x}
                cy={y}
                r="1.6"
              />
              <circle
                cx={x}
                cy={y}
                r="0.6"
                fill="#ffffff"
              />
            </g>
          ))}
        </>
      );
    case 'vest':
      return (
        <>
          <path
            d="M20.4 47 Q21.5 44.2 27 44.2 V64 H20.4 Z"
            fill="#ee8a2a"
          />
          <path
            d="M43.6 47 Q42.5 44.2 37 44.2 V64 H43.6 Z"
            fill="#ee8a2a"
          />
          <rect
            x="20.4"
            y="55"
            width="23.2"
            height="3"
            fill="#f3f1ea"
          />
        </>
      );
    case 'tux':
      return (
        <>
          <path
            d="M26.4 43.8 L32 52.5 L37.6 43.8 Z"
            fill="#ffffff"
            stroke={LINE}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          {/* Satin peak lapels */}
          <path
            d="M26.4 43.8 L31 53.6 L27.6 52 L24.6 47.4 Z M37.6 43.8 L33 53.6 L36.4 52 L39.4 47.4 Z"
            fill="#0e1322"
            stroke={LINE}
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path
            d="M27.2 46 L30 51.6 M36.8 46 L34 51.6"
            stroke="#4a5677"
            strokeWidth="0.8"
            strokeLinecap="round"
          />
          {/* Bow tie */}
          <path
            d="M28.4 44.6 L31.4 46.2 L28.4 47.8 Z M35.6 44.6 L32.6 46.2 L35.6 47.8 Z"
            fill="#0b0b0d"
            stroke={LINE}
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <rect
            x="31"
            y="45.3"
            width="2"
            height="1.8"
            rx="0.6"
            fill="#0b0b0d"
          />
          {/* Shirt studs and the jacket button */}
          <circle
            cx="32"
            cy="49"
            r="0.55"
            fill="#141414"
          />
          <circle
            cx="32"
            cy="51"
            r="0.55"
            fill="#141414"
          />
          <circle
            cx="32"
            cy="58.5"
            r="1"
            fill="#2d3653"
          />
          {/* eigi-red pocket square */}
          <path
            d="M36.8 50.4 L41.4 50.4 L40.2 52.6 L39.2 51.2 L38.2 52.6 Z"
            fill={a}
            stroke={LINE}
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
          <path
            d="M36.6 52.6 H41.6"
            stroke="#0e1322"
            strokeWidth="1.1"
          />
        </>
      );
    default:
      return <Outfit tie={a} />;
  }
}

function HardHat() {
  return (
    <>
      <path
        d="M13 21 Q13 3 32 3 Q51 3 51 21 Z"
        fill="#f2b632"
        stroke={LINE}
        strokeWidth="2.2"
      />
      <path
        d="M32 4 V18"
        stroke={LINE}
        strokeWidth="1.8"
      />
      <rect
        x="9"
        y="18.5"
        width="46"
        height="4.5"
        rx="2.25"
        fill="#f2b632"
        stroke={LINE}
        strokeWidth="2.2"
      />
    </>
  );
}

function RoundGlasses() {
  return (
    <path
      d="M30 29.5 Q32 28 34 29.5 M20 29.5 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M34 29.5 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0"
      fill="none"
      stroke={LINE}
      strokeWidth="1.7"
    />
  );
}

// An outlined limb (sleeve) with a hand at the end.
function Limb({
  d,
  hand,
  color,
  side,
}: {
  d: string;
  hand: Pt;
  color: string;
  side: 'l' | 'r';
}) {
  return (
    <g className={`mz-arm mz-arm-${side}`}>
      <path
        d={d}
        fill="none"
        stroke={INK}
        strokeWidth="8.4"
        strokeLinecap="round"
      />
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* White shirt cuff, then the hand */}
      <circle
        cx={hand[0]}
        cy={hand[1]}
        r="4.3"
        fill="#ffffff"
        stroke={INK}
        strokeWidth="1.4"
      />
      <circle
        cx={hand[0]}
        cy={hand[1]}
        r="3.1"
        fill={SKIN}
        stroke={INK}
        strokeWidth="1.6"
      />
    </g>
  );
}

function Leg({
  side,
  pants,
  shoe = SHOE,
}: {
  side: 'l' | 'r';
  pants: string;
  shoe?: string;
}) {
  const x = side === 'l' ? 23.5 : 32.5;

  return (
    <g className={`mz-leg mz-leg-${side}`}>
      <rect
        x={x}
        y="61"
        width="8"
        height="12"
        rx="2.5"
        fill={pants}
        stroke={INK}
        strokeWidth="2"
      />
      <path
        d={
          side === 'l'
            ? 'M21.5 78 Q21.5 72 27 72 H32 V78 Z'
            : 'M32 78 V72 H37 Q42.5 72 42.5 78 Z'
        }
        fill={shoe}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </g>
  );
}

function Outfit({ tie }: { tie: string }) {
  return (
    <>
      {/* White shirt in the jacket's V, slim tie, lapels, one button */}
      <path
        d="M26.6 43.8 L32 53 L37.4 43.8 Z"
        fill="#ffffff"
        stroke={INK}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M30.9 45.6 H33.1 L33.9 53.8 L32 56 L30.1 53.8 Z"
        fill={tie}
        stroke={INK}
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M26.6 43.8 L29.6 52.6 M37.4 43.8 L34.4 52.6"
        fill="none"
        stroke="#4a4a50"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle
        cx="32"
        cy="59.5"
        r="1"
        fill="#5a5a60"
      />
    </>
  );
}

function HairAndHat({ role }: { role: Role }) {
  const hair: Record<Role, string> = {
    // Swept-up quiff
    lead: 'M14.5 25 Q12.5 7 30 6.5 Q42 4 48 12 Q51.5 17 49.5 25 Q46 18.5 40 18.5 Q36 15 30 17.5 Q24 15 21 19.5 Q17 20 14.5 25 Z',
    // Side part
    data: 'M14.5 25 Q13 9 30 9 Q51 8 49.5 24 Q44 15 34 15.5 Q24 16 19 21 Q16 22 14.5 25 Z',
    // Short tufted crop
    builder:
      'M14.5 25 Q13 8.5 32 8.5 Q51 8.5 49.5 25 Q46.5 17.5 41 18.5 Q37.5 13.5 32 17.5 Q26.5 13.5 22.5 18.5 Q17.5 18 14.5 25 Z',
    dev: 'M14.5 25 Q13 8.5 32 8.5 Q51 8.5 49.5 25 Q46.5 17.5 41 18.5 Q37.5 13.5 32 17.5 Q26.5 13.5 22.5 18.5 Q17.5 18 14.5 25 Z',
  };

  return (
    <>
      <path
        d={hair[role]}
        fill={HAIR}
        stroke={INK}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {role === 'dev' && (
        <>
          <path
            d="M12.5 27 Q12.5 5.5 32 5.5 Q51.5 5.5 51.5 27"
            fill="none"
            stroke={INK}
            strokeWidth="3.2"
          />
          <rect
            x="8.5"
            y="22"
            width="8"
            height="13"
            rx="4"
            fill={INK}
          />
          <rect
            x="47.5"
            y="22"
            width="8"
            height="13"
            rx="4"
            fill={INK}
          />
        </>
      )}
    </>
  );
}

// Black sunglasses with a small glint, worn by the whole crew.
function Shades() {
  return (
    <g className="mz-shades">
      <path
        d="M19.6 28.5 L14.8 27.6 M44.4 28.5 L49.2 27.6 M30.6 28.6 Q32 27.4 33.4 28.6"
        fill="none"
        stroke={INK}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <rect
        x="19.2"
        y="26"
        width="11.6"
        height="7.6"
        rx="3.2"
        fill="#0d0d0f"
        stroke={INK}
        strokeWidth="1.4"
      />
      <rect
        x="33.2"
        y="26"
        width="11.6"
        height="7.6"
        rx="3.2"
        fill="#0d0d0f"
        stroke={INK}
        strokeWidth="1.4"
      />
      <path
        d="M21.6 28.4 L24 27.2 M35.6 28.4 L38 27.2"
        stroke="#ffffff"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.7"
      />
    </g>
  );
}

export function Bot({
  crew: role,
  arms: pose,
  shadow = true,
  tie,
  look: wear,
}: {
  crew: Role;
  arms: Arms;
  shadow?: boolean;
  /** Overrides the role's tie colour. */
  tie?: string;
  /** A personal outfit instead of the crew suit (team badges). */
  look?: Look;
}) {
  const suit = outfit[role];
  const look = wear
    ? { shirt: wear.color, pants: wear.pants, tie: wear.accent ?? suit.tie }
    : suit;
  const a = arms[pose];
  const hanging = pose === 'hang';
  const crossed = pose === 'crossed';
  const eyes = wear?.eyes ?? 'shades';
  const limbs = (
    <>
      <Limb
        side="l"
        d={a.l}
        hand={a.lh}
        color={look.shirt}
      />
      <Limb
        side="r"
        d={a.r}
        hand={a.rh}
        color={look.shirt}
      />
    </>
  );

  return (
    <svg
      className="mz-svg"
      viewBox="0 0 64 80"
      aria-hidden="true"
    >
      {shadow && !hanging && (
        <ellipse
          className="mz-shadow"
          cx="32"
          cy="79"
          rx="15"
          ry="1.8"
        />
      )}
      <Leg
        side="l"
        pants={look.pants}
        shoe={wear?.shoe}
      />
      <Leg
        side="r"
        pants={look.pants}
        shoe={wear?.shoe}
      />
      {!hanging && !crossed && limbs}
      <rect
        x="19"
        y="43"
        width="26"
        height="22"
        rx="9"
        fill={look.shirt}
        stroke={INK}
        strokeWidth="2.2"
      />
      {wear ? <Top look={wear} /> : <Outfit tie={tie ?? look.tie} />}
      {crossed && limbs}
      <circle
        cx="14.5"
        cy="29"
        r="3.4"
        fill={SKIN}
        stroke={INK}
        strokeWidth="1.8"
      />
      <circle
        cx="49.5"
        cy="29"
        r="3.4"
        fill={SKIN}
        stroke={INK}
        strokeWidth="1.8"
      />
      <ellipse
        cx="32"
        cy="27"
        rx="18"
        ry="17"
        fill={SKIN}
        stroke={INK}
        strokeWidth="2.2"
      />
      <HairAndHat role={wear?.hair ?? role} />
      {wear?.hat === 'hard' && <HardHat />}
      <path
        d="M22.5 24.6 L27.5 24 M36.5 24 L41.5 24.6"
        stroke={INK}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <g className="mz-eyes">
        {[25, 39].map((x) => (
          <g
            key={x}
            className="mz-eye"
          >
            <ellipse
              cx={x}
              cy="29.5"
              rx="2.5"
              ry="3.1"
              fill={INK}
            />
            <circle
              cx={x + 0.9}
              cy="28.4"
              r="0.9"
              fill="#ffffff"
            />
          </g>
        ))}
      </g>
      {eyes === 'shades' && <Shades />}
      {eyes === 'round' && <RoundGlasses />}
      <path
        d={
          wear?.smile === 'big'
            ? 'M28 34.6 Q32 40 36 34.6 Z'
            : wear?.smile === 'smirk'
              ? 'M28.8 36.2 Q32.6 37.8 35.8 34.4'
              : 'M29 35.5 Q32 38.2 35 35.5'
        }
        fill={wear?.smile === 'big' ? '#ffffff' : 'none'}
        stroke={INK}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {wear?.sparkle && (
        <path
          className="mz-sparkle"
          d="M48.5 19.5 l1.1 -3.3 l1.1 3.3 l3.3 1.1 l-3.3 1.1 l-1.1 3.3 l-1.1 -3.3 l-3.3 -1.1 Z"
          fill="#f2b632"
          stroke={INK}
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
      )}
      {hanging && limbs}
    </svg>
  );
}

export type { Role, Arms };

/* ---------------------------------------------------------------- acts */

type Box = {
  left: number;
  top: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
};

type Placement = {
  left: number;
  top: number;
  clip?: string;
  vars?: Record<string, string>;
  side?: 'right' | 'left';
};

type ActDef = {
  id: string;
  group: string; // acts in the same group never overlap
  target: string;
  pose: string;
  role: Role;
  arms: Arms;
  ms: number;
  say: string;
  sayAt: number;
  place: (el: HTMLElement, box: (el: Element) => Box, band: Box) => Placement;
  effects?: [number, (el: HTMLElement) => void][];
};

// Hide everything below the element's bottom edge ("behind" the thing below).
const behindBelow = 'inset(-400px -400px 0 -400px)';
const behindRight = 'inset(-400px 0 -400px -400px)';

const replay = (el: Element, className: string) => {
  el.classList.remove(className);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(className);
  setTimeout(() => el.classList.remove(className), 700);
};

const acts: ActDef[] = [
  {
    // Rises from behind the main button, sits on it, and bonks it.
    id: 'sit',
    group: 'cta',
    target: '.e-hero .e-actions .e-btn-dark',
    pose: 'sit',
    role: 'builder',
    arms: 'rest',
    ms: 9000,
    say: 'Comfy seat!',
    sayAt: 0.32,
    place: (el, box) => {
      const r = box(el);
      return {
        left: r.left + r.width * 0.64 - W / 2,
        // Hips (y≈64 of 80) rest on the button's top edge; everything below
        // that edge is hidden, so he never covers the label.
        top: r.top - H + 13,
        clip: 'inset(-400px -400px 13px -400px)',
      };
    },
    effects: [
      [0.52, (el) => replay(el, 'mz-bonk')],
      [0.6, (el) => replay(el, 'mz-bonk')],
    ],
  },
  {
    // Climbs over the top of the stage card and presses "next".
    id: 'tab',
    group: 'console-top',
    target: '.e-console',
    pose: 'tab',
    role: 'lead',
    arms: 'point',
    ms: 8000,
    say: 'Next stage!',
    sayAt: 0.5,
    place: (el, box) => {
      const r = box(el);
      return {
        left: r.left + r.width * 0.22,
        top: r.top - H + 2,
        clip: behindBelow,
        // A few steps along the card's top edge before pressing.
        vars: { '--walk': `${Math.min(56, r.width * 0.12)}px` },
      };
    },
    effects: [[0.5, () => window.dispatchEvent(new Event('eigi:next-stage'))]],
  },
  {
    // Pops up behind the card by the status tag and offers a high five.
    id: 'tag',
    group: 'console-top',
    target: '.e-console .e-tag-green',
    pose: 'tag',
    role: 'builder',
    arms: 'wave',
    ms: 7000,
    say: 'High five!',
    sayAt: 0.4,
    place: (el, box) => {
      const tag = box(el);
      const card = box(el.closest('.e-console') ?? el);
      return {
        left: tag.left + tag.width / 2 - W / 2,
        top: card.top - H + 2,
        clip: behindBelow,
      };
    },
    effects: [[0.48, (el) => replay(el, 'mz-pulse')]],
  },
  {
    // Hides behind the stage card's left side and peeks around it.
    id: 'side',
    group: 'console-side',
    target: '.e-console',
    pose: 'side',
    role: 'dev',
    arms: 'wave',
    ms: 8200,
    say: 'Psst, over here',
    sayAt: 0.6,
    place: (el, box) => {
      const r = box(el);
      return {
        // Wrapper ends exactly at the card's outer edge: that edge hides him.
        left: r.left - W,
        // Feet on the same floor line as the card's bottom edge.
        top: r.bottom - H,
        clip: behindRight,
        // The card hides everything to the right, so talk to the left.
        side: 'left',
      };
    },
  },
  {
    // Pops up at the left of the engagement card, walks over to check the
    // stage status, turns around, walks back and hides again.
    id: 'stroll',
    group: 'eng-top',
    target: '.e-eng',
    pose: 'stroll',
    role: 'data',
    arms: 'rest',
    ms: 12000,
    say: 'All on track ✓',
    sayAt: 0.5,
    place: (el, box) => {
      const r = box(el);
      const status = el.querySelector('.e-eng-status');
      const s = status ? box(status) : null;
      const left = r.left + 24;
      // Walk to just above the stage status, or most of the way across.
      const stop = s ? s.left + s.width / 2 - W / 2 : r.right - 160;
      return {
        left,
        top: r.top - H + 3,
        clip: behindBelow,
        vars: { '--run': `${Math.max(80, stop - left)}px` },
      };
    },
  },
];

type Running = {
  key: number;
  def: ActDef;
  el: HTMLElement;
  place: Placement;
  /** Re-measures the target, so the act stays put if the layout shifts. */
  measure: () => Placement;
};

function Act({ run, onDone }: { run: Running; onDone: (key: number) => void }) {
  const { def, el, place, key, measure } = run;
  // Text stays while the bubble fades out, so it never shows empty.
  const [talk, setTalk] = useState({ text: '', on: false });
  const [hop, setHop] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);

  // Stay attached to the target for the whole act: fonts loading, images
  // arriving or text reflowing can move it after the act started.
  useEffect(() => {
    let frame = 0;
    const follow = () => {
      const node = wrap.current;
      if (node) {
        const next = measure();
        node.style.left = `${next.left}px`;
        node.style.top = `${next.top}px`;
      }
      frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);

    return () => cancelAnimationFrame(frame);
  }, [measure]);

  useEffect(() => {
    const timers = [
      setTimeout(() => onDone(key), def.ms),
      setTimeout(
        () => setTalk({ text: def.say, on: true }),
        def.ms * def.sayAt,
      ),
      ...(def.effects ?? []).map(([at, fx]) =>
        setTimeout(() => fx(el), def.ms * at),
      ),
    ];

    return () => timers.forEach(clearTimeout);
  }, [def, el, key, onDone]);

  useEffect(() => {
    if (!talk.on) return;
    const timer = setTimeout(
      () => setTalk((value) => ({ ...value, on: false })),
      1900,
    );

    return () => clearTimeout(timer);
  }, [talk, hop]);

  return (
    <div
      ref={wrap}
      className={`mz-act mz-${def.pose}`}
      style={
        {
          left: place.left,
          top: place.top,
          clipPath: place.clip,
          '--ms': `${def.ms}ms`,
          ...place.vars,
        } as CSSProperties
      }
    >
      <span
        className={`mz-bubble ${place.side ? `mz-bubble-${place.side}` : ''}`}
        data-show={talk.on || undefined}
      >
        {talk.text}
      </span>
      <div className="mz-mover">
        <button
          type="button"
          tabIndex={-1}
          className="mz-bot"
          aria-label="Say hi"
          onClick={() => {
            setHop((value) => value + 1);
            setTalk({ text: 'Hi!', on: true });
          }}
        >
          <span
            key={hop}
            className={`mz-figure ${hop ? 'is-hop' : ''}`}
          >
            <span className="mz-sway">
              <Bot
                crew={def.role}
                arms={def.arms}
                shadow={def.pose !== 'sit'}
              />
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}

export function MascotParade({ still }: { still: boolean }) {
  const layer = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState<Running[]>([]);
  const live = useRef<Running[]>([]);

  useEffect(() => {
    live.current = running;
  }, [running]);

  const done = useCallback(
    (key: number) => setRunning((list) => list.filter((a) => a.key !== key)),
    [],
  );

  useEffect(() => {
    const band = document.querySelector('.e-hero-band');
    const stages = [band, document.querySelector('#engagement')].filter(
      (el): el is Element => !!el,
    );

    if (still || !band) return;

    let visible = false,
      next = 0,
      last = '';

    const seen = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) =>
        e.isIntersecting ? seen.add(e.target) : seen.delete(e.target),
      );
      visible = seen.size > 0;
    });
    stages.forEach((el) => observer.observe(el));

    const box = (el: Element): Box => {
      const base = layer.current!.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      return {
        left: r.left - base.left,
        top: r.top - base.top,
        width: r.width,
        height: r.height,
        right: r.right - base.left,
        bottom: r.bottom - base.top,
      };
    };

    const tick = () => {
      if (!visible || document.hidden || !layer.current) return;
      if (live.current.length) return;

      // One act at a time, in a fixed order, so it always reads clearly.
      const from = (acts.findIndex((a) => a.id === last) + 1) % acts.length;
      const options = [...acts.slice(from), ...acts.slice(0, from)];

      for (const def of options) {
        const el = document.querySelector<HTMLElement>(def.target);
        const r = el?.getBoundingClientRect();
        // Only perform where the visitor can see it.
        if (!el || !r || !r.width || r.bottom < 60 || r.top > innerHeight - 40)
          continue;
        const place = def.place(el, box, box(band));
        last = def.id;
        next += 1;
        const measure = () => def.place(el, box, box(band));
        const run = { key: next, def, el, place, measure };
        setRunning((list) => [...list, run]);
        live.current = [...live.current, run];
        return;
      }
    };

    // Positions are measured when an act starts; if the layout changes, send
    // everyone off stage so nobody is left floating where a card used to be.
    let width = innerWidth;
    const reflow = () => {
      if (innerWidth === width) return;
      width = innerWidth;
      live.current = [];
      setRunning([]);
    };

    const first = setTimeout(tick, 1400);
    const timer = setInterval(tick, 1800);
    addEventListener('resize', reflow);

    return () => {
      clearTimeout(first);
      clearInterval(timer);
      removeEventListener('resize', reflow);
      observer.disconnect();
      setRunning([]);
    };
  }, [still]);

  return (
    <div
      ref={layer}
      className="mz-layer"
      aria-hidden="true"
    >
      {!still &&
        running.map((run) => (
          <Act
            key={run.key}
            run={run}
            onDone={done}
          />
        ))}
    </div>
  );
}
