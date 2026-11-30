// Fill the TEST copy of SAADI Team (Firebase project saadi-team-dev) with made-up staff, a rota, holiday and sickness.
// Every name, date and number here is invented. It refuses to run against any other project.
//   node tools/dev-seed.js                     add the made-up data (skips if people already exist)
//   node tools/dev-seed.js owner a@b.com "First Last"   add someone as an owner (a developer) so they can sign in
// Uses the Firebase CLI login on this PC (firebase login) and firebase-admin from functions/node_modules.
const path = require("path"), os = require("os"), fs = require("fs");
const PROJECT = "saadi-team-dev";
const admin = require(path.join(__dirname, "..", "functions", "node_modules", "firebase-admin"));
const ft = path.join(process.env.APPDATA || "", "npm", "node_modules", "firebase-tools", "lib", "api.js");
const api = require(ft);
const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".config", "configstore", "firebase-tools.json"), "utf8"));
// the Firestore library only takes "application default" credentials: a temporary file with the CLI login, deleted on exit
const adc = path.join(os.tmpdir(), "saadi-dev-seed-" + process.pid + ".json");
fs.writeFileSync(adc, JSON.stringify({ type: "authorized_user", client_id: api.clientId(), client_secret: api.clientSecret(), refresh_token: cfg.tokens.refresh_token, quota_project_id: PROJECT }), { mode: 0o600 });
process.env.GOOGLE_APPLICATION_CREDENTIALS = adc;
process.on("exit", () => { try { fs.unlinkSync(adc); } catch (e) {} });
admin.initializeApp({ projectId: PROJECT, credential: admin.credential.applicationDefault() });
const db = admin.firestore();
if (admin.app().options.projectId !== PROJECT) throw new Error("Refusing: not the test project");
const TS = admin.firestore.FieldValue.serverTimestamp();
const stamp = { updatedBy: "dev-seed", updatedAt: TS };

