/* Dekho app — free legal streaming, no ads, no login. */
(function(){
"use strict";
const MOVIES = window.DEKHO_MOVIES || [];
const LIVE = window.DEKHO_LIVE || [];
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const bn = n => n==null ? "—" : String(n).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]);

const CATS = [
 ["all","সব"],["bangla","বাংলা সিনেমা ও নাটক"],["animation","অ্যানিমেশন"],["horror","হরর"],["comedy","কমেডি"],
 ["action","অ্যাকশন / অ্যাডভেঞ্চার"],["thriller","থ্রিলার / নয়ার"],["scifi","সাই-ফাই"],
 ["family","পরিবার"],["classic","ক্লাসিক"]
];
const ROWS = [
 ["bangla","বাংলা সিনেমা ও নাটক — অফিসিয়াল ফ্রি"],
 ["animation","অ্যানিমেশন ও ওপেন মুভি"],
 ["horror","হরর ক্লাসিক"],
 ["comedy","কমেডি"],
 ["action","অ্যাকশন ও অ্যাডভেঞ্চার"],
 ["thriller","থ্রিলার ও ফিল্ম নয়ার"],
 ["family","পরিবারের জন্য"],
 ["classic","সিনেমার স্বর্ণযুগ"]
];

const store = {
 get(k,f){ try{ return JSON.parse(localStorage.getItem("dekho-"+k)) ?? f; }catch(e){ return f; } },
 set(k,v){ try{ localStorage.setItem("dekho-"+k, JSON.stringify(v)); }catch(e){} }
};
let watchlist = store.get("watchlist", []);
let continueList = store.get("continue", []); // [{id, at}]
let activeCat = "all", query = "", currentDetail = null;

const byId = id => MOVIES.find(m => m.id === id);
const badgeClass = m => m.source === "Official YouTube" ? "badge yt" : (m.source.startsWith("CC") ? "badge cc" : "badge");
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function toast(msg){
 const t = $("#toast"); t.textContent = msg; t.classList.remove("hidden");
 clearTimeout(t._h); t._h = setTimeout(()=>t.classList.add("hidden"), 2600);
}

function cardHTML(m){
 const saved = watchlist.includes(m.id);
 return `<article class="card" data-open="${m.id}" tabindex="0" role="button" aria-label="${esc(m.title)}">
   <div class="card-poster"><img src="${m.poster}" alt="${esc(m.title)} poster" loading="lazy"
     onerror="this.style.display='none'"><div class="play-hover"><span>▶</span></div></div>
   <div class="card-body"><h3>${esc(m.title)}</h3>
     <p class="card-meta">${bn(m.year)} · ${esc(m.genre)}</p>
     <div class="card-foot"><span class="${badgeClass(m)}">${esc(m.source)}</span>
     <button class="list-btn ${saved?"saved":""}" data-list="${m.id}">${saved?"✓ লিস্টে আছে":"＋ লিস্টে রাখুন"}</button></div>
   </div></article>`;
}

function renderRail(el, movies){ el.innerHTML = movies.map(cardHTML).join(""); }

/* ---------- hero carousel ---------- */
const heroes = MOVIES.filter(m => m.hero);
let heroIdx = 0, heroTimer = null;
function renderHero(){
 $("#hero").innerHTML = heroes.map((m,i)=>`
  <div class="hero-slide ${i===0?"on":""}" data-hero="${i}">
    <div class="hero-bg" style="background-image:url('${m.poster}')"></div>
    <div class="hero-shade"></div>
    <div class="hero-content">
      <span class="hero-kicker">আজকের স্পটলাইট · সম্পূর্ণ ফ্রি</span>
      <h1>${esc(m.title)}</h1>
      <div class="hero-meta"><span>${bn(m.year)}</span><span>${esc(m.genre)}</span><span class="${badgeClass(m)}">${esc(m.source)}</span></div>
      <p>${esc(m.desc)}</p>
      <div class="hero-actions">
        <button class="btn btn-play" data-play="${m.id}">▶ এখনই দেখুন</button>
        <button class="btn btn-ghost" data-open="${m.id}">বিস্তারিত</button>
      </div>
    </div>
  </div>`).join("") +
  `<div class="hero-dots">${heroes.map((_,i)=>`<button data-dot="${i}" class="${i===0?"on":""}" aria-label="স্লাইড ${bn(i+1)}"></button>`).join("")}</div>`;
 startHero();
}
function goHero(i){
 heroIdx = (i + heroes.length) % heroes.length;
 $$(".hero-slide").forEach((s,j)=>s.classList.toggle("on", j===heroIdx));
 $$(".hero-dots button").forEach((d,j)=>d.classList.toggle("on", j===heroIdx));
}
function startHero(){
 clearInterval(heroTimer);
 heroTimer = setInterval(()=>{ if(!document.hidden && !$("#view-home").classList.contains("hidden")) goHero(heroIdx+1); }, 6500);
}

