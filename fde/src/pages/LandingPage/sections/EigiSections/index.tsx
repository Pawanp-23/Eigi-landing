import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import {
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  AudioLines,
  BrainCircuit,
  Database,
  Network,
  ScanText,
  Search,
  ShieldCheck,
  Workflow,
} from 'lucide-react';
import { scrollProgress, useScrollFrame } from '@/hooks/useScrollFrame';
import { Engagement } from './engagement';
import { Machine } from './machine';
import { Tribe } from './tribe';

// Sections styled after the main eigi.ai site: warm paper, ink outlines,
// offset shadows, mono eyebrows and serif accents. Styles: theme/eigi-clean.css.
// Motion is CSS-driven and switched off by `:root[data-motion='still']`.

// Stagger index consumed by CSS (`--i`) for cascading entrances.
export const stagger = (i: number) => ({ '--i': i }) as CSSProperties;

function Rise({ text, start = 0 }: { text: string; start?: number }) {
  return (
    <>
      {text.split(' ').map((word, i) => (
        <span key={i}>
          <span
            className="e-rise"
            style={stagger(start + i)}
          >
            {word}
          </span>{' '}
        </span>
      ))}
    </>
  );
}

// Types a phrase, holds it, then moves on to the next. Static when motion is off.
function Typewriter({ lines, still }: { lines: string[]; still: boolean }) {
  const [line, setLine] = useState(0);
  const [count, setCount] = useState(0);
  const text = lines[line];

  useEffect(() => {
    if (still) return;
    const done = count >= text.length;
    const timer = setTimeout(
      () => {
        if (done) {
          setLine((line + 1) % lines.length);
          setCount(0);
        } else setCount(count + 1);
      },
      done ? 2600 : 38,
    );

    return () => clearTimeout(timer);
  }, [count, line, text, lines.length, still]);

  return (
    <span className="e-type">
      <span className="sr-only">{lines[0]}</span>
      <span aria-hidden="true">{still ? lines[0] : text.slice(0, count)}</span>
      {!still && (
        <span
          className="e-caret"
          aria-hidden="true"
        />
      )}
    </span>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="e-eyebrow">
      <i aria-hidden="true" />
      {children}
    </p>
  );
}

const stages = [
  {
    name: 'Mission',
    title: 'Your mission.',
    detail:
      'Start with the problem you want to solve. We work with your team to define what a useful outcome looks like.',
    tags: ['Your ambition', 'Your constraints', 'A shared direction'],
  },
  {
    name: 'Engineers',
    title: 'Our engineers.',
    detail:
      'Engineers embedded with your people, connecting the data, tools, and decisions that make your business work.',
    tags: ['Embedded team', 'Connected context', 'Working prototypes'],
  },
  {
    name: 'Problem',
    title: 'Closer to the problem.',
    detail:
      'Build around real workflows. Test with the people who use the product, and refine it through honest feedback.',
    tags: ['Real workflows', 'Continuous feedback', 'Measured quality'],
  },
  {
    name: 'Solution',
    title: 'Faster to the deployed solution.',
    detail:
      'Take the system into everyday use, with evaluation, monitoring, and a clear plan for ownership.',
    tags: ['Production integration', 'Evaluation', 'Team handover'],
  },
];

const STAGE_MS = 6000;