const iso = d => d.toISOString().slice(0, 10);
const addDays = (s, n) => { const d = new Date(s + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const monday = s => { const d = new Date(s + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return iso(d); };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pick = a => a[Math.floor(rnd() * a.length)];

async function addOwner(email, name) {
  const [first, ...rest] = String(name || "Test Owner").split(" ");
  const id = "dev-" + email.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  await db.doc("people/" + id).set({ firstName: first, lastName: rest.join(" ") || "Developer", email, emailLower: email.toLowerCase(), jobTitle: "Developer", department: "Office",
    status: "current", role: "owner", source: "team", joinDate: iso(new Date()), welcome: false, createdAt: TS, ...stamp });
  console.log("Owner added:", email, "(" + id + ")");
}

async function seedAll() {
  if (!(await db.collection("people").limit(1).get()).empty) return console.log("People already exist: nothing added. (Delete them in the console first to start again.)");
  const TODAY = iso(new Date());
  const FIRST = ["Amelia", "Olivia", "Isla", "Ava", "Mia", "Ivy", "Freya", "Lily", "Florence", "Poppy", "Evie", "Ella", "Grace", "Sophie", "Harriet", "Matilda", "Ruby", "Esme", "Daisy", "Phoebe",
    "Oliver", "George", "Harry", "Noah", "Jack", "Leo", "Arthur", "Oscar", "Charlie", "Theo"];
  const LAST = ["Ashworth", "Bramley", "Calloway", "Denholm", "Ellery", "Fairclough", "Garside", "Hollins", "Ingram", "Jessop", "Kershaw", "Lumley", "Marchant", "Nettleton", "Ormerod",
    "Pennington", "Quayle", "Radcliffe", "Sowerby", "Thornley", "Upton", "Varley", "Whitlock", "Yardley", "Ainsworth", "Blakeley", "Crossland", "Dunmore", "Eastwood", "Fenwick"];
  const jobs = [["Head Coach", 7, 52], ["Senior Coach", 6, 52], ["Duty Manager", null, 52], ["Duty Manager", null, 52], ["Reception", null, 52], ["Reception", null, 40], ["Reception", null, 40]];
  const allowances = { "dev-allyear": { name: "All year: 5.6 weeks", amount: 112, units: "hours", carryover: false, byService: false },
                       "dev-termtime": { name: "Term time: 12.07% of hours", amount: 28, units: "hours", carryover: false, byService: false } };
  for (const [id, a] of Object.entries(allowances)) await db.doc("allowances/" + id).set({ ...a, source: "dev-seed", ...stamp });

  const people = [];
  for (let i = 0; i < 30; i++) {
    const [job, band, weeks] = jobs[i] || (i < 20 ? ["Coach", 2 + (i % 4), 40] : i < 26 ? ["Assistant Coach", 1 + (i % 2), 40] : ["Young Leader", 0, 40]);
    const first = FIRST[i], last = LAST[i], id = "dev" + String(i + 1).padStart(2, "0");
    const join = addDays("2019-09-01", Math.floor(rnd() * 2300));
    const p = { firstName: first, lastName: last, knownAs: i % 9 === 3 ? first.slice(0, 3) : null, email: `${first}.${last}@example.com`.toLowerCase(), emailLower: `${first}.${last}@example.com`.toLowerCase(),
      jobTitle: job, department: /Reception|Duty/.test(job) ? "Front of house" : "Coaching", joinDate: join, status: i === 28 ? "leaving" : "current", leavingDate: i === 28 ? addDays(TODAY, 30) : null,
      role: i === 0 ? "manager" : "staff", source: "team", band: band, contractWeeks: weeks, salaried: i < 3, allowanceId: weeks === 52 ? "dev-allyear" : "dev-termtime", welcome: false, createdAt: TS, ...stamp };
    people.push({ id, ...p });
    await db.doc("people/" + id).set(p);
    await db.doc(`people/${id}/private/personal`).set({ personId: id, dob: addDays("1975-01-01", Math.floor(rnd() * 11000) + (i > 25 ? 7000 : 0)),
      personalMobile: "07700 900" + String(100 + i).slice(-3), personalEmail: null, address: `${10 + i} Example Road, Testville TE5 ${i}AB`,
      emergencyName: "Test Contact", emergencyPhone: "07700 900999", ...stamp });
  }
  // Dave as owner so the test copy can be opened straight away
  await addOwner("bookingoffice@saadigymnastics.co.uk", "Dave Test");

  // a term of rota: weekday groups 4pm/5pm/6pm, front desk, Saturday and Sunday mornings
  const term = { id: "autumn-term-2026", name: "Autumn Term 2026", startDate: "2026-09-07", endDate: "2026-12-19" };
  const weeks = []; for (let m = monday(term.startDate), n = 1; m <= term.endDate; m = addDays(m, 7), n++) weeks.push({ monday: m, label: "Week " + n, note: m === "2026-10-26" ? "Half Term" : "" });
  await db.doc("rotaTerms/" + term.id).set({ name: term.name, kind: "term", weeks, start: weeks[0].monday, end: weeks[weeks.length - 1].monday, startDate: term.startDate, endDate: term.endDate, ...stamp });
  const GROUPS = [["Pink Group", "#e94d8b"], ["Yellow Group", "#f2c200"], ["Orange Group", "#f39200"], ["Blue Group", "#2f6fde"], ["Green Group", "#3aa655"], ["Red Group", "#c6152e"], ["Purple Group", "#7c4bc4"]];
  const coaches = people.filter(p => /Coach/.test(p.jobTitle) && !/Head|Senior/.test(p.jobTitle)), yls = people.filter(p => p.jobTitle === "Young Leader"), desk = people.filter(p => /Reception|Duty/.test(p.jobTitle));
  const slots = []; let order = 0;
  const add = (day, session, cls, role, colour, start, end, who) => slots.push({ id: `${term.id}-${day}-${String(++order).padStart(3, "0")}`, term: term.id, day, order, session, cls, role, colour, start, end, usual: who.filter(Boolean).map(p => p.id), usualText: null });
  for (let day = 0; day < 5; day++) {
    add(day, "Desk/Reception", "Afternoon", "Desk", "#9e9e9e", "15:30", "19:30", [desk[(day + 2) % desk.length]]);
    ["16:00", "17:00", "18:00"].forEach((t, k) => {
      const [g, c] = GROUPS[(day * 3 + k) % GROUPS.length], end = t.slice(0, 2) * 1 + 1 + ":00";
      add(day, t.slice(0, 2) * 1 - 12 + "pm", g, "Lead Coach", c, t, end, [coaches[(day * 3 + k) % coaches.length]]);
      add(day, t.slice(0, 2) * 1 - 12 + "pm", g, "Assistant", c, t, end, [coaches[(day * 3 + k + 7) % coaches.length]]);
      if (k < 2) add(day, t.slice(0, 2) * 1 - 12 + "pm", g, "Young Leader", c, t, end, [yls[(day + k) % yls.length]]);
    });
  }
  for (const [day, times] of [[5, ["09:00", "10:00", "11:00", "13:00"]], [6, ["09:00", "10:00", "11:00"]]]) {
    add(day, "Desk/Reception", "Morning", "Desk", "#9e9e9e", "08:30", "13:00", [desk[day % desk.length]]);
    times.forEach((t, k) => { const [g, c] = GROUPS[(k + day) % GROUPS.length], end = (t.slice(0, 2) * 1 + 1) + ":00";
      add(day, t, g, "Lead Coach", c, t, end.padStart(5, "0"), [coaches[(k + day * 2) % coaches.length]]);
      add(day, t, g, "Assistant", c, t, end.padStart(5, "0"), [coaches[(k + day * 2 + 5) % coaches.length], yls[k % yls.length]]); });
  }
  // a couple of empty slots so there's cover to find
  slots[4].usual = []; slots[17].usual = [];
  const b1 = db.batch(); slots.forEach(({ id, ...s }) => b1.set(db.doc("rotaSlots/" + id), { ...s, source: "dev-seed", ...stamp })); await b1.commit();
  // usual working days and times from the rota
  for (const p of people) {
    const wd = {}; slots.filter(s => s.usual.includes(p.id)).forEach(s => { const w = wd[s.day] || (wd[s.day] = { start: s.start, end: s.end }); if (s.start < w.start) w.start = s.start; if (s.end > w.end) w.end = s.end; });
    if (p.id === "dev01" || p.id === "dev02") for (let d = 0; d < 5; d++) wd[d] = { start: "09:00", end: "17:00" };
    await db.doc("people/" + p.id).update({ workDays: wd });
  }
  // holiday and leave: approved, waiting, past; and sickness
  const L = [["dev05", "holiday", addDays(TODAY, 4), addDays(TODAY, 4), "pending", "Family wedding"], ["dev09", "holiday", addDays(TODAY, 18), addDays(TODAY, 21), "pending", "Going away, can swap Saturday"],
    ["dev14", "holiday", addDays(TODAY, 10), addDays(TODAY, 12), "approved", null], ["dev03", "holiday", addDays(TODAY, -1), addDays(TODAY, 2), "approved", null],
    ["dev21", "other", addDays(TODAY, 7), addDays(TODAY, 7), "pending", "Exam"], ["dev11", "holiday", addDays(TODAY, -40), addDays(TODAY, -38), "approved", null],
    ["dev17", "holiday", addDays(TODAY, -20), addDays(TODAY, -20), "declined", "Short notice"], ["dev06", "holiday", addDays(TODAY, 30), addDays(TODAY, 34), "approved", "Pre-booked"]];
  for (const [pid, type, start, end, status, notes] of L) await db.collection("leave").add({ personId: pid, type, start, end, status, notes, deducted: type === "holiday" ? 3 * (1 + (new Date(end) - new Date(start)) / 864e5) : null, source: "dev-seed", createdAt: TS, ...stamp });
  await db.collection("sickness").add({ personId: "dev12", start: addDays(TODAY, -1), end: null, status: "open", source: "dev-seed", notes: null, createdAt: TS, ...stamp });
  await db.collection("sickness").add({ personId: "dev19", start: addDays(TODAY, -15), end: addDays(TODAY, -13), status: "closed", source: "dev-seed", notes: null, createdAt: TS, ...stamp });
  await db.doc("hrConfig/payroll").set({ startDay: 1, yearStart: 1, ...stamp });
  await db.doc("hrConfig/breathe").set({ stopOn: "2026-01-01", note: "The test copy never uses Breathe", ...stamp });
  console.log(`Seeded: ${people.length} people + owner, ${slots.length} rota slots, ${L.length} leave, 2 sickness.`);
}

(async () => {
  if (process.argv[2] === "owner") { if (!process.argv[3]) throw new Error("Give an email"); await addOwner(process.argv[3], process.argv[4]); }
  else await seedAll();
  process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