/* ---------- home rows ---------- */
function renderHome(){
 renderRail($("#top10"), []); // replaced below with ranked markup
 const top = MOVIES.filter(m=>m.rank).sort((a,b)=>a.rank-b.rank).slice(0,10);
 $("#top10").innerHTML = top.map(m=>`<div class="top10-item"><span class="top10-num">${m.rank}</span>${cardHTML(m)}</div>`).join("");
 $("#home-rows").innerHTML = ROWS.map(([cat,title])=>{
   const items = MOVIES.filter(m=>m.cats.includes(cat));
   if(!items.length) return "";
   return `<section class="row-section"><div class="row-head"><h2>${title}</h2><p>${bn(items.length)}টি ফ্রি title</p></div>
     <div class="rail">${items.map(cardHTML).join("")}</div></section>`;
 }).join("");
 renderContinue();
 renderLiveTeaser();
}
function renderContinue(){
 const items = continueList.map(c=>byId(c.id)).filter(Boolean).slice(0,10);
 $("#continue-wrap").innerHTML = items.length ? `
  <section class="row-section"><div class="row-head"><h2>যেখানে ছেড়েছিলেন</h2>
  <p>এই ডিভাইসে সম্প্রতি খোলা</p></div><div class="rail">${items.map(cardHTML).join("")}</div></section>` : "";
}
function renderLiveTeaser(){
 $("#live-teaser-rail").innerHTML = LIVE.map(c=>`
  <button class="live-card" data-live="${c.id}">
    <span class="badge yt"><span class="live-dot"></span>LIVE</span>
    <h3>${esc(c.bn)}</h3><p>${esc(c.name)} · ${esc(c.cat)}</p><p>${esc(c.note)}</p>
  </button>`).join("");
}

/* ---------- movies grid / search / filter ---------- */
function renderChips(){
 $("#cat-chips").innerHTML = CATS.map(([k,label])=>{
   const n = k==="all" ? MOVIES.length : MOVIES.filter(m=>m.cats.includes(k)).length;
   return `<button class="chip ${k===activeCat?"on":""}" data-cat="${k}" role="tab" aria-selected="${k===activeCat}">${label} · ${bn(n)}</button>`;
 }).join("");
}
function filtered(){
 const q = query.trim().toLowerCase();
 return MOVIES.filter(m =>
   (activeCat==="all" || m.cats.includes(activeCat)) &&
   (!q || m.title.toLowerCase().includes(q) || m.genre.toLowerCase().includes(q) ||
    String(m.year).includes(q) || m.desc.toLowerCase().includes(q)));
}
function renderGrid(){
 const items = filtered();
 $("#movie-grid").innerHTML = items.map(cardHTML).join("");
 $("#grid-empty").classList.toggle("hidden", items.length>0);
 $("#movie-count").textContent = `${bn(items.length)}টি legal ফ্রি মুভি — কোনো বিজ্ঞাপন নেই, লগইন নেই`;
 renderChips();
}
function renderMyList(){
 const items = watchlist.map(byId).filter(Boolean);
 $("#mylist-grid").innerHTML = items.map(cardHTML).join("");
 $("#mylist-empty").classList.toggle("hidden", items.length>0);
}

