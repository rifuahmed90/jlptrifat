# Role & Goal

You are a senior product designer and front-end design systems architect. Design a **desktop-first visual upgrade** for an existing, live, Bengali-first JLPT Japanese learning web app called **KanjiTomo — 漢字友 · JLPT Kanji Trainer** (live reference: `https://rifuahmed90.github.io/jlptrifat/`).

The app is functional and data-rich; the task is **UI/UX elevation for desktop screens (≥1200px, up to 1500px)** — not a rewrite of data, algorithms, or app logic. Produce a concrete, buildable design specification and high-fidelity visual mockups (not generic advice). Keep the existing dark, calm, compact study mood; make it look like a premium, thoughtfully composed Japanese–Bengali study desk rather than a mobile layout stretched onto a wide monitor.

# Product Context

- Audience: Bengali-speaking learners of Japanese, JLPT N5 → N1.
- Language rule: **Bengali is primary, English is secondary** in all UI labels, meanings, and explanations. Japanese kanji/kana and `<ruby>` furigana must stay authentic Japanese glyph forms (never Chinese simplified characters).
- Content scale (must be respected in layout density):
  - 2,376 kanji, 8,136 vocabulary words, 275 grammar patterns (770 example sentences), 214 radicals, 3,703 kanji example words/sentences.
- Existing navigation views: Home, Library (Kanji grid), Words, Grammar, Radicals, Kana, Text Reader, Printable Grid, Look-Alike Kanji, Life track, Review/Quiz setup + active quiz, Profile, Settings.
- Core learning flows:
  - **Kanji detail sheet** with 3 tabs: «মূল» (main: kanji, on/kun, Bengali + English meaning, example words, example sentences), «শিখুন» (stroke-order practice canvas + writing drills), «তথ্য» (readings, look-alike twin kanji, tags).
  - **Review / Flashcards / Mock Exam**: FSRS-6 spaced repetition. A flashcard shows the kanji first, user taps «মনে করে উত্তর দেখাও», then reveals answer and grades with 4 buttons: «ভুল (1)», «কষ্ট (2)», «মনে আছে (3)», «সহজ (4)» with computed intervals on each button.
  - **Library search & filters**: JLPT level chips, topic chips, 7-module study toolkit (Kana, Look-Alike, Radicals, Words, Grammar, Text Reader, Printable Grid).

# Existing Design System (Preserve These Tokens as the Starting Point)

Single dark palette — do not invent a second color system:
- `--bg #11141A`, `--bg-deep #0D1015`, `--surface #181C24`, `--surface-2 #202632`, `--surface-3 #293141`
- `--text #E4E8F0`, `--text-2 #C3CBD9`, `--muted #8D97A8`, `--border rgba(228,232,240,0.10)`
- `--primary #7C93FF`, `--primary-strong #6379F5`, `--on-primary #0A0E1A`, `--accent #F2B34A`, `--success #5FD0A0`, `--danger #FF8080`
- Single JLPT level ramp: `N5 #5FD0A0`, `N4 #5BC0EB`, `N3 #F2B34A`, `N2 #FF9A6B`, `N1 #FF7A8A`
- Radii: button `14px`, md `16px`, card/xl `20px`, chip `999px`; press feedback `scale(0.96)` in `120ms`
- Typography: `--font-jp: "Noto Sans JP", "Hiragino Sans", ...`; `--font-bn: "Noto Sans Bengali", "Hind Siliguri", ...`
- Type scale: `11.5 / 13 / 14 / 16 / 20 / 24 / 30 / 56–72px`; **no Bengali label below 11.5px**, interactive controls ≥44px height.
- Spacing scale: `4 / 8 / 12 / 16 / 20 / 24 / 32px`.

Aesthetic direction: low eye strain, subtle surface layering, crisp 1px borders, restrained elevation, calm indigo accent, clear typographic contrast between large Japanese kanji and smaller Bengali meaning. Avoid neon gradients, heavy glassmorphism, decorative clutter, and excessive empty space.

# Current Desktop Structure & Concrete Problems to Solve

