# ধাপ-৩৬: UI polish · Home hybrid · এক রঙ সিস্টেম · বাগ ফিক্স

- **Commit:** `ed814fd` (feat, v144) → `<live-fix>` (desktop responsive fix, v145); পুশ: `git push origin master:main`
- **Cache v145:** `index.html` (`?v=145`, ৮টি) ও `sw.js` (`kanji-dark-v145`) — v144 পুশের পর লাইভ টেস্টে desktop grid বাগ ধরা পড়ায় v145-এ ঠিক করা হয়েছে
- **ফাইল:** `index.html`, `manifest.json`, `sw.js`, `css/styles.css`, `css/responsive.css`, `js/views.js`, `js/app.js`, `js/data-core.js` (শুধু build timestamp), `scripts/verify-build.js`, `reports/step36-ui-polish.md`
- **ডেটা / FSRS:** কোনো ডেটা, FSRS-6 ওয়েট, ফর্মুলা বা saved state ফিল্ড বদলানো হয়নি।

## ১. Home hybrid লেআউট
`renderHome()` এখন এই ক্রমে রেন্ডার করে:

1. **বড় CTA সবার আগে** — `homeNextActionMarkup()` (due থাকলে «আজকের রিভিশন · N due», due=০ হলে «নতুন ৩টি শিখুন»)।
2. **খোলা অংশ (ভাঁজের বাইরে):** compact stat strip `home-stat-strip` (শিখা কাঞ্জি / দিনের ধারা / কুইজ সঠিকতা) → আজকের কাঞ্জি `hero-card`।
3. **ভাঁজ `<details class="home-more-fold">`** — লেবেল: «আরও দেখুন · রিভিশন ড্যাশবোর্ড, জীবন-ধারা, অগ্রগতি, পরবর্তী কাঞ্জি ও লেভেল»। ভেতরে **শুধু** `srs-card` (SRS dashboard), `life-card` (Life track), `progress-card` (progress ring), `up-next-section`, `levels-section`, `home-account-bar`।

আগের `home-head` ও `weak-spot-card` Home থেকে সরানো হয়েছে (সাপ্তাহিক দুর্বল বিন্দু লজিক ও কুইজ পথ অটুট)।

| মাপ | আগে | পরে |
|---|---|---|
| CTA-র পরে খোলা stat strip | ০ | ১ (compact, ৩ মেট্রিক) |
| ভাঁজের বাইরে hero | ০ | ১ |
| ভাঁজের ভেতরের ব্লক | ৯ (account, hero, stat, weak-spot, SRS, Life, progress, up-next, levels) | ৬ (শুধু নির্ধারিত) |
| ভাঁজের লেবেল | «আরও দেখুন · অগ্রগতি, আজকের কাঞ্জি ও টুলস» | «আরও দেখুন · রিভিশন ড্যাশবোর্ড, জীবন-ধারা, অগ্রগতি, পরবর্তী কাঞ্জি ও লেভেল» |

## ২. এক রঙ সিস্টেম ও একটাই level ramp
`:root`-এ একটাই প্যালেট টোকেন সেট: `bg #11141A`, `surface #181C24`, `surface-2 #202632`, `text #E4E8F0`, `muted #8D97A8`, `primary #7C93FF`, `primary-strong #6379F5`, `accent #F2B34A`, `success #5FD0A0`, `danger #FF8080`। পুরনো mint `rgba(143,231,198)` / teal `rgba(95,211,172)` / violet / gold-এর সব hardcoded RGBA ও hex মান টোকেনে রূপান্তর (`var(--…-rgb)` চ্যানেলসহ) করা হয়েছে। CSS-এর `:root`-এর বাইরে কোনো hardness colour literal নেই; JS-এর inline SVG/CSS স্টাইলও `var(--…)` টোকেন ব্যবহার করে, আর Canvas/SVG-এর জন্য `js/app.js`-এ একই প্যালেটের `UI_PALETTE` ধ্রুবক যোগ করা হয়েছে (Google brand SVG রঙ অটুট)।