/* ---------- live ---------- */
let activeLive = null;
function renderLiveList(){
 $("#live-list").innerHTML = LIVE.map(c=>`
  <button class="live-chan ${c.id===activeLive?"on":""}" data-live="${c.id}">
    <span class="avatar">${esc(c.name[0])}</span>
    <span><b>${esc(c.bn)}</b><small>${esc(c.name)} · ${esc(c.cat)} · ${esc(c.note)}</small></span>
    <span class="live-dot" style="margin-left:auto"></span>
  </button>`).join("");
}
function playLive(id){
 const c = LIVE.find(x=>x.id===id); if(!c) return;
 activeLive = id; renderLiveList();
 $("#live-player").innerHTML =
  `<iframe src="https://www.youtube-nocookie.com/embed/live_stream?channel=${c.channel}&autoplay=1"
    title="${esc(c.name)} live" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen
    referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
 const fb=$("#live-fallback");
 if(fb) fb.innerHTML = `প্লেয়ার না চললে সরাসরি YouTube-এ দেখুন: <a href="https://www.youtube.com/channel/${c.channel}/live" target="_blank" rel="noopener">${esc(c.name)} Live ↗</a>`;
}

/* ---------- detail + player ---------- */
function openDetail(id){
 const m = byId(id); if(!m) return;
 currentDetail = m;
 $("#detail-media").innerHTML = `<img src="${m.poster}" alt="${esc(m.title)} poster" onerror="this.style.display='none'">`;
 $("#detail-title").textContent = m.title;
 $("#detail-meta").innerHTML = `${bn(m.year)} · ${esc(m.genre)} · <span class="${badgeClass(m)}">${esc(m.source)}</span>`;
 $("#detail-desc").textContent = m.desc;
 $("#detail-license").textContent = "License / Source: " + m.license + " — সম্পূর্ণ ফ্রি, বিজ্ঞাপন ছাড়া।";
 syncDetailListBtn();
 $("#detail-modal").classList.remove("hidden");
 document.body.style.overflow = "hidden";
}
function syncDetailListBtn(){
 if(!currentDetail) return;
 const saved = watchlist.includes(currentDetail.id);
 $("#detail-list").textContent = saved ? "✓ আমার লিস্টে আছে" : "＋ আমার লিস্টে রাখুন";
}
function closeDetail(){
 $("#detail-modal").classList.add("hidden");
 document.body.style.overflow = "";
}
function playMovie(id){
 const m = byId(id); if(!m) return;
 closeDetail();
 continueList = [{id, at:Date.now()}, ...continueList.filter(c=>c.id!==id)].slice(0,20);
 store.set("continue", continueList); renderContinue();
 $("#player-title").textContent = `${m.title} (${bn(m.year)})`;
 const src = m.type === "youtube"
   ? `https://www.youtube-nocookie.com/embed/${m.vid}?autoplay=1&rel=0`
   : `https://archive.org/embed/${m.vid}?autoplay=1`;
 $("#player-frame").innerHTML =
  `<iframe src="${src}" title="${esc(m.title)}" allowfullscreen
    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
    referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
 $("#player-note").textContent = m.type === "youtube"
   ? "অফিসিয়াল YouTube চ্যানেল থেকে সরাসরি চলছে · " + m.license
   : "Internet Archive থেকে সরাসরি চলছে · " + m.license;
 $("#player-overlay").classList.remove("hidden");
 document.body.style.overflow = "hidden";
}
function closePlayer(){
 $("#player-overlay").classList.add("hidden");
 $("#player-frame").innerHTML = "";
 document.body.style.overflow = "";
}

/* ---------- watchlist ---------- */
function toggleList(id){
 if(watchlist.includes(id)){
   watchlist = watchlist.filter(x=>x!==id); toast("লিস্ট থেকে সরানো হলো");
 }else{
   watchlist = [id, ...watchlist]; toast("✓ আমার লিস্টে যোগ হলো");
 }
 store.set("watchlist", watchlist);
 renderHome(); renderGrid(); renderMyList(); syncDetailListBtn();
}

/* ---------- navigation ---------- */
function show(view){
 ["home","movies","live","mylist","about"].forEach(v =>
   $("#view-"+v).classList.toggle("hidden", v!==view));
 $$(".mainnav button").forEach(b=>b.classList.toggle("active", b.dataset.nav===view));
 window.scrollTo({top:0, behavior:"smooth"});
 if(view==="movies") renderGrid();
 if(view==="mylist") renderMyList();
 if(view==="live") renderLiveList();
}

/* ---------- events ---------- */
document.addEventListener("click", e=>{
 const nav = e.target.closest("[data-nav]");
 if(nav){ e.preventDefault(); show(nav.dataset.nav); return; }
 const dot = e.target.closest("[data-dot]");
 if(dot){ goHero(+dot.dataset.dot); startHero(); return; }
 const listBtn = e.target.closest("[data-list]");
 if(listBtn){ e.stopPropagation(); toggleList(listBtn.dataset.list); return; }
 const play = e.target.closest("[data-play]");
 if(play){ playMovie(play.dataset.play); return; }
 const live = e.target.closest("[data-live]");
 if(live){ show("live"); playLive(live.dataset.live); return; }
 if(e.target.closest("[data-close]")){ closeDetail(); return; }
 const open = e.target.closest("[data-open]");
 if(open){ openDetail(open.dataset.open); return; }
 const chip = e.target.closest("[data-cat]");
 if(chip){ activeCat = chip.dataset.cat; renderGrid(); return; }
});
document.addEventListener("keydown", e=>{
 if(e.key === "Escape"){ closePlayer(); closeDetail(); }
 if(e.key === "Enter" && e.target.matches && e.target.matches("[data-open]")) openDetail(e.target.dataset.open);
});
$("#detail-play").addEventListener("click", ()=> currentDetail && playMovie(currentDetail.id));
$("#detail-list").addEventListener("click", ()=> currentDetail && toggleList(currentDetail.id));
$("#player-close").addEventListener("click", closePlayer);
let searchTimer;
$("#search").addEventListener("input", e=>{
 clearTimeout(searchTimer);
 searchTimer = setTimeout(()=>{
   query = e.target.value;
   if(query.trim()) show("movies"); else renderGrid();
 }, 220);
});

/* ---------- init ---------- */
renderHero();
renderHome();
renderGrid();
renderMyList();
renderLiveList();
if("serviceWorker" in navigator){
 window.addEventListener("load", ()=> navigator.serviceWorker.register("sw.js").catch(()=>{}));
}
/* tiny test hook for QA */
window.__dekho = {MOVIES, LIVE, show, playMovie, openDetail, toggleList, playLive,
  get watchlist(){return watchlist}, get continueList(){return continueList}};
})();
