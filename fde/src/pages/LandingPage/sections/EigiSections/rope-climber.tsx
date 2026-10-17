import { useEffect, useRef, useState } from 'react';
import { Bot } from './mascot-parade';

// A mascot on a rope that hangs from the navbar. His place on the rope follows
// how far down the page the visitor is, and he twists side to side around the
// rope as he climbs, hands always on it. At the very end of the page he hops off onto the "Talk to Buddy"
// button and sits there; scroll back up and he jumps back on the rope.
// Styles: theme/eigi-mascots.css.

const BOT_W = 42;
const BOT_H = 52; // rendered height (64×80 drawing at 42px wide)
const HIPS = 42; // hips sit this far below the top of the drawing
const JUMP_MS = 900;
// Twist around the rope: never past ±30°, so the flat drawing never turns
// edge-on (it always keeps at least 85% of its width).
const TWIST = 30;
const TWIST_EVERY = 46; // px of climbing per half swing

type Mode = 'rope' | 'jump' | 'perched' | 'return';
type Pos = { x: number; y: number };

// The rope swings in once per page load (see the swing-in effect below).
let swungIn = false;

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export function RopeClimber({ still }: { still: boolean }) {
  const rig = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>('rope');
  // Text stays while the bubble fades out, so it never shows empty.
  const [talk, setTalk] = useState({ text: '', on: false });
  const [hop, setHop] = useState(0);

  useEffect(() => {
    const el = rig.current;

    if (still || !el) return;

    let frame = 0,
      phase: Mode = 'rope',
      y = -1,
      start = 0,
      atTop = true;
    let cur: Pos = { x: 0, y: 0 },
      from: Pos = cur,
      to: Pos = cur;

    let perchedAt = 0;
    const go = (next: Mode) => {
      phase = next;
      if (next === 'perched') perchedAt = performance.now();
      setMode(next);
    };

    const progress = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      return max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    };

    const ropeLength = () => Math.max(0, el.clientHeight - BOT_H);

    // Where he sits on the button, in the rig's coordinates; null if offscreen.
    const seat = (): Pos | null => {
      const button = document.querySelector('.e-cta .e-btn-light');
      if (!button) return null;
      const b = button.getBoundingClientRect();
      if (b.bottom < 0 || b.top > innerHeight) return null;
      const r = el.getBoundingClientRect();
      return {
        x: b.left + b.width * 0.62 - BOT_W / 2 - r.left,
        y: b.top - HIPS + 3 - r.top,
      };
    };

    const place = (pos: Pos, spin = 0) => {
      cur = pos;
      el.style.setProperty('--x', `${pos.x.toFixed(1)}px`);
      el.style.setProperty('--y', `${pos.y.toFixed(1)}px`);
      el.style.setProperty('--spin', `${spin.toFixed(1)}deg`);
    };

    const leap = (target: Pos, next: Mode, now: number) => {
      from = cur;
      to = target;
      start = now;
      el.dataset.climbing = '';
      go(next);
    };

    const step = (now: number) => {
      frame = 0;
      const p = progress();

      if (phase === 'rope') {
        const target = p * ropeLength();
        if (y < 0) {
          // Starting (or starting again after a pause) at the bottom of the page:
          // he's simply on his seat already, no hop up and back.
          const s0 = p > 0.985 ? seat() : null;
          if (s0) {
            place(s0);
            go('perched');
            frame = requestAnimationFrame(step);
            return;
          }
          y = target;
        }
        const d = target - y;
        y = Math.abs(d) < 0.4 ? target : y + d * 0.12;

        // Twist around the rope as he climbs; hands stay on it.
        place({ x: 0, y }, Math.sin(y / TWIST_EVERY) * TWIST);
        el.dataset.climbing = y === target ? '' : d > 0 ? 'down' : 'up';

        if (p < 0.01 && !atTop) setTalk({ text: 'Back up top!', on: true });
        atTop = p < 0.01;

        // Reached the bottom of the page: hop over to the button.
        const s = p > 0.985 && y === target ? seat() : null;
        if (s) {
          setTalk({ text: 'Hop!', on: true });
          leap(s, 'jump', now);
        } else if (y !== target) {
          frame = requestAnimationFrame(step);
          return;
        } else return;
      }

      if (phase === 'jump' || phase === 'return') {
        const t = Math.min(1, (now - start) / JUMP_MS);
        const e = ease(t);
        // While jumping onto the button, follow it if the page still moves.
        const target = phase === 'jump' ? (seat() ?? to) : to;
        place({
          x: from.x + (target.x - from.x) * e,
          y: from.y + (target.y - from.y) * e - Math.sin(Math.PI * t) * 48,
        });

        if (t < 1) {
          frame = requestAnimationFrame(step);
          return;
        }

        if (phase === 'jump') {
          go('perched');
          setTalk({ text: 'Talk to Buddy?', on: true });
          const button = document.querySelector('.e-cta .e-btn-light');
          if (button) {
            button.classList.remove('mz-bonk');
            void (button as HTMLElement).offsetWidth;
            button.classList.add('mz-bonk');
          }
        } else {
          y = to.y;
          go('rope');
          frame = requestAnimationFrame(step);
        }
        return;
      }

      // Perched: stay seated while the visitor lingers at the bottom.
      const s = seat();
      if (p < 0.97 || !s) {
        leap({ x: 0, y: p * ropeLength() }, 'return', now);
        frame = requestAnimationFrame(step);
        return;
      }
      // Keep to the button for a little while after sitting down (it can slide
      // into place a moment later, say as its section comes back after a
      // pause), and while it's still moving; after that, wait for the next scroll.
      const moved = Math.abs(s.x - cur.x) + Math.abs(s.y - cur.y) > 0.5;
      place(s);
      if (moved || now - perchedAt < 2000) frame = requestAnimationFrame(step);
    };

    const kick = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };

    // Wait for the page to hold still before placing him: playing again after a
    // pause brings the scroll effects back, and the page grows and finds its
    // scroll position over a few hundred ms. Placed before then, he'd show in
    // the wrong spot and then jump. Until then he's hidden (data-settling); at
    // most half a second, since on his seat he follows the button anyway.
    const settleBy = performance.now() + 500;
    let settle = 0,
      stillFor = 0,
      lastH = -1,
      lastY = -1;
    el.dataset.settling = '';
    const settled = () => {
      const h = document.documentElement.scrollHeight;
      stillFor = h === lastH && scrollY === lastY ? stillFor + 1 : 0;
      lastH = h;
      lastY = scrollY;
      if (stillFor < 10 && performance.now() < settleBy) {
        settle = requestAnimationFrame(settled);
        return;
      }
      delete el.dataset.settling;
      kick();
    };
    settle = requestAnimationFrame(settled);
    const hello = setTimeout(() => {
      if (scrollY < 40) setTalk({ text: 'Scroll, I’ll climb!', on: true });
    }, 1800);
    const onScroll = () => {
      if (!('settling' in el.dataset)) kick();
    };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', kick);

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(settle);
      clearTimeout(hello);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', kick);
    };
  }, [still]);

  // The entrance: the rope's top slides in along the navbar from the left edge
  // while the rope itself, a chain of points under gravity, trails, bends and
  // swings like a real one, with him hanging on the end. Once it comes to rest
  // he climbs up to his place.
  useEffect(() => {
    const el = rig.current;
    const rope = el?.querySelectorAll<SVGPathElement>('.rc-swing path');
    const knot = el?.querySelector<SVGCircleElement>('.rc-swing circle');
    // (phones hide the rig; offsetParent can't tell, it's always null for a fixed element)
    if (still || !el || !rope?.length || !knot || getComputedStyle(el).display === 'none') return;
    // Only as the page opens, once: pausing and playing again remounts the rig,
    // and a second swing-in would knock him off wherever he is (on the button at
    // the bottom of the page, say). Opened mid-page (a reload, a link to a
    // section), he's already where he belongs.
    if (swungIn || scrollY > innerHeight * 0.5) return;
    swungIn = true;

    const delay = 0.35;
    const box = el.getBoundingClientRect();
    const cx = box.width / 2; // the rope's place in the rig
    const fromX = 28 - box.left; // the screen's left edge, in the rig
    const edgeX = innerWidth - box.left - 30; // and its right edge: a soft cushion keeps him on screen
    const length = el.clientHeight;
    const N = 22;
    const seg = length / (N - 1);
    const SLIDE = 2.2; // s for the top to cross the screen
    const SETTLE = 2.8; // s of swinging after it arrives
    const REST = 1.0; // s at the end of that in which it's eased to hanging straight
    const CLIMB = 0.9; // s to climb up to his place
    const DT = 1 / 120;
    const GRAVITY = 2600;
    const DAMP = 0.99; // air: each swing smaller than the last

    const pts = Array.from({ length: N }, (_, i) => ({ x: fromX, y: i * seg, px: fromX, py: i * seg }));
    // eases off the mark (no whip that curls the rope) and gently into place
    const slide = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;
    const curY = () => parseFloat(el.style.getPropertyValue('--y')) || 0;
    let raf = 0, t0 = 0, acc = 0, last = 0, climbFrom: { x: number; y: number; r: number } | null = null;

    const draw = () => {
      let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < N - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
        d += ` Q${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
      }
      d += ` L${pts[N - 1].x.toFixed(1)} ${pts[N - 1].y.toFixed(1)}`;
      rope.forEach((p) => p.setAttribute('d', d));
      knot.setAttribute('cx', pts[0].x.toFixed(1));
    };
    // where he hangs: on the tip, turned along the rope's last stretch
    const hang = () => {
      const a = pts[N - 2], b = pts[N - 1];
      return { x: b.x - BOT_W / 2, y: b.y - 10 - curY(), r: (-Math.atan2(b.x - a.x, b.y - a.y) * 180) / Math.PI };
    };
    const set = (o: { x: number; y: number; r: number }) => {
      el.style.setProperty('--ex', `${o.x.toFixed(1)}px`);
      el.style.setProperty('--ey', `${o.y.toFixed(1)}px`);
      el.style.setProperty('--er', `${o.r.toFixed(1)}deg`);
    };
    const physics = (anchorX: number, settle: number) => {
      pts[0].x = anchorX; pts[0].y = 0;
      // settling: draw every point towards hanging straight below the top
      if (settle > 0) pts.forEach((p, i) => { if (i) { p.x += (anchorX - p.x) * settle * 0.06; p.px += (anchorX - p.px) * settle * 0.06; } });
      for (let i = 1; i < N; i++) {
        const p = pts[i];
        const vx = (p.x - p.px) * DAMP, vy = (p.y - p.py) * DAMP;
        p.px = p.x; p.py = p.y;
        p.x += vx; p.y += vy + GRAVITY * DT * DT;
        if (p.x > edgeX) p.x -= (p.x - edgeX) * 0.22; // a springy cushion: it swings back off the edge
      }
      for (let k = 0; k < 24; k++) {
        pts[0].x = anchorX; pts[0].y = 0;
        for (let i = 0; i < N - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 1;
          const diff = (dist - seg) / dist;
          if (i === 0) { b.x -= dx * diff; b.y -= dy * diff; }
          else { a.x += dx * diff * 0.5; a.y += dy * diff * 0.5; b.x -= dx * diff * 0.5; b.y -= dy * diff * 0.5; }
        }
      }
    };

    el.dataset.swing = '';
    draw();
    set(hang());
    const frame = (now: number) => {
      if (!t0) { t0 = now; last = now; }
      const t = (now - t0) / 1000 - delay;
      const anchorX = fromX + (cx - fromX) * slide(Math.min(1, Math.max(0, t) / SLIDE));
      if (t > 0 && t < SLIDE + SETTLE) {
        acc += Math.min(0.05, (now - last) / 1000);
        const settle = Math.max(0, (t - SLIDE - SETTLE + REST) / REST);
        while (acc >= DT) { physics(anchorX, settle); acc -= DT; }
      }
      last = now;
      if (t < SLIDE + SETTLE) {
        draw();
        set(hang());
      } else {
        // at rest: the swinging rope gives way to the hanging one, and he climbs up
        if (!climbFrom) { climbFrom = hang(); el.dataset.climbing = 'up'; delete el.dataset.swing; }
        const c = Math.min(1, (t - SLIDE - SETTLE) / CLIMB);
        const e = 1 - (1 - c) ** 3;
        set({ x: climbFrom.x * (1 - e), y: climbFrom.y * (1 - e), r: climbFrom.r * (1 - e) });
        if (c >= 1) {
          ['--ex', '--ey', '--er'].forEach((v) => el.style.removeProperty(v));
          el.dataset.climbing = '';
          return;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      delete el.dataset.swing;
      ['--ex', '--ey', '--er'].forEach((v) => el.style.removeProperty(v));
    };
  }, [still]);

  useEffect(() => {
    if (!talk.on) return;
    const timer = setTimeout(
      () => setTalk((value) => ({ ...value, on: false })),
      2400,
    );

    return () => clearTimeout(timer);
  }, [talk, hop]);

  if (still) return null;

  return (
    <div
      ref={rig}
      className="rc-rig"
      data-mode={mode}
      aria-hidden="true"
    >
      <span className="rc-knot" />
      <span className="rc-rope" />
      {/* the rope while it swings in: drawn from the simulation, then hidden */}
      <svg className="rc-swing" aria-hidden="true">
        <path />
        <path />
        <circle r="5" cy="1" />
      </svg>
      <div className="rc-bot">
        <span
          className="mz-bubble rc-bubble"
          data-show={talk.on || undefined}
        >
          {talk.text}
        </span>
        <button
          type="button"
          tabIndex={-1}
          aria-label="Say hi"
          className="mz-bot"
          onClick={() => {
            setHop((value) => value + 1);
            setTalk({ text: 'Hi! Rope crew, reporting.', on: true });
          }}
        >
          <span
            key={hop}
            className={`mz-figure ${hop ? 'is-hop' : ''}`}
          >
            <span className="rc-sway">
              <span className="rc-spin">
                <Bot
                  crew="builder"
                  arms={mode === 'rope' ? 'hang' : 'rest'}
                  shadow={false}
                />
              </span>
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}
