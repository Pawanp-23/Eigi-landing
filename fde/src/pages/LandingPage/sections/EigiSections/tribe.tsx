import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCheck,
  ClipboardList,
  Hammer,
  Megaphone,
  Rocket,
  Search,
  Shirt,
  Sun,
  Trophy,
  Waves,
  type LucideIcon,
} from 'lucide-react';
import { useScrollFrame } from '@/hooks/useScrollFrame';
import { Bot, type Look } from './mascot-parade';

// The Sherpas (eigi's forward-deployed engineers, from eigi.ai/humans) as
// a scroll-driven stage, introduced one at a time.
// Avatars are the site's own chibi crew, each in a personal outfit. Styles: theme/eigi-tribe.css.

type Sherpa = {
  name: string;
  role: string;
  line: string;
  look: Look;
  arms?: 'crossed';
  icon: LucideIcon;
  stamp?: string;
};

const sherpas: Sherpa[] = [
  {
    name: 'Yash Pagade',
    role: 'Operations',
    line: 'Blazer on, chaos off.',
    look: {
      top: 'blazer',
      color: '#26324d',
      pants: '#1f2533',
      accent: '#ffffff',
      hair: 'lead',
      eyes: 'shades',
    },
    icon: Briefcase,
  },
  {
    name: 'Rashmin Chaudhari',
    role: 'Chief of Staff',
    line: 'Keeps the tribe moving. Knows where everything is.',
    look: {
      top: 'sweater',
      color: '#7a2e35',
      pants: '#2b2b30',
      accent: '#5e2228',
      hair: 'data',
      eyes: 'round',
    },
    icon: ClipboardList,
  },
  {
    name: 'Sanket Rautel',
    role: 'Senior FDE',
    line: 'Debugs best with an ocean view.',
    look: {
      top: 'holiday',
      color: '#2f8f8a',
      pants: '#e4d6b8',
      shoe: '#fbfaf7',
      accent: '#f2b632',
      hair: 'builder',
      eyes: 'shades',
    },
    icon: Waves,
  },
  {
    name: 'Aryan Seth',
    role: 'FDE',
    line: 'The future’s so bright, he ships in shades.',
    look: {
      top: 'jacket',
      color: '#1c1c1f',
      pants: '#3b4a66',
      accent: '#ffffff',
      hair: 'lead',
      eyes: 'shades',
    },
    icon: Sun,
  },
  {
    name: 'Aarsh Mishra',
    role: 'Senior FDE',
    line: 'Calm voice, clean deploys, zero panic.',
    look: {
      top: 'hoodie',
      color: '#8e9096',
      pants: '#2b2b30',
      shoe: '#fbfaf7',
      accent: '#ffffff',
      hair: 'dev',
      eyes: 'eyes',
    },
    icon: Rocket,
  },
  {
    name: 'Devansh Palaspure',
    role: 'FDE',
    line: 'Spotted at every hackathon worth going to.',
    look: {
      top: 'tee',
      color: '#ee8a2a',
      pants: '#3b4a66',
      shoe: '#fbfaf7',
      accent: '#141414',
      hair: 'builder',
      eyes: 'eyes',
    },
    icon: Trophy,
  },
  {
    name: 'Rushi Daulatkar',
    role: 'Research',
    line: 'Most likely to read the paper. All of it.',
    look: {
      top: 'cardigan',
      color: '#8a5a3c',
      pants: '#2b2b30',
      accent: '#f3efe6',
      hair: 'data',
      eyes: 'round',
    },
    icon: BookOpen,
  },
  {
    name: 'Niraj Jaitgude',
    role: 'Research',
    line: 'Asks why until the answer holds.',
    look: {
      top: 'turtleneck',
      color: '#26324d',
      pants: '#2b2b30',
      hair: 'lead',
      eyes: 'round',
    },
    icon: Search,
  },
  {
    name: 'Joe Francis',
    role: 'Marketing',
    line: 'Smile first, then the story.',
    look: {
      top: 'shirt',
      color: '#bcd3ee',
      pants: '#2b2b30',
      hair: 'builder',
      eyes: 'eyes',
      smile: 'big',
    },
    icon: Megaphone,
  },
  {
    name: 'Pawan Patil',
    role: 'FDE',
    line: 'Built this page. Taught Sherpie to jump. Still not done.',
    look: {
      top: 'tux',
      color: '#1b2236',
      pants: '#141a2a',
      accent: '#d45b42',
      hair: 'lead',
      eyes: 'shades',
      smile: 'smirk',
      sparkle: true,
    },
    icon: Hammer,
    stamp: 'Built this site',
  },
  {
    name: 'Chaitanya Pawar',
    role: 'FDE',
    line: 'Arms crossed, problem solved.',
    look: {
      top: 'tee',
      color: '#1c1c1f',
      pants: '#2b2b30',
      shoe: '#fbfaf7',
      accent: '#d45b42',
      hair: 'data',
      eyes: 'shades',
    },
    arms: 'crossed',
    icon: CheckCheck,
  },
  {
    name: 'Sanchal Dongre',
    role: 'FDE',
    line: 'Suit on, systems up.',
    look: {
      top: 'suit',
      color: '#1d1d20',
      pants: '#1d1d20',
      accent: '#d45b42',
      hair: 'lead',
      eyes: 'shades',
    },
    icon: Shirt,
  },
];

