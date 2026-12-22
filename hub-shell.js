// SAADI Business Hub: the shared layout on every page.
// A slim top bar (logo, page name on phones, Lock), a menu grouped by job with live counts, and a clean page heading.
// Each page keeps its own header in the HTML; this moves that page's controls (week picker, "Updating as", Lock...)
// into the new layout and hides the rest, so every existing button keeps working exactly as before.
// Works on its own (Class Capacity doesn't load hub-core.js).
(function(){
"use strict";
const PAGES = [
  {group: "", items: [
    {href: "index.html", name: "Today", desc: "What needs doing and how the club is doing, at a glance.", icon: "home"}]},
  {group: "Front desk", items: [
    {href: "enquiry-desk.html", name: "Enquiry Desk", desc: "Answer enquiries, send trial invites and follow up until families join.", icon: "chat", badge: "enq"},
    {href: "email-assistant.html", name: "Email Assistant", desc: "Replies Claude has drafted for reception@: check, edit and send.", icon: "mail", badge: "mail"},
    {href: "faq.html", name: "FAQ Answers", desc: "Common parent questions: type their email and send the answer from reception@.", icon: "help"},
    {href: "failed-payments.html", name: "Failed Payments", desc: "Payments that didn't go through, and a friendly offer to help.", icon: "card", badge: "pay"},
    {href: "term-renewals.html", name: "Term Renewals", desc: "Who has booked next term, and reminders for families who haven't.", icon: "repeat"}]},
  {group: "Business", items: [
    {href: "class-capacity.html", name: "Class Capacity", desc: "How full every class is: empty places and waiting lists, week by week.", icon: "chart"},
    {href: "business-plan.html", name: "Business Plan", desc: "Every objective with its owner, due date and progress.", icon: "target"},
    {href: "calendar.html", name: "Club Calendar", desc: "Term dates, assessments and competitions, with clashes flagged.", icon: "calendar"},
    {href: "agents.html", name: "Agents", desc: "The SAADI agents (Email Assistant, Hub Requests): what they're doing and what needs a person.", icon: "target"}]},
  {group: "Team", items: [
    {href: "guide.html", name: "How it works", desc: "Step by step: what each Team page is for, what to do each week, when something happens, at month end, and the steps for staff.", icon: "help"},
    {href: "people.html", name: "People", desc: "Find someone or add a new person. Each person's record: personal details, job and pay, working days and classes, holiday and absence, documents.", icon: "people"},
    {href: "timeoff.html", name: "Time off", desc: "Approve holiday, see who's off, who's off sick, and record time off when someone rings in.", icon: "sun"},
    {href: "rota.html", name: "Rota", desc: "Calendar of everyone's shifts. Red = needs cover: offer it to the same band, one band down or one person.", icon: "calendar"},
    {href: "shifts.html", name: "Shift offers", desc: "Staff who've offered to cover a shift: give it to one person and the rota updates.", icon: "repeat"},
    {href: "documents.html", name: "Documents", desc: "Contracts to sign and company documents everyone must read: who's signed, who's read, and reminders.", icon: "doc"},
    {href: "messages.html", name: "Messages", desc: "Send the SAADI Team app link or a message to everyone or chosen staff: an alert in the app, a phone notification and an email.", icon: "send"},
    {href: "payroll.html", name: "Payroll", desc: "Month-end hours, holiday and sickness (SSP) for everyone, ready for QuickBooks payroll.", icon: "chart"},
    {href: "staffing.html#wages", name: "Wages", desc: "The pay scale, everyone's hourly rate and the wages crib sheet. Needs the Wages password. The old cover page is here too.", icon: "lock"}]}
];
const ICONS = {
  home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.8 7L4 20l1-4.5A8 8 0 1 1 21 12z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>',
  repeat: '<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2a5 5 0 0 1 5.5 4.8"/>',
  doc: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.7-2.5 2-2.5 4"/><circle cx="12" cy="17" r=".6"/>',
  send: '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4"/><circle cx="12" cy="17" r=".6"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18h2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".6"/>'
};
const icon = (k, cls) => `<svg class="${cls || "ic"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>`;
const here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
const all = PAGES.flatMap(g => g.items);
const page = all.find(p => p.href.split("#")[0] === here) || (here === "staffing.html" ? {href: here, name: "Staffing", desc: "The old cover page and the pay scale (Wages)."} : all[0]);
const TEAM = PAGES.find(g => g.group === "Team").items.includes(page) || here === "staffing.html";
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));

