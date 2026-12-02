# Changelog

## Development

### Changed

- The workshop registration is now a pre-registration: pay ₹1,999 only by UPI to hold a seat, with the other ₹5,999 only due in the first week of the workshop. The payment step carries the terms as three required ticks (₹1,999 only now, not refundable, ₹5,999 only in the first week) under the line "Get a taste of Eigi first. Then build something crazy with us." Register stays off until all three are ticked; the agreement is sent once the event has a consent question whose key contains "terms".
- The workshop page: a calm hero (sentence-case headline, one line, three facts, Claim your seat, then the film) and registration one question at a time (name, email, phone, then each of the event's questions from Core, with a progress line, Enter to continue and Back). Payment is the last step: Aman's UPI QR, the UPI ID with Copy, a "Pay with a UPI app" button on phones, and a required transaction ID. The ID is sent once the event has a transaction question (key containing "transaction" or "utr"). On phones the floating Claim your seat bar waits until the hero's own button has scrolled away.
- The AI Workshop's registration form takes its questions from the workshop's event in Studio (Eigi Admin › Events) and sends registrations to the Agent360 API instead of the Google Sheet. Full name, email and phone stay; the event's questions (college, branch, year, what you would build first, a portfolio link and the three-month commitment) are drawn in the page's own style, in the event's order, so a question changed in Studio shows up without a change here. Each answer is checked on the page and again by the API, whose messages (a missing answer, sign-ups closed, the cohort full) are shown as they come; when sign-ups aren't open, Register says so and is off. The API address comes from `VITE_APP_BASE_URL` through a generated `/workshop/api.js`, and a local preview of a build pointing at the live API never sends. (#74)
- Rashmin Chaudhari's role on the workshop page reads Growth, matching the rest of the site.
- The workshop's team faces are the site's own portraits, cropped at the same face line the Humans page uses, instead of small circular JPEGs whose framing was baked in; the 18% zoom that cut one portrait's head is gone.
- The AI Workshop page reads properly on a laptop: the register section's number, headline, copy and seat counter share one left edge and the seats fill their column; the register CTA sits under the headline instead of below the fold; the hero sits higher on shorter windows and its title grows to 168px at most; the billboard film is no longer cropped top and bottom on wider screens. The register form gains a field 09 Payment, inert until its gateway is connected.
- Phones: the AI Workshop chip sits in the header row beside Menu, so the workshop is one tap away without opening the menu ("Workshop" on the narrowest screens).
- The AI Workshop: an "AI Workshop" chip in the top bar (and in the phone menu) opens `/workshop/`, a static page in `public/workshop/`. It plays the HUMAN e AI billboard, shows "Registration is open." in layers, then the registration page: the hero, the workshop film, the form (your name goes up on the billboard as you type), what you build, humans + AI, the team and the certificate. Registrations go to a Google Sheet through a small Apps Script (`scripts/workshop-sheet.gs`, setup steps at its top); the page needs its web app URL in `SHEET_URL`, and until then the form says so and points to Buddy on WhatsApp.

- A top bar on every page on a computer: the logo, How it works, Cookbook, Download, We are hiring, Login and Download eigi, floating across the full width with a 40px margin. Pointing at or tabbing to Download eigi opens every way in: macOS, Windows and Ubuntu (their files read from the live release feed), the Chrome extension and all downloads; the home hero and every closing band carry the same menu. Pages with their own index keep it in the column under the bar; the home and download pages run the full width. Studio leaves the nav, since Login opens the same app. Phones keep the Menu row and the bottom action bar (`src/pages/Landing/TopBar.tsx`, `topbar.css`, `src/lib/downloadMenu.ts`).
- Download: the photo hero sits 16px in with the bar inside it, gliding up to the top as the page scrolls. Under it, Pick yours: four cards for macOS, Windows, Ubuntu and Chrome, where one click starts that file or opens the Chrome Web Store. A short Chrome section follows the app (Add to Chrome, three promises, the My Chrome panel), then Ubuntu and the checksums as before.
- How it is built pins under the bar on a computer and the scroll walks the five layers in one wide view, then the page moves on; a layer in the list jumps to it. Phones and reduced motion keep the cycling version.
- Four Eigis: each card has a line icon for its role, ticks off its three tasks when the section comes into view, then waits for you, and Approve is the visitor's to press.
- In numbers: the figures are full size again (they had been caught by the 15px caption rule) and count with the scroll.
- The footer gets a Follow column (LinkedIn, X, Instagram, YouTube), and the "Sample names in product views are invented." note goes. Go deeper's arrow no longer sits over the card text.

- Humans at Eigi: the collage is set as three stacks of two, three and two portraits, with Pawan's own as the middle of the centre stack. The tiles no longer carry the 28px stagger, which had let one portrait sit on top of the next at some widths.
- The home page on a phone (below 900px) is recomposed to read in about ten screens instead of twenty-three: the promise, the four Eigis as cards that swipe sideways, the five layers as a list, how fast it moves as a short route with three waypoints, security with the 45% statement, the Sherpas, the stories and the closing call. In numbers, tools, how it fits together, the Slack sections, the explore cards and the Discord band stay in the page for search and answer engines, and on larger screens, but are not shown on a phone. Buttons, labels and headings are in sentence case with 48px touch targets, and the bottom action bar slides in only after the hero's own buttons have scrolled away. The desktop design is unchanged (`src/pages/Landing/phone.css`).
- The eigi.ai wordmark now sits beside the mark at the top of the left column and the phone header, in the exact lettering of the live header logo (`public/eigi-wordmark.png`). On a phone the menu is an icon that turns into a close mark and opens a full-screen sheet that slides in from the right, with the pages as one vertical list; the close mark or Escape closes it.
- A link to the site previews as the mark: the share card is now the cream e on the dark tile at 1200x1200, with `twitter:card` set to `summary`, instead of the wide typographic card. The favicon carries the same artwork, with rounded corners and transparent edges so it sits in a light or a dark tab without a hard black square.
- The new Eigi logo, the black-hole "e", replaces the "eigi.ai" wordmark in the left column, nav and footer (still drawn in the text colour, so it follows light and dark) and in the films, and the old tile as the favicon, home-screen icon and share picture. The FDE page uses the same mark and icon. (PR [#42](https://github.com/eigi-ai/eigi-lp/pull/42))
- The left column offers Login in place of Studio. Both point at the same app; `VITE_APP_LOGIN_URL` can move the login entry without touching the Studio link.
- The home hero's contour drawing now runs across the whole band, positioned so its open paper sits under the copy, instead of being faded out behind it.
- Every page now sits in the frame: Humans at Eigi, Success stories, the Cookbook index, each recipe, the three legal documents and the 404 all take the left column, the phone's action bar and the home page's closing band, instead of the old header and its theme switch. Each page's own block in the column indexes what is on it: the tribe's two groups, the stories, the ten recipes, a recipe's sections and its neighbours, the three documents, the ways back from a 404. The cookbook's styling moves onto the site's serif, hairlines and single green, so a recipe reads as the same page system.

- How it is built is rebuilt on the artifact's window: a title bar that names the layer on screen, a five-step job walked through the layers inside it, a status line under the panel, and the five layers annotated down the side. The layer names, their lines and their tags are unchanged, and the panel steps are the section's own "follow one job" copy. The old pinned accordion and its five layer images are gone; the panel can be paused, and each layer can be picked on hover, click, focus or Enter.

- Fonts are served from the site itself: Newsreader, Geist and Geist Mono, plus Inter for the launch film, live in `public/fonts` with a generated `fonts.css`. The Google Fonts links and preconnects are gone, and the film's GSAP is vendored in `public/vendor`. The only third-party request left is the desktop release feed. The latin faces the first screen needs are preloaded; Inter keeps only its latin subset, because the film's copy is plain ASCII, so the other eighteen subsets are gone.
- Warm paper throughout: paper `#faf7ef`, cream `#f3efe4`, sand `#e9e3d4`, hairline `#e3ddcd`, ink `#14211a`, and one green `#1c6b38` for actions. The theme colour, the dark footer's hairlines and the share card carry the same values.
- Ask in Slack: the cairn photograph is now the section's ground, with the copy on a paper sheet, and the two pictures under it are gone.
- Four Eigis: the spec table reads as a two-by-two sheet, so the four roles are panels instead of one long list.
- What we have built so far: the three stories sit side by side under one ink rule, each with its label, headline and text.
- Go deeper: the three cards are text only, under one hairline, with the arrow doing the work.
- The Buddy card leads with "Free for anyone" instead of "Gondia, India".
- `BRAND.md` now records the shipped palette, type and corners, and ADR-011 records why they changed.
- Gave the home page, Download (`/download/`), We are hiring (`/careers/`) and Our engineers (`/fde/`) a new frame and look. The copy and the order of every home page section are unchanged.
  - A left column that stays put while the page scrolls (after exe.dev): the Eigi name, one line, Download eigi, Text eigi on WhatsApp and the Discord link. On /download it holds every machine's download; on /careers, the open roles and Apply for each; on /fde, Let's build together and an index of the page. Below 900px it becomes the top of the page, and the two actions ride along the bottom of the screen.
  - The look of the shared Eigi artifact: warm off-white paper, green-black ink and hairlines. One green marks only what we want clicked. One light theme; the light/dark switch is retired.
  - Type after Harbor's, in free fonts: Newsreader (in place of Affairs) for headlines and leads in sentence case, Geist (for Diatype) for reading, Geist Mono (for Diatype Mono) in small capitals for buttons and labels. Inter and DM Mono are gone.
  - Corners on one scale: 12px on image frames, 8px on cards and sheets, 4px on buttons, tags and pills. Circles and the device frames in the product films keep their shape.
  - Removed the template decoration: gradients, the live colour canvases, backdrop blur, glows and soft drop shadows, the dark espresso bands, the floating job card, the ticker, the mascot and the numbered labels. Every margin, padding and gap is on the 8px scale.
  - Contour-map drawings (ink on the page's own paper; lines packed close mean steep) behind the hero and the Sherpa band, and photographs of terraces, switchbacks and stone steps behind How it fits together, the Discord invitation, the closing call and the two pages' heads. The words sit on a plain sheet of paper wherever a line or photo would run through them.
  - How it fits together keeps its full diagram on a computer, scaled to the column it sits in, and becomes a stacked list on a phone. Its rows and cards have their edges back.
  - Build with Eigi's four Eigis read as a spec table: the role, its three jobs, and what it waits on.
  - One Download eigi button on the home page that names the visitor's machine. It hands over the file only where it will surely open (Windows, or a Mac that says it has Apple Silicon) and sends everyone else to /download/.

### Added

- A 1200x630 share card, `public/og.jpg`, built from the site's own type and logo. `og:image`, its width and height, and `twitter:card summary_large_image` point at it, so a shared link no longer shows the 128px favicon.
- Added the AI-native film (decorated vs native) to How it fits together. It plays muted while on screen, and waits for its play button under reduced motion.
- Added "Ask in Slack, like a teammate.", a section after See it work that sells the Slack interface, written only from lines already on the site.
- Added the Discord invitation (`discord.gg/pGv4brSnke`) before the closing call, and in the left column of every reworked page. New CTA tags: `discord`, `download`; new places: `rail`, `action-bar`.
- The tools now drift past as two rows of small logo pills moving opposite ways, under "We build on reliable foundations.", with "Any tool you use, or a custom MCP" pinned at the right end. Both rows stand still under reduced motion.
- Added the Sherpa band after About: "The AI slope is steep. Our Sherpas make sure your business climbs at its own pace.", the line that says Sherpas are our forward-deployed engineers, and Meet the Sherpas (`/fde/`).

### Fixed

- Autofilled fields on the workshop form keep the page's dark instead of the browser's white, so a filled field no longer breaks the form.
- The workshop's confirmation no longer prints the email someone typed: it says the team reads every registration and will be in touch with the next steps.
- The workshop board's column headings keep their mono style now they are h3: the rules still targeted h4, so they had fallen back to browser defaults and were clipped.
- The legal pages' contents grid no longer forces a 308px minimum: its column floor is capped at the space available, so a viewport narrower than 300px no longer scrolls sideways.
- The workshop board's three column headings are h3, so the page's heading order no longer skips a level.
- The Studio tour's play button, like the film's, has its name from the moment it is created rather than a moment later.
- The film's play button has its name from the moment it is created, instead of a moment later, so it is never announced as an unlabelled button.
- The logo is no longer clipped: the rail link was 24px tall while its masks are 32px on a computer and 28px on a phone, so the mark's top and the letters' ascenders were cut. The box now matches the mask.
- The "How it fits together" map no longer pushes its rows out of their columns: between 720px and 1600px of room each row was wider than the column it sat in, which spilled off the screen at 768px and overlapped the neighbouring column above 1200px. Rows now take the column's width, the label may shrink, and the tool icons wrap under it.
- Accessibility pass: the legal pages' sub-headings are `h3` rather than `h4`, so the heading order stops skipping a level; the frame has a "Skip to content" link again (the one in the hidden header went with it), and the main landmark takes focus when it is used. Measured on every route: one `h1`, no skipped levels, every image with `alt`, every control and field named, all text 4.5:1 or better (lowest 5.29:1), keyboard focus rings visible, and reduced motion stops every animation and pauses the film.
- A heading that is jumped past (an anchor, a restored scroll position) no longer stays hidden: anything that reaches the viewport is revealed by a scroll sweep.
- The home page's hero fills the first screen again on a computer. A rule written for the phone zeroed `.hero`'s height at every width, so the copy sat in 599px and the next section showed above the fold; the contour map now fades out under the copy instead of running through it.
- One set of actions everywhere: the hero and every closing call offer Download eigi and Text eigi on WhatsApp, and every WhatsApp button now says "Text eigi on WhatsApp" (Get AI native, Talk to Buddy, Book a call and Talk to the founder are retired as button labels). Every Download eigi link names the visitor's machine.
- The stat band's figures stay in the page for screen readers and find-in-page while the visible copy counts up; the smallest-business figure is labelled as its own group.
- The "Follow one job" caption sits on its own ink panel; the Slack steps stay readable before their turn; the system map's Built in tiles no longer overflow.
- Sections that render after the page loads (the download page's Ubuntu and checksum sections, which wait for the release feed) no longer stay invisible: only what the reveal script watches starts hidden.
- The closing call on Download, We are hiring and Our engineers is the home page's: a photograph with the words and both buttons on a paper sheet. It had become a dark block with only one button readable.
- Rashmin Chaudhari's role reads Growth.
- On phones the left column no longer fills the first screen: it folds into one row (the logo and a Menu that opens the links and the Discord link), the hero keeps a short strip of its drawing, and the headline, its buttons and the Discord link land in the first screen. On Download, We are hiring and Our engineers the page's own block (machines, roles, page index) follows the hero.

- Works inside the tools you already use moves between How it is built and How it fits together. What we have built so far opens on the industries we work in (Investment banking, Supply chain, Manufacturing, Academia, and yours) and tells three rewritten stories. The 45% finding is set as a large typographic statement. How fast it moves has a route drawing and a picture per stage; Ask in Slack has two pictures; the Go deeper cards lead with a picture; the footer is a dusk photograph with the footer's line and the two actions. Seven new images in `public/lp/climb/`.

### Removed

- Removed the "Eigi's timeline, as of November 2026." footnote.
- Removed The office (the 3D sample office) from the home page, with its script, its styles, the three.js download and its menu links.

- Added Download (`/download/`), where a person gets the Eigi desktop app, in the home page's design.
  - The visitor's own machine leads: one button with the version, the size and what the build needs beside it. All three machines stay on the page, because people download for a machine they are not sitting at.
  - Nothing about a release is written into the site. The version, the link, the size and the checksum are read in the browser from the publishing job's own feed (`stable/latest.json`), so the page is right the moment a release goes out.
  - It tells the truth in every state the feed can be in: nothing published yet, one platform published weeks before another, a feed it cannot reach, and a phone. None of them leaves a dead button.
  - Only Apple Silicon is built, so the requirement is written beside the Mac button every time, and a Mac whose browser says it is Intel is offered Studio instead of a file it cannot open.
  - Ubuntu gets the two lines that install the package and register Eigi's signed repository, so `apt upgrade` keeps it current, with the plain `.deb` as the lesser route.
  - A download link is used only when it sits on the feed's own origin, so a feed that had been tampered with could not point a download button elsewhere.
  - Reached from the nav, the menu, the footer and the "Go deeper" cards, listed in `sitemap.xml` and `llms.txt`, and pre-rendered like every other page. New PostHog event: `download_click`. (branch `feat/download-page`)

- Added the Eigi handbook to the repo: `AGENTS.md` (with `CLAUDE.md`), `docs/handbook/` (context, workflow, culture, brand, AEO), a decision log in `docs/ADR.md` and a pull request template. Every change now follows one workflow: issue, branch from `development`, PR, review, changelog, merge commit. (PR [#19](https://github.com/eigi-ai/eigi-lp/pull/19))

- Rebuilt Our engineers (`/fde/`) as one of the site's own pages, in the home page's design. It was a separate app with its own look (dot grid, offset shadows, a mascot).
  - It now has the same header, ticker, theme switch and footer as every page, and is pre-rendered like them.
  - Every section uses a home page component: the four stages in the layers list (they play in turn), the disciplines in the stories list, the four stations in the dark grid, Embed/Engineer/Deploy in the pace cards, the building blocks in the claims grid, the Sherpas as photo cards and the FAQ as the cookbook's questions.
  - The copy is the FDE page's own; the two capabilities stay labelled as project concepts.
  - The Docker image no longer builds `fde/`, and nginx serves `/fde/` like any other page. The `fde/` folder is no longer used. (branch `feat/pages-redesign`)

- Added Privacy Policy, Terms of Service and Data Deletion at `/privacy-policy/`, `/terms-of-service/` and `/data-deletion/`. The footer already linked to them; they now render instead of the 404 page. The text is Eigi's actual policy, carried over from the Agent360 site, in the home page's own design: landing.css's unused `.lgl` legal-document styles (headings, lists, the on-page contents box, callouts and the document tabs), in light and dark. Every page is pre-rendered. (branch `feat/pages-redesign`)

- Added the console doorway into the FDE page: a dark console types three lines and MEET OUR FDE., with typing sounds and a glitch on the way in. Any link to `/fde/` opens through it.

- Added the new home page (the Halo Pro v3 design) as a React route. It covers:
  - the launch film with its live device thumbnail
  - See it work, with the Slack film and the Studio tour
  - the five layers, the system map, the 3D office, the job card, and light and dark themes
  - Talk to Buddy links that carry their section tag
  - new PostHog events: `film_play`, `studio_tour`, `theme_toggle` and `job_card_open`
  - menu and footer links to the real Careers, Humans, Cookbook, Success stories and Engineers pages

  The old home page and its content files are removed. (branch `feat/new-landing`)

- Every page now uses the home page's design: Success stories, Humans at Eigi, We are hiring and the 404 page.
  - Each page has the home page's header, footer and light/dark theme switch, a hero, the numbers band where there are real figures, "Go deeper" cards to the other pages, and the home page's closing band.
  - Careers keeps the résumé upload form, restyled.
  - Humans shows the founders and the whole tribe as photo cards.
  - The old site design is removed: its nav, footer, tribe deck and Sherpie art, global styles and four font packages. (branch `feat/new-landing`)

- Added the AI-Native Founder Cookbook at `/cookbook/`, with 10 recipes in two tracks.
  - The pages use the home page's own cookbook design, in light and dark, with the same header and footer.
  - Filter chips show one track or both, and each card opens its recipe's page.
  - On a recipe, visitors can tick off steps (remembered in their browser) and copy each prompt in one click.
  - Every page is pre-rendered with its full text plus HowTo, FAQ and breadcrumb structured data.
  - The cookbook is listed in `llms.txt`, the crawler text and `sitemap.xml`. (branch `feat/new-landing`)

- Every page is now pre-rendered, so AI crawlers and search engines read the full copy without running JavaScript. That covers home, stories, humans, careers, the club and the cookbook.
  - Each page has its own title, description, canonical URL, Open Graph tags and the Eigi organisation JSON-LD.
  - The cookbook index adds an ItemList of its recipes.
  - A path with no page of its own gets the app shell (`app.html`), so it shows the 404 page, not the home page's copy.
  (branch `feat/new-landing`)

- Added `llms-full.txt` (the guide plus every recipe in full) and a Markdown version of each recipe at `/cookbook/<slug>.md`, linked from `llms.txt`. nginx serves `.md` as text. (branch `feat/new-landing`)

- PostHog now measures the whole funnel. `docs/analytics.md` lists every event and the dashboards to build.
  - On the home page: which sections are seen (`section_view`).
  - On every page: which calls to action are clicked and where (`cta_click`).
  - In the cookbook: filter, copy prompt, tick step, finish recipe.
  - Careers applications and club registrations.
  - The site's events are sent straight away, so they survive the page changing.
  - DeepSeek and Mistral now count as AI answer engines, as does Copilot's copilot.com.
  (branch `feat/new-landing`)

- `llms.txt`, `agents.md` and the crawler text now say what the new home page says, from `src/content/home.ts`: the headline, the five layers, the four Eigis, how fast it moves, and security and control. A test fails if any of those lines is missing from the page. (branch `feat/new-landing`)

- Added PostHog analytics, switched on by `VITE_POSTHOG_KEY`: events go through our own `/ingest` proxy to PostHog's US cloud, nothing is kept in cookies or storage, and visits from AI answer engines (ChatGPT, Perplexity, Claude, Gemini and others) are tagged with `ai_source` and counted as `ai_visit`. Buddy clicks, middle clicks included, send only their section tag. (PR [#17](https://github.com/eigi-ai/eigi-lp/pull/17))

- Added a Docker image (nginx, single-page fallback) and QA/production deploy workflows; QA deploys on every push to `development` and replaces the old `vaani-lp` landing container. (PR [#7](https://github.com/eigi-ai/eigi-lp/pull/7))

### Changed

- The hiring page now leads with the job name: AI Forward Deployed Engineer (Sherpa) and FDE Engineering Lead (Sensei). The cards, role headings, Apply buttons and the application form's role list all follow. (branch `fix/careers-role-titles`)

- Matched the FDE page's top bar to eigi.ai's, and fixed the rope climber losing its seat after pause and play.

- Simplified the deploy step: one short SSH script per workflow, with a health check and `docker image prune -af`. (PR [#9](https://github.com/eigi-ai/eigi-lp/pull/9))

- Rebuilt the site as a frontend-only single-page app: one `index.html`, routes in `src/App.tsx`, one folder per page under `src/pages/`, per-page titles and a 404 page. Singularity Club registrations and career applications now post to the Agent360 API at `VITE_APP_BASE_URL`. (PR [#2](https://github.com/eigi-ai/eigi-lp/pull/2))

### Fixed

- Fixed the FDE doorway logging an unhandled `AbortError` on every visit to `/fde/`: skipping the page-to-page view transition is expected there, so its rejection is now handled. (PR [#21](https://github.com/eigi-ai/eigi-lp/pull/21))

- The Studio tour and the 3D office now name the sample workspace Eigi Studio. It was "Lantern Studio", and its addresses were at lanternstudio.co.

- Visits from AI answer engines now tag their first page view with `ai_source` too. It is registered when PostHog loads, before that page view is sent. (branch `feat/new-landing`)

- Fixed the deploy health check failing while nginx starts up. (PR [#11](https://github.com/eigi-ai/eigi-lp/pull/11))

### Removed

- Removed the Eigi Singularity Club page and its registration form: the 19 October 2026 launch is over. nginx sends `/singularity-club` to the home page. (branch `feat/new-landing`)

- Removed the Singularity Club launch pop-up from the home page now that the launch has passed; the Singularity Club page stays. (PR [#14](https://github.com/eigi-ai/eigi-lp/pull/14))

- Removed the `/revamp/` asset base (`VITE_ASSET_BASE`) and the `integration/agent-360/` deployment snapshots; the site always builds for the domain root. (PR [#5](https://github.com/eigi-ai/eigi-lp/pull/5))

- Removed the `registration/` Node + MongoDB intake service, its environment keys (`MONGODB_URL`, `DATABASE_NAME`, `REGISTRATION_DIR`, `REGISTRATION_ORIGINS`) and the MongoDB service in CI. (PR [#2](https://github.com/eigi-ai/eigi-lp/pull/2))