export function Hero({ contact, still }: { contact: string; still: boolean }) {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const band = useRef<HTMLElement>(null);
  const stage = stages[active];

  // Any manual choice hands control to the visitor; the tour stops.
  const choose = (index: number) => {
    setAuto(false);
    setActive(index);
  };

  // A mascot can press "next" on the stage card without ending the tour.
  useEffect(() => {
    const next = () => setActive((value) => (value + 1) % stages.length);

    addEventListener('eigi:next-stage', next);

    return () => removeEventListener('eigi:next-stage', next);
  }, []);

  // Dots brighten around the pointer, like light falling on graph paper.
  useEffect(() => {
    const el = band.current;
    const fine = matchMedia('(hover: hover) and (pointer: fine)');

    if (!el || still || !fine.matches) return;

    const move = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      el.style.setProperty('--my', `${event.clientY - rect.top}px`);
      el.dataset.lit = 'true';
    };
    const leave = () => delete el.dataset.lit;

    el.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerleave', leave);

    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      leave();
    };
  }, [still]);

  return (
    <section
      ref={band}
      className="e-hero-band"
      aria-labelledby="hero-title"
    >
      <div className="e-hero e-wrap">
        <div className="e-hero-copy">
          <Eyebrow>
            <span className="e-enter">Forward deployed engineer</span>
          </Eyebrow>
          <h1 id="hero-title">
            <span className="e-line">
              <Rise text="Your mission." />
            </span>
            <em className="e-line e-underlined">
              <Rise
                text="Our engineers."
                start={2}
              />
              <svg
                className="e-scribble"
                viewBox="0 0 300 18"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M3 13 C 60 4, 120 4, 170 9 S 260 15, 297 6"
                  pathLength={1}
                />
              </svg>
            </em>
          </h1>
          <p
            className="e-hero-lead e-enter"
            style={stagger(5)}
          >
            Closer to the problem. Faster to the deployed solution.
          </p>
          <p
            className="e-hero-text e-enter"
            style={stagger(6)}
          >
            We embed with your team to design, build, and deploy AI products and
            systems that work in the real world.
          </p>
          <div
            className="e-actions e-enter"
            style={stagger(7)}
          >
            <a
              className="e-btn e-btn-dark"
              href={contact}
              target="_blank"
              rel="noopener noreferrer"
            >
              Let’s build together <ArrowUpRight size={16} />
            </a>
            <a
              className="e-btn"
              href="#capabilities"
            >
              Explore our work <ArrowDown size={15} />
            </a>
          </div>
        </div>

        <div
          className="e-console-wrap e-enter"
          style={stagger(4)}
        >
          <div className="e-card e-console">
            <div className="e-console-head">
              <span>From ambition to execution</span>
              <span className="e-tag e-tag-green">
                <i aria-hidden="true" /> Four stages, one team
              </span>
            </div>
            <div
              className="e-console-tabs"
              role="tablist"
              aria-label="Our engineering approach"
            >
              {stages.map((item, index) => (
                <button
                  id={`stage-tab-${index}`}
                  key={item.name}
                  role="tab"
                  aria-selected={active === index}
                  aria-controls="stage-panel"
                  tabIndex={active === index ? 0 : -1}
                  onClick={() => choose(index)}
                  onKeyDown={(event) => {
                    let next = index;
                    if (event.key === 'ArrowRight')
                      next = (index + 1) % stages.length;
                    else if (event.key === 'ArrowLeft')
                      next = (index + stages.length - 1) % stages.length;
                    else if (event.key === 'Home') next = 0;
                    else if (event.key === 'End') next = stages.length - 1;
                    else return;
                    event.preventDefault();
                    choose(next);
                    document.getElementById(`stage-tab-${next}`)?.focus();
                  }}
                >
                  <span>0{index + 1}</span>
                  {item.name}
                  {auto && !still && active === index && (
                    <i
                      className="e-tab-timer"
                      style={{ animationDuration: `${STAGE_MS}ms` }}
                      onAnimationEnd={() =>
                        setActive((active + 1) % stages.length)
                      }
                      aria-hidden="true"
                    />
                  )}
                </button>
              ))}
            </div>
            <div
              id="stage-panel"
              role="tabpanel"
              aria-labelledby={`stage-tab-${active}`}
              tabIndex={0}
              className="e-console-panel"
            >
              <div key={active}>
                <h2>{stage.title}</h2>
                <p>{stage.detail}</p>
                <ul className="e-flow e-flow-pop">
                  {stage.tags.map((tag, i) => (
                    <li
                      key={tag}
                      style={stagger(i)}
                    >
                      <span>{i + 1}</span>
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="e-console-foot">
              <i aria-hidden="true" />
              <Typewriter
                still={still}
                lines={[
                  'Engineers on your team. From day one.',
                  'Close to the problem. Committed to the outcome.',
                  'Your ambition. A shared direction.',
                ]}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const approachCopy =
  'We go where the work happens. Embedded with your team, we connect your data, tools, and ideas to build AI that moves your business forward.';

// Dark ink panel, as on eigi.ai. The statement lights up word by word as it
// scrolls through the viewport (CSS reads `--p`; see `.e-scrub`).
// The engagement view on a screen of its own, right after the hero.
export function EngagementSection({ still }: { still: boolean }) {
  return (
    <section
      id="engagement"
      className="e-section e-wrap"
      aria-labelledby="engagement-heading"
    >
      <div
        className="e-heading e-heading-row"
        data-reveal
      >
        <div>
          <Eyebrow>01 · In practice · A live engagement</Eyebrow>
          <h2
            id="engagement-heading"
            className="e-h2"
          >
            From first week to production.
            <em>Watch an engagement run.</em>
          </h2>
        </div>
      </div>
      <Engagement still={still} />
    </section>
  );
}

export function Approach() {
  const panel = useRef<HTMLDivElement>(null);
  const words = approachCopy.split(' ');

  useScrollFrame(() => {
    if (panel.current)
      panel.current.style.setProperty(
        '--p',
        scrollProgress(panel.current, 0.9, 0.55).toFixed(3),
      );
  });

  return (
    <section
      id="approach"
      className="e-section e-wrap e-section-flush"
    >
      <div
        ref={panel}
        className="e-ink-panel"
        style={{ '--n': words.length } as CSSProperties}
      >
        <div className="e-ink-top">
          <Eyebrow>02 · The eigi approach</Eyebrow>
          <span className="e-ink-mark">Close to the problem</span>
        </div>
        <h2 className="e-h2">
          We go to your client.
          <em>
            We make AI{' '}
            <span
              className="e-roll"
              aria-hidden="true"
            >
              <span>
                <span>work.</span>
                <span>useful.</span>
                <span>reliable.</span>
                <span>stick.</span>
                <span>work.</span>
              </span>
            </span>
            <span className="sr-only">work.</span>
          </em>
        </h2>
        <p className="e-scrub">
          <span className="sr-only">{approachCopy}</span>
          <span aria-hidden="true">
            {words.map((word, i) => (
              <span key={i}>
                <span style={{ '--w': i } as CSSProperties}>{word}</span>{' '}
              </span>
            ))}
          </span>
        </p>
        <div className="e-ink-foot">
          <p>Close to the problem. Committed to the outcome.</p>
          <a
            className="e-btn e-btn-light"
            href="#method"
          >
            Meet your engineering partners <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}

const disciplines = [
  {
    label: 'AI engineering',
    title: 'Intelligence with intent.',
    copy: 'Models are one part of the system. Connect them to the right context, evaluate their behavior, and shape an experience people can trust.',
    tags: ['Retrieval & reasoning', 'Agentic workflows', 'Evaluation'],
  },
  {
    label: 'Systems architecture',
    title: 'Complexity, connected.',
    copy: 'Bring data, tools, and infrastructure together. Design clear interfaces and reliable workflows that fit the way your organization operates.',
    tags: ['Data foundations', 'Integrations', 'Reliability'],
  },
  {
    label: 'Product engineering',
    title: 'Built around people.',
    copy: 'Translate a hard problem into a useful product. Prototype with your team, learn from real use, and carry that understanding into production.',
    tags: ['Prototyping', 'User experience', 'Production delivery'],
  },
];

// Cards pin one on top of the other while scrolling; each covered card
// recedes slightly (`--c`, 0 → 1 as the next card lands on it).
export function Disciplines() {
  const stack = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  useScrollFrame(() => {
    const cards = [
      ...(stack.current?.querySelectorAll<HTMLElement>('.e-stack-card') ?? []),
    ];
    let landed = 0;

    cards.forEach((card, i) => {
      const next = cards[i + 1];
      const pin = parseFloat(getComputedStyle(card).top) || 0;
      const top = card.getBoundingClientRect().top;
      // The last card never fully pins (the stack ends), so use mid-screen.
      if (top <= Math.max(pin + 2, innerHeight * 0.5)) landed = i;
      if (!next) return;
      const nextPin = parseFloat(getComputedStyle(next).top) || 0;
      // 0 when the next card is a full card-height away, 1 once only this
      // card's header tab remains visible above it.
      const body = Math.max(1, card.offsetHeight - (nextPin - pin));
      const gap = next.getBoundingClientRect().top - nextPin;
      const covered = 1 - Math.max(0, Math.min(1, gap / body));
      card.style.setProperty('--c', covered.toFixed(3));
    });
    setCurrent(landed);
  });

  return (
    <section
      id="collective"
      className="e-section e-wrap"
      aria-labelledby="disciplines-heading"
    >
      <div className="e-stack-layout">
        <div
          className="e-stack-intro"
          data-reveal
        >
          <Eyebrow>03 · The minds behind the system</Eyebrow>
          <h2
            id="disciplines-heading"
            className="e-h2"
          >
            Human ingenuity.
            <em>Many disciplines, one direction.</em>
          </h2>
          <ol
            className="e-stack-index"
            aria-label="Disciplines"
          >
            {disciplines.map((item, i) => (
              <li key={item.label}>
                <button
                  type="button"
                  aria-current={i === current ? 'step' : undefined}
                  onClick={() => {
                    const el = stack.current;
                    if (!el) return;
                    const cards = [...el.children] as HTMLElement[];
                    // A sticky card's resting place in the flow is the sum of
                    // the cards (and gaps) before it; land it on its pin.
                    const before = cards
                      .slice(0, i)
                      .reduce(
                        (sum, c) =>
                          sum +
                          c.offsetHeight +
                          parseFloat(getComputedStyle(c).marginBottom),
                        0,
                      );
                    const pin = parseFloat(getComputedStyle(cards[i]).top) || 0;
                    window.scrollTo({
                      top:
                        el.getBoundingClientRect().top + scrollY + before - pin,
                    });
                  }}
                >
                  <span>0{i + 1}</span>
                  {item.label}
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div
          ref={stack}
          className="e-stack"
        >
          {disciplines.map((item, i) => (
            <article
              className="e-card e-stack-card"
              key={item.label}
              style={stagger(i)}
            >
              <div className="e-stack-head">
                <span className="e-index">{item.label}</span>
                <span className="e-stack-count">
                  0{i + 1}
                  <small> / 0{disciplines.length}</small>
                </span>
              </div>
              <h3>{item.title}</h3>
              <p>{item.copy}</p>
              <ul className="e-chips">
                {item.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </article>
          ))}
          <div
            className="e-stack-end"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}

const focus = [
  'Reasoning',
  'Retrieval',
  'Orchestration',
  'Evaluation',
  'Data systems',
  'Human insight',
  'Reliable delivery',
  'Real impact',
];

export function FocusStrip() {
  return (
    <section
      className="e-strip"
      aria-label="What we bring to your team"
    >
      <div className="e-wrap e-strip-inner">
        <p>Different skills. Shared ambition.</p>
      </div>
      <div className="e-marquee">
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1 || undefined}
          >
            {/* Listed twice so each track is wider than any viewport. */}
            {[...focus, ...focus].map((word, i) => (
              <li key={i}>{word}</li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

export type Capability = {
  id: string;
  title: string;
  category: string;
  label: string;
  description: string;
  detail: string;
  steps: string[];
};

export function Possibilities({
  items,
  onSelect,
}: {
  items: Capability[];
  onSelect: (index: number) => void;
}) {
  return (
    <section
      id="capabilities"
      className="e-section e-wrap"
      aria-labelledby="possibilities-heading"
    >
      <div
        className="e-heading e-heading-row"
        data-reveal
      >
        <div>
          <Eyebrow>04 · Possibilities</Eyebrow>
          <h2
            id="possibilities-heading"
            className="e-h2"
          >
            What we can build together.
            <em>Illustrative systems. Real possibilities.</em>
          </h2>
        </div>
      </div>
      <div className="e-grid e-grid-2">
        {items.map((item, i) => (
          <button
            key={item.id}
            className="e-card e-project"
            onClick={() => onSelect(i)}
            aria-label={`Explore ${item.label}`}
            data-reveal
            style={stagger(i)}
          >
            <span className="e-project-top">
              <span className="e-index">
                eigi_ai / {item.id} · AI project concept
              </span>
              <span className="e-round">
                <ArrowUpRight size={18} />
              </span>
            </span>
            <span className="e-project-flow">
              {item.steps.map((step, s) => (
                <span
                  key={step}
                  style={stagger(s)}
                >
                  <b>{s + 1}</b>
                  {step}
                </span>
              ))}
            </span>
            <span className="e-project-caption">
              <span className="e-category">{item.category}</span>
              <span className="e-project-title">{item.title}</span>
              <span className="e-project-text">{item.description}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function Expertise({ still }: { still: boolean }) {
  return (
    <section
      id="expertise"
      className="e-section e-wrap"
      aria-labelledby="expertise-heading"
    >
      <div
        className="e-heading e-heading-row"
        data-reveal
      >
        <div>
          <Eyebrow>05 · From question to production</Eyebrow>
          <h2
            id="expertise-heading"
            className="e-h2"
          >
            Areas of expertise.
            <em>The FDE machine, end to end.</em>
          </h2>
        </div>
        <p className="e-heading-aside">
          Four stations, twenty jobs, one line. Scroll to run it: a problem goes
          in on the left and comes out as a system in production.
        </p>
      </div>
      <Machine still={still} />
    </section>
  );
}

const steps = [
  [
    'Embed.',
    'Get close to the work.',
    'We join your team to understand your workflows, constraints, and what a useful result looks like.',
  ],
  [
    'Engineer.',
    'Build around your reality.',
    'We connect the right models, data, and tools. Prototype with your people, then test against real tasks.',
  ],
  [
    'Deploy.',
    'Make it work, every day.',
    'We take the system into production with evaluation, monitoring, and a clear plan for ownership.',
  ],
];

export function Method({ contact }: { contact: string }) {
  const list = useRef<HTMLOListElement>(null);
  const [reached, setReached] = useState(0);

  // Fill the timeline as each step passes the reading line of the viewport.
  useScrollFrame(() => {
    const el = list.current;

    if (!el) return;

    const line = innerHeight * 0.62;
    const rect = el.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (line - rect.top) / rect.height));
    el.style.setProperty('--p', p.toFixed(3));
    setReached(
      [...el.querySelectorAll('li')].filter(
        (li) => li.getBoundingClientRect().top + 30 < line,
      ).length,
    );
  });

  return (
    <section
      id="method"
      className="e-section e-wrap"
      aria-labelledby="method-heading"
    >
      <div className="e-method">
        <div
          className="e-method-intro"
          data-reveal
        >
          <Eyebrow>06 · Forward, together</Eyebrow>
          <h2
            id="method-heading"
            className="e-h2"
          >
            Your team.
            <em>Extended.</em>
          </h2>
          <p className="e-lead">
            From the first hard question to the system your team uses every day.
            We work alongside you through the whole journey.
          </p>
          <a
            className="e-btn e-btn-dark"
            href={contact}
            target="_blank"
            rel="noopener noreferrer"
          >
            Build with us <ArrowUpRight size={16} />
          </a>
        </div>
        <ol
          ref={list}
          className="e-card e-steps"
        >
          <span
            className="e-steps-track"
            aria-hidden="true"
          />
          {steps.map(([title, sub, copy], i) => (
            <li
              key={title}
              data-reached={i < reached || undefined}
            >
              <span className="e-step-number">0{i + 1}</span>
              <div>
                <h3>
                  {title} <em>{sub}</em>
                </h3>
                <p>{copy}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const features = [
  {
    name: 'Reasoning',
    icon: BrainCircuit,
    detail: 'Connect models to the context behind your decisions.',
  },
  {
    name: 'Knowledge',
    icon: Database,
    detail: 'Bring approved data and documents into one useful system.',
  },
  {
    name: 'Agents',
    icon: Network,
    detail: 'Coordinate tools and actions with clear human oversight.',
  },
  {
    name: 'Automation',
    icon: Workflow,
    detail: 'Turn repetitive handoffs into dependable workflows.',
  },
  {
    name: 'Retrieval',
    icon: Search,
    detail: 'Find relevant answers with sources your team can trace.',
  },
  {
    name: 'Evaluation',
    icon: ShieldCheck,
    detail: 'Measure quality and reliability against real tasks.',
  },
  {
    name: 'Voice AI',
    icon: AudioLines,
    detail: 'Build responsive conversational interfaces for your users.',
  },
  {
    name: 'Documents',
    icon: ScanText,
    detail: 'Extract useful information from complex documents.',
  },
];

// The blocks switch on one by one as the grid scrolls through the viewport,
// with a running "connected" count.
export function Intelligence() {
  const grid = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(0);

  useScrollFrame(() => {
    if (!grid.current) return;
    const p = scrollProgress(grid.current, 0.85, 0.6);
    grid.current.style.setProperty('--p', p.toFixed(3));
    setLit(Math.round(p * features.length));
  });

  return (
    <section
      id="experience"
      className="e-section e-wrap"
      aria-labelledby="intelligence-heading"
    >
      <div
        className="e-heading e-heading-row"
        data-reveal
      >
        <div>
          <Eyebrow>07 · Connected intelligence</Eyebrow>
          <h2
            id="intelligence-heading"
            className="e-h2"
          >
            The building blocks.
            <em>Intelligence, connected.</em>
          </h2>
        </div>
      </div>
      <div
        ref={grid}
        className="e-connect"
      >
        <div
          className="e-connect-bar"
          aria-hidden="true"
        >
          <span>
            <i /> {String(lit).padStart(2, '0')} / 0{features.length} blocks
            connected
          </span>
          <span className="e-connect-meter" />
        </div>
        <ul className="e-grid e-grid-4 e-features">
          {features.map(({ name, icon: Icon, detail }, i) => (
            <li
              className="e-feature"
              key={name}
              data-on={i < lit || undefined}
              style={stagger(i)}
            >
              <span className="e-feature-icon">
                <Icon
                  size={20}
                  strokeWidth={1.8}
                />
              </span>
              <h3>{name}</h3>
              <p>{detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Team({ contact, still }: { contact: string; still: boolean }) {
  return (
    <section
      id="eigi-team"
      className="e-section e-wrap"
      aria-labelledby="team-heading"
    >
      <div
        className="e-heading e-heading-row"
        data-reveal
      >
        <div>
          <Eyebrow>08 · The tribe · Our Sherpas</Eyebrow>
          <h2
            id="team-heading"
            className="e-h2"
          >
            Creative eigi_ai minds.
            <em>Sherpas, with you on the climb.</em>
          </h2>
        </div>
        <p className="e-heading-aside">
          Our forward-deployed engineers work alongside your team: they learn
          how the work gets done, build around real needs, and stay until AI is
          part of the everyday. Scroll to meet them, one at a time.
        </p>
      </div>
      <Tribe still={still} />
      <div
        className="e-quote"
        data-reveal
      >
        <p>
          Great work starts with listening. <em>We build with your team,</em>{' '}
          from the first conversation to the final handover.
        </p>
        <a
          className="e-btn"
          href={contact}
          target="_blank"
          rel="noopener noreferrer"
        >
          Let’s build together <ArrowUpRight size={16} />
        </a>
      </div>
    </section>
  );
}

export function ClosingCta({ contact }: { contact: string }) {
  return (
    <section
      className="e-wrap e-cta-wrap"
      aria-labelledby="cta-heading"
    >
      <div
        className="e-cta"
        data-reveal
      >
        <div>
          <p className="e-cta-eyebrow">
            <i aria-hidden="true" /> Have a challenge in mind?
          </p>
          <h2 id="cta-heading">
            Let’s build something useful.
            <em>Start with one conversation.</em>
          </h2>
        </div>
        <a
          className="e-btn e-btn-light"
          href={contact}
          target="_blank"
          rel="noopener noreferrer"
        >
          Talk to Buddy <ArrowRight size={16} />
        </a>
      </div>
    </section>
  );
}
