import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  Cable,
  Cpu,
  FileQuestion,
  MapPinned,
  Rocket,
  type LucideIcon,
} from 'lucide-react';
import { scrollProgress, useScrollFrame } from '@/hooks/useScrollFrame';
import { Bot, type Role } from './mascot-parade';

// "The FDE machine": the four areas of expertise as stations on a production
// line. Scrolling runs the belt; a problem rides it, each station's operator
// gets to work and its tasks light up, and it ships as a live system at the
// end. Styles: theme/eigi-machine.css.

const stations: {
  title: string;
  description: string;
  items: string[];
  crew: Role;
}[] = [
  {
    title: 'Discover',
    description: 'Find the problem worth solving.',
    items: [
      'Workflow discovery',
      'Opportunity mapping',
      'Success criteria',
      'Technical feasibility',
      'Delivery roadmap',
    ],
    crew: 'data',
  },
  {
    title: 'Connect',
    description: 'Give intelligence the right context.',
    items: [
      'Data integration',
      'Knowledge retrieval',
      'Access controls',
      'API orchestration',
      'Context design',
    ],
    crew: 'dev',
  },
  {
    title: 'Engineer',
    description: 'Build the system around reality.',
    items: [
      'AI applications',
      'Agent workflows',
      'Product interfaces',
      'Evaluation pipelines',
      'Human oversight',
    ],
    crew: 'builder',
  },
  {
    title: 'Deploy',
    description: 'Make it work beyond the prototype.',
    items: [
      'Production integration',
      'Observability',
      'Reliability testing',
      'Team enablement',
      'Continuous improvement',
    ],
    crew: 'lead',
  },
];

// What the package is at each point on the line.
const forms: { label: string; icon: LucideIcon }[] = [
  { label: 'Problem', icon: FileQuestion },
  { label: 'Mapped', icon: MapPinned },
  { label: 'Connected', icon: Cable },
  { label: 'Built', icon: Cpu },
  { label: 'Live', icon: Rocket },
];

export function Machine({ still }: { still: boolean }) {
  const line = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(still ? 1 : 0);

  useScrollFrame(() => {
    const el = line.current;
    if (still || !el) return;
    // Phones: the belt runs down beside the stations, so follow the column.
    // Wider screens: the belt is at the bottom, so start only once the whole
    // machine (belt included) is on screen, and finish just as the top of
    // the stations reaches the navbar, so the whole run stays in view.
    const vertical = matchMedia('(max-width: 640px)').matches;
    const r = el.getBoundingClientRect();
    const nav = 82; // navbar height plus a little air
    const run = Math.max(innerHeight * 0.25, innerHeight - nav - r.height);
    const next = vertical
      ? scrollProgress(el, 0.82, 0.5)
      : Math.min(1, Math.max(0, (innerHeight - r.bottom) / run));
    el.style.setProperty('--p', next.toFixed(4));
    setP(next);
  });

  useEffect(() => {
    if (still) line.current?.style.setProperty('--p', '1');
  }, [still]);

  const progress = still ? 1 : p;
  const shipped = progress >= 0.985;
  // Which station holds the package, and how far through it it is.
  const at = Math.min(3, Math.floor(progress * 4));
  const within = progress * 4 - at;
  const lit = (i: number) =>
    shipped || i < at ? 5 : i > at ? 0 : Math.min(5, Math.ceil(within * 5));
  const state = (i: number) =>
    lit(i) === 5 ? 'done' : i === at && progress > 0.01 ? 'busy' : 'idle';
  const form = shipped ? forms[4] : progress < 0.02 ? forms[0] : forms[at + 1];
  const Icon = form.icon;

  return (
    <div
      ref={line}
      className="mc-line"
      data-shipped={shipped || undefined}
      style={{ '--p': progress } as CSSProperties}
    >
      <ol className="mc-stations">
        {stations.map((s, i) => (
          <li
            key={s.title}
            className="mc-station"
            data-state={state(i)}
          >
            <span
              className="mc-operator"
              aria-hidden="true"
            >
              <Bot
                crew={s.crew}
                arms={state(i) === 'busy' ? 'wave' : 'rest'}
                shadow={false}
              />
            </span>
            <div className="mc-head">
              <span className="mc-no">0{i + 1}</span>
              <span
                className="mc-lamp"
                aria-hidden="true"
              />
            </div>
            <h3>{s.title}</h3>
            <p>{s.description}</p>
            <ul>
              {s.items.map((item, n) => (
                <li
                  key={item}
                  data-on={n < lit(i) || undefined}
                >
                  {item}
                </li>
              ))}
            </ul>
            <span
              className="mc-chute"
              aria-hidden="true"
            />
          </li>
        ))}
      </ol>

      <div
        className="mc-belt"
        aria-hidden="true"
      >
        <span className="mc-surface" />
        <span className="mc-rollers">
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} />
          ))}
        </span>
        <span className="mc-package">
          <Icon
            size={16}
            strokeWidth={2.2}
          />
          <span className="mc-label">{form.label}</span>
        </span>
        <span className="mc-out">
          <i /> Shipped · in production
        </span>
      </div>
    </div>
  );
}