function build(){
  const old = document.querySelector("header.top");
  if (!old || document.getElementById("hubTop")) return;
  document.body.classList.add("shell");

  // top bar
  const top = document.createElement("header");
  top.id = "hubTop";
  top.innerHTML = `<button type="button" class="menu-btn" id="hubMenuBtn" aria-label="Menu" aria-expanded="false">${icon("menu")}</button>
    <a class="hub-brand" href="index.html"><span class="tile"><img src="saadi-logo-white.png" alt="SAADI Gymnastics" width="24" height="23"></span><span><b>SAADI</b> <span class="prod">${TEAM ? "Team" : "Business Hub"}</span></span></a>
    <span class="top-page">${esc(page.name)}</span><span class="top-right" id="hubTopRight"></span>`;
  document.body.prepend(top);

  // menu
  const nav = document.createElement("nav");
  nav.id = "hubSide"; nav.setAttribute("aria-label", "Hub pages");
  nav.innerHTML = PAGES.map(g => `${g.group ? `<div class="side-group">${esc(g.group)}</div>` : ""}` +
    g.items.map(p => `<a href="${p.href}"${p === page ? ' aria-current="page"' : ""}>${icon(p.icon)}<span>${esc(p.name)}</span>${p.badge ? `<em class="badge" data-badge="${p.badge}" hidden></em>` : ""}</a>`).join("")).join("") +
    `<div class="side-foot">SAADI Gymnastics · Redbourn</div>`;
  document.body.prepend(nav);
  const scrim = document.createElement("div"); scrim.id = "hubScrim"; document.body.prepend(scrim);
  const setOpen = o => { document.body.classList.toggle("nav-open", o); top.querySelector("#hubMenuBtn").setAttribute("aria-expanded", String(o)); };
  top.querySelector("#hubMenuBtn").onclick = () => setOpen(!document.body.classList.contains("nav-open"));
  scrim.onclick = () => setOpen(false);

  // page heading: name, one line about the page, and the page's own controls
  const head = document.createElement("div");
  head.className = "page-head";
  head.innerHTML = `<div class="ph-text"><h1>${esc(page.name === "Today" ? "Today" : page.name)}${page.desc ? ` <button type="button" class="info" data-pop="${esc(page.desc)}" aria-label="About this page">${icon("info", "ic sm")}</button>` : ""}</h1></div><div class="ph-actions" id="hubActions"></div>`;
  const actions = head.querySelector("#hubActions"), right = top.querySelector("#hubTopRight");

  // Lock goes in the top bar; the page's other controls go in the heading
  // pages with their own sign-in (Rota, People) keep "Sign out"; Hub-password pages say "Lock"
  old.querySelectorAll("[data-lock], #signOut").forEach(b => { const own = b.id === "signOut"; b.classList.add("lock-btn"); b.innerHTML = icon("lock", "ic sm") + `<span>${own ? "Sign out" : "Lock"}</span>`; right.appendChild(b); });
  const controls = old.querySelector("#appControls");
  if (controls) actions.appendChild(controls);
  old.querySelectorAll(".head-right > *").forEach(el => { if (!el.classList.contains("hubnav")) actions.appendChild(el); });

  // the old header stays in the page (pages still refer to parts of it) but out of sight
  const hold = document.createElement("div"); hold.hidden = true; hold.id = "oldHeader";
  old.parentNode.insertBefore(head, old);
  hold.appendChild(old); document.body.appendChild(hold);
  polish();
}

