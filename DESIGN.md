# KanjiTomo — Design System (DESIGN.md)

এই ফাইলটা অ্যাপের ডিজাইন সিদ্ধান্তের একতরফা সূত্র (single source of truth)।
যেকোনো নতুন স্কিন/সেকশন এই টোকেন ব্যবহার করবে — hardcode hex/size নয়।

## লোগো

**লোগো A:** 友 অক্ষর, indigo টাইলে (gradient: `#465BD8` → `#2b3a8f`),
একটা amber ডট (`#F5B84B`) কোণায়। Topbar-এর brand-mark, PWA icon, splash — সব এই লোগো।

## রং (dark-only)

| টোকেন | মান | ব্যবহার |
|---|---|---|
| `--bg` | `#0F1420` | পেজ ব্যাকগ্রাউন্ড |
| `--bg-deep` | `#0B0F19` | body-র গ্রেডিয়েন্ট ভিত্তি |
| `--surface` | `#182033` | কার্ড/সেকশন |
| `--surface-2` | `#202A42` | raised (active/pressed কার্ড) |
| `--surface-3` | `#2B3754` | track, ring-ভিত্তি, সর্বোচ্চ raised |
| `--border` | `#2B3754` (২৫% alpha) | সাধারণ বর্ডার |
| `--border-strong` | `#2B3754` (৬০% alpha) | উঁচু emphasis |
| `--text` | `#F4F6FB` | প্রাইমারি টেক্সট |
| `--text-2` | `#C4CBDC` | সেকেন্ডারি টেক্সট |
| `--muted` | `#AAB4C8` | লেবেল, সাবটেক্সট |
| `--primary` | `#8EA2FF` | ব্র্যান্ড indigo — accent, অ্যাকটিভ স্টেট |
| `--primary-strong` | `#6D84F5` | গ্রেডিয়েন্টের দুর্দম কোণা |
| `--on-primary` | `#0F1420` | primary-র ওপর টেক্সট |
| `--primary-container` | `#23306B` | active pill, সিলেক্টেড টাইল |
| `--on-primary-container` | `#C6D0FF` | primary-container-র টেক্সট |
| `--action` | `#465BD8` | প্রাইমারি বাটনের ব্যাকগ্রাউন্ড |
| `--accent` | `#F5B84B` | streak pill, warning, highlight (আম্বার) |
| `--accent-container` | `#3A2A12` | amber pill-র ভিত্তি |
| `--navy` | `#081522` | হERO section deep background, primary surface |
| `--success` | `#62D29B` | সঠিক উত্তর, complete |
| `--danger` | `#FF7A7A` | ভুল উত্তর, delete |
| `--info` | `#38BDF8` | info/level tag (N4-এর মতো sky) |

**নੌভি টোকেন (`--navy`) aclaration:**
`--navy (#081522)` হলো হERO সেকশন বা পূর্ণ صفحه ব্যাকগ্রাউন্ডের গভার সারফেস কালার। এটি `--bg-deep` এর darker ভার্সন, bright accent নয়। সIlluminate intentional depth খুঁজে পাওয়ার জন্য ব্যবহার করা হয়, brightness বা accent হিসেবে নয়।--

পুরনো mint/amber/lav/coral টোকেনের জায়গায় এই টোকেন — পুরনো নাম থাকবে alias
(যাতে বাকি সেকশনগুলো এখনই না ভাঙে), ধাপে ধাপে বদলে দেওয়া হবে।

## টাইপোগ্রাফি

- **বাংলা:** Hind Siliguri (Google Fonts) — fallback: Noto Sans Bengali
- **জাপানি:** Noto Sans JP
- **ল্যাটিন/UI:** Outfit

স্কেল (`--font-*` টোকেন):

| টোকেন | মান |
|---|---|
| `--font-xs` | 10px |
| `--font-sm` | 12px |
| `--font-md` | 14px |
| `--font-lg` | 16px |
| `--font-xl` | 20px |
| `--font-2xl` | 24px |
| `--font-3xl` | 30px |
| `--font-hero` | 72px |
| `--font-hero-sm` | 56px |

কোণার অক্ষর (hero character) `--font-jp`, বাকি সব UI `--font-bn` chain।

## স্পেসিং স্কেল

`4 / 8 / 12 / 16 / 20 / 24 / 32 px` — `--space-1 … --space-7`।
মূল্য ৪px-এর গুণিতক হওয়াই চাই (৫, ৭, ৯px-এর মতো value আর নয়)।

## Radius

| টোকেন | মান |
|---|---|
| `--radius-sm` | 8px |
| `--radius-md` | 16px (বাটন) |
| `--radius-lg` | 22px (কার্ড) |
| `--radius-xl` | 28px (বিশাল hero-কার্ড) |
| `--radius-full` | 999px (pill) |

## ট্যাপ টার্গেট

কমপক্ষে **48×48px** (W3C/Google guideline)। ছোট ভিজ্যুয়াল আইকন থাকলে
`min-width/min-height: 48px` দিয়ে hit-area বাড়ানো হয়।

## ইনফোমেশন আর্কিটেকচার (লক্ষ্য)

Bottom nav 5 ট্যাব: **আজ / লাইব্রেরি / রিভিউ / রিডার / আরও**
(Today / Library / Review / Reader / More)।
বর্তমান Home/Kanji/Quiz/You-এর রূপান্তর পরের ধাপে হবে — এখনো এই নীতিকাঠামোতে না।

## নিয়ম

1. নতুন CSS-এ hardcode hex/px না — টোকেন।
2. পুরনো hardcode value যেমন দেখা তেমন token-এ fold করা হবে (স্ক্রিন-ভিত্তিক,
   এক সেশনে এক স্ক্রিন)।
3. কোনো data/progress/JS logic-এ হাত না দেওয়া — ডিজাইন শুধু CSS/টোকেন স্তর।
