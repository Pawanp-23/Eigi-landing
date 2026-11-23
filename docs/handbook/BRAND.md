# Brand: names, voice and look

## Names (always spelled this way)

| Use | Never |
|---|---|
| **Eigi** (the company); **an Eigi**, **Eigis** (AI teammates) | EIGI in running text, Eigi AI as a product name |
| **eigi.ai** (the address, no www) | www.eigi.ai |
| **Buddy** (our own Eigi on WhatsApp) | other names for Buddy |
| **Sherpa** (forward-deployed engineer), **Sensei** (FDE engineering lead) | Sherpas as a product; "Sensie" |
| **Gondia** (the community story's town) | misspellings |

## Voice

- **Plain, warm, specific.** Write the way a capable friend explains things.
- Lead with what the reader gets. Name things by what people recognise.
- Short sentences. Active voice. Buttons say exactly what happens ("Talk to Buddy", "Approve").
- **No em dashes.** No hype words, no "100x", no "revolutionise".
- **No invented claims.** Only facts the company has approved; examples and demos are labelled as examples.
- US English for the US audience; USD; founder words (runway, raise, launch, first hire).

## The definition (the sentence the world should repeat)

> Eigi gives founders and small teams AI teammates that do real work across operations, support, sales and admin, inside the tools they already use, set up by a forward-deployed engineer who stays to improve them.

## Look: the home page (Halo Pro v3)

- **Warm paper and ink:** paper `#faf7ef`, cream `#f3efe4`, sand `#e9e3d4`, hairline `#e3ddcd`; ink `#14211a`, second ink `#2d3a32`, mute `#5e6a61`. One green, `#1c6b38`, marks only what we want clicked. There is one light theme; the light/dark switch is retired.
- **Type:** Newsreader for headlines and leads, Geist for reading, Geist Mono for the nav, buttons and small labels.
- **One source:** the tokens and components are in `src/pages/Landing/landing.css`, and the frame's overrides in `src/pages/Landing/rail.css`. Other pages are built from them through `SitePage` (`pages.css` adds only what a page needs); a new page reuses a component before it adds one.
- **Corners:** 12px on image frames, 8px on cards and sheets, 4px on buttons, tags and pills. **Space:** every margin, padding and gap sits on the 8px scale.
- **Words on paper:** wherever a line or a photograph would run through the copy, the copy gets a plain sheet of paper under it.
- **People, not mascots:** the team appears as real photos. No mascots or cartoon characters.
- **Avoid the "AI-generated" look:** filler text, purple gradients, floating glassy cards, emoji as decoration, everything centred, new uppercase labels the design doesn't already have.

## Motion

- Purposeful and gentle. One memorable moment beats many small ones.
- Always respect "reduce motion": the page must read perfectly with every animation off.
