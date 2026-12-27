# Dekho — Free Movies & Live TV, No Ads

সম্পূর্ণ ফ্রি, বিজ্ঞাপন ছাড়া, লগইন ছাড়া legal streaming website — বাংলাদেশের দর্শকের জন্য Bangla UI।

**Live:** https://dekho.moinulstudio.xyz

## কী আছে

- **Public Domain ক্লাসিক** — Internet Archive থেকে (His Girl Friday, Night of the Living Dead, Nosferatu, The General …)
- **Creative Commons ওপেন মুভি** — Blender Foundation/Studio-র অ্যানিমেশন (Big Buck Bunny, Sintel, Spring …), অফিসিয়াল YouTube embed
- **লাইভ টিভি** — অফিসিয়াল সংবাদ চ্যানেলের YouTube live embed, আসল channel iconসহ
- **খেলাধুলা** — BCB, ICC, FIFA, AFC, Olympics, World Athletics-এর অফিসিয়াল YouTube live/highlights embed; T Sports paid channel বলে শুধু অফিসিয়াল link card (Dekho-তে চলে না)
- Hero spotlight, PINNED, সদ্য যোগ করা, curated Top 10, ভাষা+জঁর filterসহ ঘন poster grid, category rows, search
- Watchlist ও Continue Watching (localStorage — অ্যাকাউন্ট লাগে না)
- PWA (installable), responsive, SEO/OG/sitemap

## Legal

Dekho কোনো ভিডিও নিজে হোস্ট করে না। প্রতিটা title-এর source/license যাচাই করে
`catalog.js`-এ রাখা হয়েছে এবং কার্ডে দেখানো হয়। কোনো title নিয়ে আপত্তি থাকলে
GitHub issue খুলুন — যাচাই করে সরিয়ে দেওয়া হবে।

কোনো পেমেন্ট, সাবস্ক্রিপশন বা বিজ্ঞাপন নেই — কনটেন্টগুলোই ফ্রি-লাইসেন্সের বলে।

## Tech

Vanilla HTML/CSS/JS, Cloudflare Pages. Poster ছবিগুলো মূল source
(Internet Archive / official YouTube thumbnail) থেকে নিয়ে `posters/`-এ রাখা —
repo-তে binary ফাইল push করা হয়নি, live site-এ সব poster ও channel icon (`channels/`) আছে।

বানিয়েছেন **Moinul Islam** (বাংলাদেশ)।