**Level ramp একটাই:** `--level-n5 #5FD0A0`, `--level-n4 #5BC0EB`, `--level-n3 #F2B34A`, `--level-n2 #FF9A6B`, `--level-n1 #FF7A8A` — `.level-badge`, `.level-dot`, `.shh-tag.level-tag`, `.khb-tag-pill`, `.radical-kanji` ও SRS ড্যাশবোর্ড টাইল সব একই ramp ব্যবহার করে।

`index.html`-এ `<meta name="theme-color" content="#11141A">` এবং `manifest.json`-এ `theme_color` / `background_color` `#11141A` মেলানো হয়েছে।

| মাপ | আগে | পরে |
|---|---|---|
| পুরনো mint/teal/violet/gold literal (`css/styles.css`) | ২০২ | ০ |
| `css/styles.css`-এ `:root`-এর বাইরে colour literal | ৬৪৫ | ০ |
| `css/responsive.css` colour literal | ৪ | ০ |
| `js/views.js` colour literal | ৭০ | ০ |
| `js/app.js` পুরনো mint/teal literal | ১০ | ০ |

## ৩. Button / card / typography
- `.btn.primary`: `linear-gradient(135deg, var(--primary) 0%, var(--primary-strong) 100%)` (#7C93FF→#6379F5), লেখা `var(--on-primary)` = `#0A0E1A`, indigo ছায়া + inset highlight (`--shadow-primary`)।
- Radius টোকেন: `--radius-button: 14px`, `--radius-card: 20px`, `--radius-chip: 999px`; বাটন/কার্ড/চিপ সব জায়গায় টোকেন প্রয়োগ।
- Press feedback: `scale(0.96)` · `120ms` (`--press-scale`, `--press-duration`) বাটন, চিপ, ট্যাব ও কার্ডে।
- `.sheet-tab-btn`, `.stage-tab-btn`, `.nav-item` সবের `min-height: 44px`।
- বাংলা লেবেলের ন্যূনতম ফন্ট `11.5px` (`--font-xs` ও CSS/inline সব ছোট `font-size` আপডেট)।

## ৪. বাগ ফিক্স
- **«শিখুন» ট্যাবের sticky bar:** `.sheet-tabs`-এর `z-index: 3` → `20` (অস্বচ্ছ `var(--surface)` পটভূমি সহ)। «শিখুন»-এর `.practice-canvas` ও অন্য সব স্তর সর্বোচ্চ `z-index: 3`, তাই লেখা/ক্যানভাস আর sticky ট্যাব_bar-এর ওপরে ভাসে না।
- **যমজে একই কাঞ্জি দুইবার:** `getLookAlikeCharsForKanji()` এখন বর্তমান কাঞ্জিকে তুলনা তালিকায় অন্তর্ভুক্ত করে না (এবং ডুপ্লিকেট দূর করে); শিটের «দেখতে একই রকম কাঞ্জি» প্যানেলে «বর্তমান» কার্ডে কাঞ্জিটি একবারই দেখায়। কুইজের `twinChars`-এও `Set` দিয়ে ডুপ্লিকেট রোধ করা হয়েছে।

| মাপ | আগে | পরে |
|---|---|---|
| `.sheet-tabs` z-index | 3 | 20 |
| যমজ তুলনায় বর্তমান কাঞ্জির উপস্থিতি | ২ বার («বর্তমান» + তুলনা কার্ড) | ১ বার (শুধু «বর্তমান») |

## ৫. build / verify
- `node scripts/build-data.js` — সফল: Kanji **২৩৭৬** (Level 80, Level 167, N3 386, N2 398, N1 1345), Vocabulary **৮১৩৬**, Grammar **২৭৫**, Radicals **২১৪**, Kanji examples **৩৭০৩**; `js/data-core.js`-এ শুধু `generated` timestamp বদলেছে।
- `node scripts/verify-ruby.js` — **৩৭০৩** চেক, **০** mismatch, **PASSED**।
- `node scripts/verify-build.js` — **✓ ALL KANJITOMO CHECKS PASSED 100%!** নতুন «33. Step 36 UI Polish Check»-এ ১৬টি চেক (Home ক্রম, ভাঁজের বিষয়বস্তু, বাংলা লেবেল, প্যালেট, theme-color, পুরনো রঙ=০, বাটন টোকেন, 44px ট্যাব, 11.5px ন্যূনতম ফন্ট, sticky z-index, যমজ ডুপ্লিকেট=০, cache v144) সব `true`; পুরোনো ক্যাশ চেক v143→v144 ও step35-এর Home ক্রম নতুন hybrid লেআউট অনুযায়ী আপডেট করা হয়েছে।
- `node --check js/views.js`, `node --check js/app.js` — সফল; `css/styles.css` ও `css/responsive.css`-এ ব্রেস ব্যালেন্স ০/০।

## ৬. মানব যাচাই দরকার (auditor)
- লাইভ সাইটে Home-এর CTA → stat strip → hero → ভাঁজ ক্রম, ভাঁজ খোলা/বন্ধ আচরণ।
- «শিখুন» ট্যাবে স্ক্রল করার সময় sticky ট্যাব বারের ওপরে কোনো লেখা/ক্যানভাস না ভাসা।
- কাঞ্জি শিটের «যমজ কাঞ্জি» প্যানেলে বর্তমান কাঞ্জি একবারই দেখানো।
- নতুন প্যালেট/বাটনে কনট্রাস্ট, মোবাইলে অনুভূমিক overflow না থাকা, পুরোনো saved state (localStorage/Firebase) লোড।

## ৭. লাইভ টেস্টে পাওয়া বাগ ও ফিক্স (v145)
মালিকের অনুরোধে লাইভ সাইট ব্রাউজারে খুলে মোবাইল (390×844) ও ডেস্কটপ (1280×800) পরীক্ষা করা হয়েছে:

- **মোবাইল:** CTA → stat strip → hero → ভাঁজ ক্রম ঠিক; «শিখুন» ট্যাবে স্ক্রল করলে sticky ট্যাব বারের ওপরে ক্যানভাস/লেখা ভাসে না (`elementFromPoint` → `.sheet-tab-btn`, `z-index 20 > 3`); «তথ্য» ট্যাবের যমজ প্যানেলে বর্তমান কাঞ্জি `話` একবারই (৪টি আলাদা যমজ); কোনো কনসোল errors বা অনুভূমিক overflow নেই।
- **ডেস্কটপ বাগ (v144):** `css/responsive.css`-এ ≥860px-এর পুরোনো `.view[data-view="home"]` grid (`grid-template-areas: head/account/hero/stats/srs/up/levels`) নতুন hybrid কাঠামোর সাথে মেলেনি — ফলে CTA বামে, fold summary ডানে, stat strip hero-র নিচে চলে গিয়েছিল।
- **ফিক্স:** desktop Home-এ `display: block; max-width: 960px; margin-inline: auto` সেট করে CTA → stat strip → hero → fold ক্রম সব স্ক্রিনে নিশ্চিত করা হয়েছে; খোলা fold-এর ভেতর ≥860px-এ ২-কলাম bento গ্রিড (SRS, Life, account bar পূর্ণ প্রস্থ) প্রয়োগ। CDN-এ নতুন CSS পৌঁছাতে cache **v144 → v145** করা হয়েছে।
- **পুনরায় যাচাই:** v145-এ `verify-ruby.js` (৩৭০৩/০) ও `verify-build.js` (সব চেক পাস, `cache145: true`) সফল; ডেস্কটপ Home-এ [`home-next-card`, `home-stat-strip stat-row`, `hero-card`, `home-more-fold`] ক্রম ও `scrollWidth == clientWidth` নিশ্চিত।

বিল্ডার এখন লাইভ সাইটে উপরের সব পয়েন্ট পরীক্ষা করেছে; auditor-এর চূড়ান্ত যাচাই বাকি।
