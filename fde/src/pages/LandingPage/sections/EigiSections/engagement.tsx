import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  Check,
  Database,
  FileText,
  Mail,
  UserRound,
  Users,
} from 'lucide-react';

// A live view of a forward-deployed engagement: the engineers move through
// Embed → Connect → Build → Evaluate → Deploy while the work in each stage
// fills in, data flows along the timeline, and a log narrates each step.
// The content is illustrative. Styles: theme/eigi-engagement.css.

const stages = [
  {
    n: '01',
    title: 'Embed',
    sub: 'Learn the work',
    log: 'embed  · shadowing the ops team, workflows mapped, success criteria agreed',
  },
  {
    n: '02',
    title: 'Connect',
    sub: 'Wire in context',
    log: 'connect · crm, docs, warehouse and inbox linked with existing permissions',
  },
  {
    n: '03',
    title: 'Build',
    sub: 'Ship the workflow',
    log: 'build  · agent drafted: read request → find context → update the system',
  },
  {
    n: '04',
    title: 'Evaluate',
    sub: 'Prove it works',
    log: 'eval   · tested on real tasks with the team, edge cases routed to review',
  },
  {
    n: '05',
    title: 'Deploy',
    sub: 'Run it daily',
    log: 'deploy · rolled out, monitoring on, handover notes shared with owners',
  },
];

const LIVE_LOG =
  'status · live in production, owned by your team, engineers on call';
const STAGE_MS = 3200;
const HOLD = 2; // ticks spent in the live state before the loop restarts
const CYCLE = stages.length + HOLD;

const v = (i: number) => ({ '--i': i }) as CSSProperties;

function Item({ i, children }: { i: number; children: React.ReactNode }) {
  return (
    <li
      className="e-eng-item"
      style={v(i)}
    >
      <span className="e-eng-tick">
        <Check
          size={11}
          strokeWidth={3}
        />
      </span>
      {children}
    </li>
  );
}

function EmbedWork() {
  return (
    <ul className="e-eng-list">
      <Item i={0}>Workflows mapped</Item>
      <Item i={1}>Bottleneck found</Item>
      <Item i={2}>Success criteria set</Item>
    </ul>
  );
}

const sources = [
  ['CRM', Users],
  ['Docs', FileText],
  ['Warehouse', Database],
  ['Inbox', Mail],
] as const;

