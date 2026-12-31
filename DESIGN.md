# KanjiTomo — Design System (DESIGN.md)

এই ফাইলটা অ্যাপের ডিজাইন সিদ্ধান্তের একতরফা সূত্র (single source of truth)।
যেকোনো নতুন স্কিন/সেকশন শুধু এই টোকেন ব্যবহার করবে — hardcode hex/size নয়।

## রং (dark-only · 4-color Japanese palette + washi text, Step 48)

পুরো অ্যাপে মাত্র চারটি রং, আর লেখার জন্য washi। সব ভ্যারিয়েন্ট এই টোকেনের shade/opacity।

| টোকেন | মান | ব্যবহার |
|---|---|---|
| `--bg` | `#0E1116` | 墨 (sumi) — পেজ ব্যাকগ্রাউন্ড (`--bg-deep`, `--navy` একই) |
| `--surface` | `#1B2436` | 藍 (ai) — কার্ড/সেকশন; `--surface-2: #24304A`, `--surface-3: #2E3C5C` একই রঙের হালকা shade |
| `--primary` | `#6E8BFF` | indigo — অ্যাকটিভ স্টেট, সঠিক উত্তর, প্রাইমারি বাটন |
| `--accent` | `#E4572E` | 朱 (shu) — **শুধু ছোট accent**: streak, badge, wrong answer; পুরো কার্ডে কখনো নয় |
| `--text` | `#F2EFE9` | washi — প্রাইমারি টেক্সট; `--text-2` (78%), `--muted` (62%) একই রঙের কম opacity |

**নিয়ম:**
- Level রঙ (N5–N1) পাঁচটা আলাদা hue নয় — সব indigo-এর shade/opacity (`--level-n5-rgb` … `--level-n1-rgb`)।
- Success সবুজ নয়: **correct = `--primary`**, **wrong = `--accent`** (`--success`/`--danger` যথাক্রমে primary/accent-এর alias)।
- RGB channel token (`--bg-rgb`, `--surface-rgb`, `--text-rgb`, `--primary-rgb`, `--accent-rgb`, `--level-n*-rgb`) সব alpha variant-এর সূত্র; `index.html` `theme-color`, `manifest.json`, `js/app.js` `UI_PALETTE` একই মানে sync।
- হার্ডকোড hex/RGB CSS body-তে নয় — শুধু `:root`-এ; Google বাটনের ব্র্যান্ড রঙ ও হাতে-লেখার কাগজের canvas আলাদা বাহ্যিক উপাদান।

## টাইপোগ্রাফি (iOS · 5 size, 2 weight)

- **বাংলা:** Noto Sans Bengali / Hind Siliguri (`--font-bn`)
- **জাপানি:** Noto Sans JP (`--font-jp`)
- **ল্যাটিন/UI:** Outfit

| টোকেন | মান | ভূমিকা |
|---|---|---|
| `--font-title` | 28px | title |
| `--font-heading` | 20px | heading |
| `--font-body` | 16px | body |
| `--font-small` | 14px | small |
| `--font-label` | 12px | label |
| `--fw-regular` | 400 | সাধারণ টেক্সট |
| `--fw-bold` | 700 | হেডিং/এম্ফ্যাসিস |

500/600/800 weight ব্যবহার নেই। বড় কাঞ্জি glyph (`--font-kanji-lg: 56px`, `--font-kanji-md: 36px`, hero/detail/quiz glyph) একমাত্র ব্যতিক্রম।

## স্পেসিং স্কেল (iOS)

`--space-1 … --space-8` = **4, 8, 12, 16, 20, 24, 32, 40 px**।
এই স্কেলের বাইরে padding/margin/gap নেই।

| স্তর | টোকেন | মান |
|---|---|---|
| পেজের ধারে | `--page-edge` (`--space-5`) | 20px |
| কার্ডের ভেতরে | `--card-pad` (`--space-4`) | 16px (প্রয়োজনে 20px) |
| section-এর মাঝে | `--section-gap` (`--space-7`) | 32px |

## Radius / Border / Motion (iOS ছোঁয়া)

| টোকেন | মান |
|---|---|
| `--radius-card`, `--radius-md`, `--radius-lg`, `--radius-xl` | 20px (কার্ড) |
| `--radius-button` | 14px (বাটন) |
| `--radius-chip` | 999px (pill) |
| `--border` | `1px solid rgba(var(--text-rgb), 0.08)` (hairline) |
| `--bottom-nav` | `rgba(var(--surface-rgb), 0.8)` + `backdrop-filter: blur(20px)` frosted glass |
| `--press-scale` | `0.97` (press-এ scale) |

## ট্যাপ টার্গেট
কমপক্ষে **44×44px** (W3C/Google guideline)।

## ইনফোমেশন আর্কিটেকচার

Bottom nav 5 ট্যাব: **আজ / লাইব্রেরি / রিভিউ / রিডার / আরও**
(Today / Library / Review / Reader / More)।

## নিয়ম

1. নতুন CSS-এ hardcode hex/px না — টোকেন।
2. রং, স্পেসিং ও ফন্টের সব পরিবর্তন `:root` থেকে নিয়ন্ত্রণ।
3. কোনো data/progress/FSRS logic-এ হাত না দেওয়া — ডিজাইন শুধু CSS/টোকেন স্তর।
