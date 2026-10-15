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

    const go = (next: Mode) => {
      phase = next;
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
        if (y < 0) y = target;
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
      place(s);
    };

    const kick = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };

    kick();
    const hello = setTimeout(() => {
      if (scrollY < 40) setTalk({ text: 'Scroll, I’ll climb!', on: true });
    }, 1800);
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', kick);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(hello);
      removeEventListener('scroll', kick);
      removeEventListener('resize', kick);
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