const no = (i: number) => String(i + 1).padStart(2, '0');

// "Meet the tribe": a pinned stage where scrolling pans the camera along the
// Sherpas like a side-scrolling level. The one in the middle steps forward
// and the card below introduces him. With motion off it is a still stage
// you page through with the arrows.
export function Tribe({ still }: { still: boolean }) {
  const run = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const halt = useRef(0);
  const [active, setActive] = useState(0);
  const n = sherpas.length;
  const s = sherpas[active];
  const Icon = s.icon;

  // Continuous camera position (0 to n-1): pans the track and sizes each
  // Sherpa by his distance from the middle.
  const place = (pos: number) => {
    const el = stage.current;
    if (!el) return;
    el.style.setProperty('--pos', pos.toFixed(3));
    el.querySelectorAll<HTMLElement>('.tr-avatar').forEach((a, i) => {
      a.style.setProperty('--d', Math.min(Math.abs(i - pos), 3).toFixed(3));
    });
  };

  useScrollFrame(() => {
    const box = run.current;
    const st = stage.current;
    if (still || !box || !st) return;
    const r = box.getBoundingClientRect();
    const pin = parseFloat(getComputedStyle(st).top) || 0;
    const span = Math.max(1, r.height - st.offsetHeight);
    const p = Math.min(1, Math.max(0, (pin - r.top) / span));
    const pos = p * (n - 1);
    place(pos);
    setActive(Math.round(pos));

    // Everyone marches while the visitor scrolls.
    box.dataset.moving = 'true';
    clearTimeout(halt.current);
    halt.current = window.setTimeout(() => delete box.dataset.moving, 160);
  });

  useEffect(() => {
    if (still) place(active);
  });

  // Arrows and taps: page directly when still, otherwise scroll the camera.
  const go = (i: number) => {
    const target = Math.min(n - 1, Math.max(0, i));
    const box = run.current;
    const st = stage.current;
    if (still || !box || !st) {
      setActive(target);
      return;
    }
    const r = box.getBoundingClientRect();
    const pin = parseFloat(getComputedStyle(st).top) || 0;
    const span = Math.max(1, r.height - st.offsetHeight);
    window.scrollTo({
      top: scrollY + r.top - pin + (target / (n - 1)) * span,
      behavior: 'smooth',
    });
  };

  return (
    <div
      ref={run}
      className="tr-run"
      data-still={still || undefined}
      style={{ '--n': n } as CSSProperties}
    >
      <div
        ref={stage}
        className="tr-stage"
      >
        <div className="tr-hud">
          <span className="tr-hud-label">
            <i aria-hidden="true" /> The tribe · Sherpa <b>{no(active)}</b> /{' '}
            {n}
          </span>
          <span
            className="tr-meter"
            aria-hidden="true"
          >
            {sherpas.map((x, i) => (
              <i
                key={x.name}
                data-on={i <= active || undefined}
                data-now={i === active || undefined}
              />
            ))}
          </span>
        </div>

        <div className="tr-world">
          <svg
            className="tr-hills"
            viewBox="0 0 1600 120"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M0 120 L120 46 L210 92 L330 24 L450 88 L560 40 L690 96 L800 30 L930 90 L1050 36 L1170 94 L1290 28 L1410 86 L1520 44 L1600 80 L1600 120 Z" />
          </svg>
          <div className="tr-track">
            {sherpas.map((x, i) => (
              <button
                key={x.name}
                type="button"
                className="tr-avatar"
                data-active={i === active || undefined}
                aria-label={`Meet ${x.name}`}
                aria-current={i === active || undefined}
                onClick={() => go(i)}
              >
                <Bot
                  crew="lead"
                  arms={x.arms ?? 'rest'}
                  look={x.look}
                />
              </button>
            ))}
          </div>
          <span
            className="tr-ground"
            aria-hidden="true"
          />
        </div>

        <div className="tr-card">
          <button
            type="button"
            className="tr-arrow"
            onClick={() => go(active - 1)}
            disabled={active === 0}
            aria-label="Previous Sherpa"
          >
            <ArrowLeft size={18} />
          </button>
          <div
            key={active}
            className="tr-card-body"
            aria-live="polite"
          >
            <span className="tr-meta">
              No. {no(active)} · {s.role}
            </span>
            <h3 className="tr-name">{s.name}</h3>
            <p className="tr-line">“{s.line}”</p>
            <span className="tr-foot">
              <span className="tr-icon">
                <Icon
                  size={14}
                  strokeWidth={2}
                />
              </span>
              {s.stamp ?? 'Sherpa · on the climb'}
            </span>
          </div>
          <button
            type="button"
            className="tr-arrow"
            onClick={() => go(active + 1)}
            disabled={active === n - 1}
            aria-label="Next Sherpa"
          >
            <ArrowRight size={18} />
          </button>
        </div>

        {!still && (
          <span
            className="tr-hint"
            aria-hidden="true"
          >
            Scroll to meet the tribe ↓
          </span>
        )}
      </div>
    </div>
  );
}
