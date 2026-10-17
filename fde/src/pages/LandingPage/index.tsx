'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  ArrowDown,
  X,
  Menu,
  Pause,
  Play,
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import FAQSection from './sections/FAQSection';
import {
  Hero,
  EngagementSection,
  Approach,
  Disciplines,
  FocusStrip,
  Possibilities,
  Expertise,
  Method,
  Intelligence,
  Team,
  ClosingCta,
  type Capability,
} from './sections/EigiSections';
import { MascotParade } from './sections/EigiSections/mascot-parade';
import { RopeClimber } from './sections/EigiSections/rope-climber';
import { BUDDY_EMAIL, buddy } from '@/lib/buddy';
import wordmark from '@/assets/eigi-wordmark.png';

// Base-aware, so the site also works when served under a path such as /fde/.
const logo = `${import.meta.env.BASE_URL}eigi-logo.ico`;

// Every "let's talk" button opens a chat with Buddy on WhatsApp, as on the rest of eigi.ai.
const contact = buddy('I would like to build something with your engineers.', 'fde');

const capabilities: Capability[] = [
  {
    id: '01',
    title: 'Enterprise knowledge copilot.',
    category: 'Enterprise AI / Knowledge systems',
    label: 'Enterprise knowledge copilot project concept',
    description:
      'Turn scattered information into answers your team can trace and trust.',
    detail:
      'A connected knowledge layer across your documents and business tools. Retrieve relevant context, respect access permissions, and give your team answers with sources.',
    steps: [
      'Connect approved sources',
      'Retrieve permission-aware context',
      'Generate a grounded answer',
      'Evaluate quality with your team',
    ],
  },
  {
    id: '02',
    title: 'Intelligent document processing.',
    category: 'Intelligent workflows / Automation',
    label: 'Intelligent document processing project concept',
    description:
      'Extract, validate, and route documents with human approval built in.',
    detail:
      'A workflow that connects incoming information to the next useful action. Combine structured extraction, business rules, and human approval before updating your systems.',
    steps: [
      'Understand incoming information',
      'Apply your business rules',
      'Route exceptions for review',
      'Take action in your tools',
    ],
  },
];

const menuLinks = [
  // Same order and numbers as the sections on the page, top to bottom.
  ['01', 'In practice', '#engagement'],
  ['02', 'Our approach', '#approach'],
  ['03', 'Disciplines', '#collective'],
  ['04', 'Possibilities', '#capabilities'],
  ['05', 'Expertise', '#expertise'],
  ['06', 'How we work', '#method'],
  ['07', 'Building blocks', '#experience'],
  ['08', 'Our FDE', '#eigi-team'],
  ['09', 'Questions', '#faq'],
];