/* ---------- polish: help text behind (i), KPI tiles with icons that take you somewhere ---------- */
function polish(){
  // <p data-help> paragraphs become an (i) next to the panel's heading (or a small "How this works" link if it has none)
  document.querySelectorAll("[data-help]").forEach(p => {
    const panel = p.closest(".panel, section") || p.parentNode, h = panel && panel.querySelector("h2, h3");
    const b = document.createElement("button");
    b.type = "button"; b.className = "info"; b.setAttribute("aria-label", "How this works"); b.dataset.popHtml = "1";
    b._html = p.innerHTML; b.innerHTML = icon("info", "ic sm");
    if (h && h.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING) { h.appendChild(document.createTextNode(" ")); h.appendChild(b); }
    else { b.classList.add("info-link"); b.innerHTML += `<span>${esc(p.dataset.help || "How this works")}</span>`; p.parentNode.insertBefore(b, p); }
    p.hidden = true;
  });
  // KPI tiles: an icon from what they count; data-go="#id" makes the tile take you there (a checkbox gets ticked)
  const pick = t => /sick/.test(t) ? "heart" : /waiting|nobody|offered/.test(t) ? "clock" : /holiday|leave|off\b/.test(t) ? "sun" : /check|never/.test(t) ? "alert"
    : /covered|signed in/.test(t) ? "check" : /notification/.test(t) ? "bell" : /hours/.test(t) ? "clock" : /people|staff/.test(t) ? "people" : "chart";
  document.querySelectorAll(".kpi").forEach(k => {
    if (k.querySelector(".kic")) return;
    const s = k.querySelector(".s"); if (!s) return;
    k.insertAdjacentHTML("afterbegin", `<span class="kic">${icon(pick(s.textContent.toLowerCase()), "ic sm")}</span>`);
    if (k.dataset.go) { k.tabIndex = 0; k.setAttribute("role", "button"); }
  });
}
let pop = null;
function closePop(){ if (pop) { pop.remove(); pop = null; } }
document.addEventListener("click", e => {
  const b = e.target.closest("button.info");
  if (b) { e.preventDefault(); const was = pop && pop._for === b; closePop(); if (was) return;
    pop = document.createElement("div"); pop.className = "help-pop"; pop._for = b;
    if (b.dataset.popHtml) pop.innerHTML = b._html; else pop.textContent = b.dataset.pop;
    document.body.appendChild(pop);
    const r = b.getBoundingClientRect(), w = Math.min(360, innerWidth - 24);
    pop.style.width = w + "px"; pop.style.left = Math.max(12, Math.min(r.left - 12, innerWidth - w - 12)) + "px"; pop.style.top = (r.bottom + 8 + scrollY) + "px";
    return; }
  if (pop && !e.target.closest(".help-pop")) closePop();
  const k = e.target.closest(".kpi[data-go]");
  if (k) goTo(k.dataset.go);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closePop();
  const k = e.target.closest && e.target.closest(".kpi[data-go]");
  if (k && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); goTo(k.dataset.go); }
});
function goTo(sel){
  const t = document.querySelector(sel); if (!t) return;
  if (t.type === "checkbox") { if (!t.checked) { t.checked = true; t.dispatchEvent(new Event("change", {bubbles: true})); t.dispatchEvent(new Event("input", {bubbles: true})); } }
  (t.closest(".panel") || t).scrollIntoView({behavior: "smooth", block: "start"});
}