function ConnectWork() {
  return (
    <ul className="e-eng-sources">
      {sources.map(([label, Icon], i) => (
        <li
          key={label}
          className="e-eng-item"
          style={v(i)}
        >
          <Icon
            size={13}
            strokeWidth={2}
          />
          {label}
          <span className="e-eng-tick">
            <Check
              size={10}
              strokeWidth={3}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}

function BuildWork() {
  return (
    <ol className="e-eng-flow">
      {['Read request', 'Find context', 'Update system'].map((step, i) => (
        <li
          key={step}
          className="e-eng-item"
          style={v(i)}
        >
          <b>{i + 1}</b>
          {step}
        </li>
      ))}
    </ol>
  );
}

const evals = [
  ['Accuracy', 94],
  ['Grounded', 97],
  ['Approved', 88],
] as const;

function EvaluateWork() {
  return (
    <ul className="e-eng-evals">
      {evals.map(([label, value], i) => (
        <li
          key={label}
          className="e-eng-item"
          style={{ ...v(i), '--v': `${value}%` } as CSSProperties}
        >
          <span>
            {label}
            <b>{value}%</b>
          </span>
          <i />
        </li>
      ))}
    </ul>
  );
}

function DeployWork() {
  return (
    <div className="e-eng-deploy">
      <span
        className="e-eng-item e-eng-live"
        style={v(0)}
      >
        <i /> Live
      </span>
      <svg
        className="e-eng-spark"
        viewBox="0 0 120 36"
        aria-hidden="true"
      >
        <path
          d="M2 28 L16 24 L28 26 L40 17 L52 20 L64 12 L78 15 L90 8 L104 10 L118 4"
          pathLength={1}
        />
      </svg>
      <span
        className="e-eng-item e-eng-note"
        style={v(1)}
      >
        Monitoring on · team owns it
      </span>
    </div>
  );
}

const work = [EmbedWork, ConnectWork, BuildWork, EvaluateWork, DeployWork];

function LogLine({ text, still }: { text: string; still: boolean }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (still || count >= text.length) return;
    const timer = setTimeout(() => setCount(count + 1), 16);

    return () => clearTimeout(timer);
  }, [count, text, still]);

  return <>{still ? text : text.slice(0, count)}</>;
}

export function Engagement({ still }: { still: boolean }) {
  const [step, setStep] = useState(0);
  const host = useRef<HTMLDivElement>(null);

  // Advance only while visible on screen and motion is on.
  useEffect(() => {
    if (still || !host.current) return;
    let visible = false;

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(host.current);
    const timer = setInterval(() => {
      if (visible && !document.hidden) setStep((s) => (s + 1) % CYCLE);
    }, STAGE_MS);

    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [still]);

  const now = still ? stages.length : step;
  const live = now >= stages.length;
  const active = Math.min(now, stages.length - 1);
  const fill = live ? 1 : active / (stages.length - 1);
  const state = (i: number) =>
    live || i < now ? 'done' : i === now ? 'active' : 'next';

  return (
    <div
      ref={host}
      className="e-card e-eng"
      data-live={live || undefined}
      style={
        {
          '--f': fill,
          '--at': `${((active + 0.5) / stages.length) * 100}%`,
          '--stage': `${STAGE_MS}ms`,
        } as CSSProperties
      }
    >
      <div className="e-eng-head">
        <span className="e-eng-title">
          <i aria-hidden="true" /> FDE engagement · live view
          <small>Illustrative</small>
        </span>
        <span
          className="e-eng-status"
          aria-live="polite"
        >
          {live ? (
            <b>Live in production</b>
          ) : (
            <>
              Stage {stages[active].n} of 05 ·{' '}
              <strong>{stages[active].title}</strong>
            </>
          )}
        </span>
      </div>

      <div
        className="e-eng-track"
        aria-hidden="true"
      >
        <div className="e-eng-crew">
          <span className="e-eng-avatars">
            <UserRound size={13} />
            <UserRound size={13} />
          </span>
          {live ? 'Handed over · on call' : 'Your FDEs are here'}
        </div>
        <div className="e-eng-rail">
          <div className="e-eng-fill">
            {[0, 1, 2].map((k) => (
              <i
                key={k}
                style={{ '--k': k } as CSSProperties}
              />
            ))}
          </div>
        </div>
        <ol className="e-eng-nodes">
          {stages.map((s, i) => (
            <li
              key={s.n}
              data-state={state(i)}
            >
              <span>
                {state(i) === 'done' ? (
                  <Check
                    size={13}
                    strokeWidth={3}
                  />
                ) : (
                  s.n
                )}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="e-eng-cols">
        {stages.map((s, i) => {
          const Work = work[i];

          return (
            <section
              key={s.n}
              className="e-eng-col"
              data-state={state(i)}
              aria-label={`${s.title}: ${s.sub}`}
            >
              <header>
                <span className="e-eng-n">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.sub}</p>
              </header>
              <Work />
              {state(i) === 'active' && !still && (
                <span
                  key={step}
                  className="e-eng-bar"
                  aria-hidden="true"
                />
              )}
            </section>
          );
        })}
      </div>

      <div
        className="e-eng-log"
        aria-hidden="true"
      >
        <span className="e-eng-prompt">$</span>
        <span className="e-eng-log-text">
          <LogLine
            key={live ? 'live' : active}
            text={live ? LIVE_LOG : stages[active].log}
            still={still}
          />
        </span>
        {!still && <span className="e-caret" />}
      </div>
    </div>
  );
}