export default function Home() {
  const [menu, setMenu] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [paused, setPaused] = useState(() => {
    try {
      return localStorage.getItem('eigi-motion') === 'paused';
    } catch {
      return false;
    }
  });
  const [reduced, setReduced] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [scrolled, setScrolled] = useState(false);
  const [section, setSection] = useState('');
  const pendingSection = useRef<string | null>(null);
  const progress = useRef<HTMLDivElement>(null);
  const still = paused || reduced;

  // Motion follows the system preference, with a visitor-controlled pause.
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(media.matches);

    media.addEventListener('change', sync);

    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.motion = still ? 'still' : 'on';
  }, [still]);

  const toggleMotion = () => {
    const value = !paused;
    setPaused(value);

    try {
      localStorage.setItem('eigi-motion', value ? 'paused' : 'on');
    } catch {}
  };

  // Reading progress, header state, and the section currently in view.
  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? scrollY / max : 0;
      progress.current?.style.setProperty('--p', p.toFixed(4));
      setScrolled(scrollY > 12);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setSection(`#${e.target.id}`);
        }),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    document
      .querySelectorAll('main section[id]')
      .forEach((el) => observer.observe(el));

    measure();
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener('scroll', queue);
      removeEventListener('resize', queue);
    };
  }, []);

  const current = (href: string) =>
    section === href ? ('location' as const) : undefined;

  // Light only, like eigi.ai. Clear any theme saved by earlier versions.
  useEffect(() => {
    document.documentElement.dataset.theme = 'light';
    document.documentElement.classList.remove('dark');

    try {
      localStorage.removeItem('eigi-theme');
    } catch {}
  }, []);

  const finishMenuNavigation = (open: boolean) => {
    if (open || !pendingSection.current) return;

    const href = pendingSection.current;
    pendingSection.current = null;
    requestAnimationFrame(() => {
      const target = document.querySelector<HTMLElement>(href);

      if (!target) return;

      history.replaceState(null, '', href);
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView({
        behavior: still ? 'instant' : 'smooth',
        block: 'start',
      });
    });
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.1 },
    );
    document
      .querySelectorAll('[data-reveal]')
      .forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <main
      id="top"
      className="e-page"
    >
      <a
        href="#approach"
        className="e-skip"
      >
        Skip to content
      </a>
      <header
        className="e-header"
        data-scrolled={scrolled || undefined}
      >
        <div
          ref={progress}
          className="e-progress"
          aria-hidden="true"
        />
        <div className="e-wrap e-header-inner">
          <a
            href="#top"
            className="e-brand"
            aria-label="eigi ai home"
          >
            {/* the eigi.ai wordmark, as on eigi.ai's own bar */}
            <span
              className="e-wordmark"
              style={{ '--logo': `url(${wordmark})` } as CSSProperties}
              aria-hidden="true"
            />
            <span className="e-brand-tag">FDE</span>
          </a>
          <nav
            className="e-nav"
            aria-label="Main navigation"
          >
            <div className="e-nav-links">
              {[
                // In page order: approach, team, questions.
                ['#approach', 'FDE goals'],
                ['#eigi-team', 'Our FDE'],
                ['#faq', 'Questions'],
              ].map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  aria-current={current(href)}
                >
                  {label}
                </a>
              ))}
            </div>
            <button
              className="e-icon-btn e-hide-sm"
              onClick={toggleMotion}
              aria-pressed={paused}
              aria-label={paused ? 'Play animations' : 'Pause animations'}
              title={paused ? 'Play animations' : 'Pause animations'}
            >
              {paused ? <Play size={15} /> : <Pause size={15} />}
            </button>
            <a
              className="e-btn e-btn-dark e-btn-sm e-hide-sm"
              href={contact}
              target="_blank"
              rel="noopener noreferrer"
            >
              Let’s talk
            </a>
            <button
              className="e-btn e-btn-sm e-btn-mono"
              onClick={() => setMenu(true)}
            >
              <Menu size={15} /> Menu
            </button>
          </nav>
        </div>
      </header>

      <Hero
        contact={contact}
        still={still}
      />
      <EngagementSection still={still} />
      <MascotParade still={still} />
      <RopeClimber still={still} />
      <Approach />
      <Disciplines />
      <FocusStrip />
      <Possibilities
        items={capabilities}
        onSelect={setSelected}
      />
      <Expertise still={still} />
      <Method contact={contact} />
      <Intelligence />
      <Team
        contact={contact}
        still={still}
      />
      <FAQSection />
      <ClosingCta contact={contact} />

      <footer
        id="contact"
        className="e-footer"
      >
        <div className="e-wrap e-footer-inner">
          <a
            href="#top"
            className="e-brand"
            aria-label="Eigi AI home"
          >
            <img
              src={logo}
              alt=""
              width="26"
              height="26"
            />
            eigi.ai
          </a>
          <nav
            className="e-footer-links"
            aria-label="Footer"
          >
            <a href={`mailto:${BUDDY_EMAIL}`}>{BUDDY_EMAIL}</a>
            <a href="/">eigi.ai</a>
            <button
              type="button"
              onClick={toggleMotion}
              aria-pressed={paused}
            >
              {paused ? 'Play animations' : 'Pause animations'}
            </button>
            <a href="#top">
              Back to top{' '}
              <ArrowDown
                size={13}
                className="e-flip"
              />
            </a>
          </nav>
        </div>
        <div className="e-wrap e-footer-bottom">
          <span>© {new Date().getFullYear()} eigi_ai</span>
          <span>AI systems, real engineers, and you in charge.</span>
        </div>
      </footer>

      <a
        href="#top"
        className="e-to-top"
        data-show={(scrolled && section !== '') || undefined}
        aria-label="Back to top"
        aria-hidden={!(scrolled && section !== '') || undefined}
        tabIndex={scrolled && section !== '' ? 0 : -1}
      >
        <ArrowUp size={18} />
      </a>

      <Sheet
        open={menu}
        onOpenChange={setMenu}
        onOpenChangeComplete={finishMenuNavigation}
      >
        <SheetContent
          finalFocus={() => (pendingSection.current ? false : undefined)}
          className="e-sheet"
          showCloseButton={false}
        >
          <div className="e-sheet-top">
            <SheetTitle className="e-brand">
              <img
                src={logo}
                alt=""
                width={26}
                height={26}
              />
              eigi.ai
            </SheetTitle>
            <button
              className="e-btn e-btn-sm e-btn-mono"
              onClick={() => setMenu(false)}
            >
              Close <X size={15} />
            </button>
          </div>
          <SheetDescription className="sr-only">
            Explore eigi_ai forward deployed engineer.
          </SheetDescription>
          <nav
            className="e-sheet-nav"
            aria-label="Expanded navigation"
          >
            {menuLinks.map(([n, label, href]) => (
              <a
                href={href}
                key={n}
                aria-current={current(href)}
                onClick={(event) => {
                  event.preventDefault();
                  pendingSection.current = href;
                  setMenu(false);
                }}
              >
                <span>{n}</span>
                {label}
                <ArrowUpRight size={16} />
              </a>
            ))}
          </nav>
          <a
            className="e-btn e-btn-dark"
            href={contact}
            target="_blank"
            rel="noopener noreferrer"
          >
            Let’s build something useful <ArrowUpRight size={16} />
          </a>
        </SheetContent>
      </Sheet>

      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="e-dialog">
          {selected !== null && (
            <>
              <p className="e-index">
                eigi / {capabilities[selected].id} · AI project concept
              </p>
              <DialogTitle className="e-dialog-title">
                {capabilities[selected].title}
              </DialogTitle>
              <DialogDescription className="e-dialog-text">
                {capabilities[selected].detail}
              </DialogDescription>
              <ol className="e-flow e-flow-col">
                {capabilities[selected].steps.map((step, i) => (
                  <li key={step}>
                    <span>{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
              <p className="e-note">
                Tailored to your workflow during discovery.
              </p>
              <a
                className="e-btn e-btn-dark"
                href={contact}
                target="_blank"
                rel="noopener noreferrer"
              >
                Discuss your use case <ArrowUpRight size={16} />
              </a>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