/* ---------- live counts on the menu ---------- */
const todayIso = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
function setBadge(k, n, title){
  document.querySelectorAll(`[data-badge="${k}"]`).forEach(b => { b.hidden = !n; b.textContent = n > 99 ? "99+" : n; b.title = title || ""; });
  document.dispatchEvent(new CustomEvent("hub-count", {detail: {k, n}}));
}
const loadScript = src => new Promise(res => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = res; document.head.appendChild(s); });
let started = false;
async function badges(){
  if (started || !window.firebase || !window.SAADI_FIREBASE_CONFIG) return;
  let id = null; try { id = localStorage.getItem("saadiCapacityKey"); } catch (e) {}
  const signedIn = window.Hub && Hub.dataKey && Hub.keyDoc && Hub.keyDoc.kind !== "plan" ? Hub.dataKey : null;
  if (!id && !signedIn) return;
  started = true;
  if (!firebase.apps.length) firebase.initializeApp(window.SAADI_FIREBASE_CONFIG);
  window.hubFirestore=window.hubFirestore||function(){const f=firebase.firestore();if(!window.__hubCache){window.__hubCache=1;try{f.enablePersistence({synchronizeTabs:true}).catch(()=>{})}catch(e){}}return f};
  window.hubOnce=window.hubOnce||(q=>new Promise((ok,no)=>{let u=()=>{};u=q.onSnapshot({includeMetadataChanges:true},s=>{if(!s.metadata.fromCache){u();ok(s)}},no)}));
  const fs = hubFirestore();
  let dk = signedIn;
  if (!dk) try { const k = await fs.doc("keys/" + id).get(); dk = k.exists && k.data().dataKey; } catch (e) {}
  if (!dk) { started = false; return; }
  const D = p => fs.doc(`data/${dk}/${p}`), C = p => fs.collection(`data/${dk}/${p}`);
  // Email Assistant: replies waiting (its own section of the database)
  D("config/emailAssist").get().then(d => {
    const key = d.exists && d.data().key; if (!key) return;
    fs.collection(`data/${key}/emailAssist`).where("status", "in", ["new", "waiting"]).onSnapshot(s => {
      const a = s.docs.map(x => x.data()), person = a.filter(x => x.status === "waiting" && x.needsPerson).length, ready = a.filter(x => x.status === "waiting" && !x.needsPerson).length;
      setBadge("mail", person + ready, `${person} need a person, ${ready} ready to send`);
      document.dispatchEvent(new CustomEvent("hub-count", {detail: {k: "mailPerson", n: person}}));
      document.dispatchEvent(new CustomEvent("hub-count", {detail: {k: "mailReady", n: ready}}));
    }, () => {});
  }).catch(() => {});
  // Failed Payments: same sums as the page
  if (!window.PayCore) await loadScript("payments-core.js?v=1");
  if (window.PayCore) {
    let PAY = null, LOG = {};
    const show = () => { if (!PAY) return; const t = PayCore.summary(PAY, LOG); setBadge("pay", t.one + t.reg, `${t.one} class payments not completed, ${t.reg} regular payments failing`); };
    D("payments/latest").onSnapshot(d => { try { PAY = d.exists ? JSON.parse(d.data().json) : null; } catch (e) { PAY = null; } show(); }, () => {});
    C("paymentEmails").onSnapshot(s => { LOG = {}; s.docs.forEach(x => LOG[x.id] = x.data()); show(); }, () => {});
  }
  // Enquiry Desk: follow-ups due today
  if (!window.EQ) await loadScript("enquiry-core.js?v=20");
  if (window.EQ) Promise.all([D("config/enquiryDesk").get().catch(() => null), hubOnce(C("enquiries"))]).then(([d, q]) => {
    const S = EQ.settings(d && d.exists ? d.data() : {}), recs = q.docs.map(x => ({id: x.id, ...x.data()}));
    const due = EQ.actions(recs, S, todayIso()).filter(a => a.dueNow).length;
    setBadge("enq", due, `${due} follow-up${due === 1 ? "" : "s"} due`);
  }).catch(() => {});
}

function start(){
  build();
  badges();
  // pages ask for the password first: start the counts once it's been entered
  const t = setInterval(() => { if (started) return clearInterval(t); badges(); }, 3000);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
window.HubShell = {setBadge};
})();