Current desktop shell (`@media (min-width: 1200px) and (hover: hover)`):
- `.app-shell` is a grid: a **96px icon rail** (`bottom-nav` repurposed as left sidebar, icons + small Bengali labels) + main column; `max-width: 1500px`.
- `.topbar` sits above the main column (brand + streak pill).
- `.view` has `max-width: 1180px; padding: 14px 40px 64px`.
- **Home** overrides to `display:block; max-width:960px; margin-inline:auto` (→ 880px content inside 40px padding), with vertical order: `home-next-card` (CTA) → `home-stat-strip` (3 metrics) → `hero-card` (today's kanji) → `home-more-fold` (collapsible «আরও দেখুন · রিভিশন ড্যাশবোর্ড, জীবন-ধারা, অগ্রগতি, পরবর্তী কাঞ্জি ও লেভেল»; inside is a 2-column bento of SRS dashboard, Life track, progress ring, up-next kanji, level grid, account bar).
- **Kanji detail sheet** on desktop: `width: min(94vw, 1080px)`, 3 tabs, sticky `.sheet-tabs` (`z-index: 20`) above the stroke-practice canvas.

Observed desktop defects to fix in your design:
1. **Misaligned CTA width:** `.view[data-view="home"] .home-next-card { max-width: 720px; }` in `css/responsive.css` makes the CTA 720px wide while the stat strip, hero card, and fold are 880px — the right edge is off by **160px**. Fix the alignment and propose a better desktop composition for the CTA (e.g. integrated into a balanced hero zone, or full-width with left primary action + right contextual summary).
2. **Unbalanced empty space:** The Home hero card (710–880px wide, single column, content left-aligned), Words level filter row, Grammar example cards, and the flashcard screen leave large empty right/bottom regions on 1280×800 and 768×1024. Use intentional desktop two-column/grid composition so whitespace feels deliberate, not accidental.
3. **Desktop flashcard split:** Card (~420px) sits on the left and the 4 rating buttons form a narrow horizontal row floating to its right, with lots of unused area around. Design a centered, comfortable desktop review stage with clear card → reveal → rating hierarchy and generous but purposeful spacing.
4. **Wide kanji sheet:** In a 1080px sheet, header and example cards are left-aligned inside full-width containers, leaving the right half empty. Propose a desktop two-column sheet layout (e.g. left: kanji identity, readings, meaning, actions, stroke preview; right: example words, sentences, story, twins) while keeping the 3-tab model intact.
5. **96px icon rail:** Keep a compact navigation rail, but improve label legibility, active-state clarity, and grouping of secondary destinations (Reader / Tools / Profile / Settings).

# Screens & States to Design (High-Fidelity Desktop Mockups Required)

1. **Home (default, fold closed + fold expanded)** — CTA, 3-stat strip, today's kanji hero, «আরও দেখুন» bento with SRS dashboard / Life / progress / up-next / levels.
2. **Kanji detail sheet — all 3 tabs** («মূল», «শিখুন» with stroke canvas, «তথ্য» with look-alike twins), including sticky tab bar and section spacing.
3. **Review setup + active Flashcard** — pre-reveal and post-reveal states with the 4 FSRS rating buttons and their interval labels.
4. **Words** — search, Level / Topic / Part-of-speech filter rows («な-বিশেষণ» etc.), and vocabulary list with audio buttons and word kanji forms.
5. **Grammar** — pattern card, Bengali explanation, formation box, example sentences with `<ruby>` furigana aligned above kanji.
6. **Library (Kanji grid)** — search, JLPT/Topic chips, 7-module Study Toolkit bento, kanji cards.
7. **Secondary states** — Radicals filter grid, Settings; plus empty/search-no-results and loading states.

# Hard Constraints (Non-Negotiable)

- **Dark theme only**; keep the palette tokens above (you may refine surface elevation/spacing, not replace the color language).
- **Bangla-first**; every Bengali string in mockups must be natural, simple, and correctly spelled. Sample UI strings: «নতুন ৩টি শিখুন», «আজকের প্রথম পাঠ · নতুন কাঞ্জি», «দিনের ধারা», «শিখা কাঞ্জি», «কুইজ সঠিকতা», «আজকের রিভিশন», «মূল / শিখুন / তথ্য», «মনে করে উত্তর দেখাও», «ভুল (1) / কষ্ট (2) / মনে আছে (3) / সহজ (4)», «বাংলা অর্থ সামনে», «সব যমজ কাঞ্জি», «আরও দেখুন».
- **No horizontal overflow** at any width from **390px → 768px → 1280px → 1500px**. Tablet (768–1199px) and mobile (<860px) must remain clean and usable; mobile keeps the bottom navigation bar, desktop uses the left rail.
- **Compact, low eye strain**: keep information density appropriate for a serious study tool; do not turn it into a sparse marketing page.
- **Data & logic are frozen**: FSRS-6 21 default weights and formulas must never change; quiz/mock must never alter SRS schedule; existing saved progress keys in `localStorage` (`kanji-dark-v1`) and Firebase must remain compatible. Do not invent readings, meanings, translations, or kanji stories.
- **Accessibility**: ≥44px interactive targets, ≥11.5px Bengali text, readable contrast on dark surfaces, visible focus states, `prefers-reduced-motion` respected, proper `<ruby>`/`rt` furigana alignment and line-height.

# Deliverables

1. **Desktop design direction**: short rationale (3–5 bullets) and a refined token/spacing table (only where you improve on the existing system).
2. **Layout blueprints**: exact grid columns, max widths, spacings, and alignment rules for the desktop shell and each key screen above — explicitly showing how the 720px vs 880px CTA mismatch, empty regions, and 1080px sheet are resolved.
3. **Component specs**: buttons, chips/filters, cards, stat tiles, tabs, sheet, search field, rating buttons, kanji display + furigana, level badges.
4. **High-fidelity visual mockups** for the 6 primary screens/states listed above at **1280×800** (plus a compact 768px adaptation note and 390px guardrail).
5. **Implementation mapping** to the existing codebase so a developer can apply it without breaking behavior:
   - `css/styles.css` (tokens, components), `css/responsive.css` (breakpoints ≥860px / ≥1200px, Home grid, `.home-next-card`, `.sheet`), `js/views.js` (markup structure for Home, Words, Grammar, Browse, kanji sheet), `js/app.js` (view state, sheet, quiz flow).
   - Cache version bump required after shipping (`index.html ?v=N`, `sw.js kanji-dark-vN`, `scripts/verify-build.js`).
6. **QA checklist**: what to verify visually at 390 / 768 / 1280 / 1500px, plus explicit checks that FSRS/SRS/progress remain untouched.

Ask me any clarifying question before starting if something is ambiguous, otherwise proceed directly to the design specification and mockups.
