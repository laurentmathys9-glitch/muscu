import { EX, SESS, SESS5, SESS6, SESS7, SESS8, ALT, OLDN, OLDMAP, blockOf, MUS, GROUPS, COMP, PRIO } from "./data.js";
import { planFor, GRP } from "./adapt.js";
import * as M from "./music.js";
import * as K from "./catalog.js";
import * as P from "./player.js";
import { player, frame, tempoOf, poseDef, solve, lerp, ease, easeR } from "./anim.js";

/* ================= utilitaires ================= */
const $ = q => document.querySelector(q);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = (v, d = 0) => { const n = Number(v); return isFinite(n) ? n : d };
const arrN = a => Array.isArray(a) ? a.map(x => num(x)) : [];
const fmtN = x => String(Math.round(num(x) * 10) / 10).replace(".", ",");
const fmtK = x => num(x) >= 10000 ? fmtN(num(x) / 1000) + " t" : Math.round(num(x)).toLocaleString("fr-FR") + " kg";
const fmtD = t => new Date(num(t)).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
const fmtRest = s => s < 60 ? s + " s" : (s % 60 ? Math.floor(s / 60) + " min " + (s % 60) : s / 60 + " min");
const mmss = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
const dkey = t => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") };
const DAY = 864e5;
function monday(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime() }
const unitL = ex => ex.unit === "s" ? "s" : "reps";
const sv = k => `--s:var(--${k});--on:#0e1013`;
const kv = k => `--k:var(--${k});--ko:#0e1013`;
const sNm = k => SESS[k] ? SESS[k].name : OLDN[k] || "Séance";
const MARK = `<defs><linearGradient id="mkg" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="95"><stop offset="0" stop-color="#FFA23C"/><stop offset=".48" stop-color="#FF4A24"/><stop offset="1" stop-color="#E3173E"/></linearGradient></defs><path d="M11 17Q11 11 17 11L83 11Q89 11 89 17L89 24Q89 29 84 30L73 31.5Q71 60 65 83Q62 93 50 96Q38 93 35 83Q29 60 27 31.5L16 30Q11 29 11 24Z" fill="url(#mkg)"/><path d="M54.60 42.30L62.70 42.30L61.26 49.70L54.60 49.70ZM45.40 42.30L37.30 42.30L38.74 49.70L45.40 49.70ZM54.60 57.80L60.84 57.80L59.40 65.20L54.60 65.20ZM45.40 57.80L39.16 57.80L40.60 65.20L45.40 65.20ZM54.60 73.30L58.98 73.30L57.54 80.70L54.60 80.70ZM45.40 73.30L41.02 73.30L42.46 80.70L45.40 80.70Z" fill="#111114" stroke="#111114" stroke-width="4.6" stroke-linejoin="round"/>`;
const CI = `<svg viewBox="0 0 24 24" width="16" height="16" style="fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round"><path d="M3 19h18V7z"/></svg>`;
const HAB = [["p", "Protéines", "~130 g dans la journée"], ["s", "8 000 pas", "en plus de la salle"], ["e", "2 L d’eau", "Yanga comprise"], ["z", "8 h de sommeil", "la récup fait le muscle"]];
const CD0 = { min: 20, pente: 10, vit: 5 }, CE0 = { min: 15, niv: 6 };
const CARDIO_WEEK = 120;
const SIDS = Object.keys(SESS), PW = SIDS.length, PROG_V = 9;

/* ================= état ================= */
const LS = "trace-v3", OLD = "muscu-app-v2";
function cleanCd(c) { c = c && typeof c === "object" ? c : {}; return { min: Math.min(90, Math.max(5, num(c.min, CD0.min))), pente: Math.min(15, Math.max(0, num(c.pente, CD0.pente))), vit: Math.min(8, Math.max(2, num(c.vit, CD0.vit))) } }
function cleanCe(c) { c = c && typeof c === "object" ? c : {}; return { min: Math.min(60, Math.max(5, num(c.min, CE0.min))), niv: Math.min(25, Math.max(1, Math.round(num(c.niv, CE0.niv)))) } }
function cleanC(c) { c = c && typeof c === "object" ? c : {}; return { ...cleanCd(c), mode: c.mode === "esc" ? "esc" : "tapis", niv: Math.min(25, Math.max(1, Math.round(num(c.niv, CE0.niv)))) } }
function clean(d) {
  const o = { v: 3, onb: false, prof: { name: "Mathys", kg: 73, cm: 175, age: 18 }, ex: {}, hist: [], extra: [], bw: [], waist: [], days: {}, prog: { sets: {} }, cd: { ...CD0 }, log: [], cur: null, swap: {}, set: { theme: "dark", sound: true, wake: true }, cycle0: 0, lastBackup: 0, plateauAt: 0, cdMsg: "", club: {}, pull: 0, vol: {}, volc: {}, temps: 75, forme: null, arm: [], music: { st: "beast", auto: true, lib: [] }, pics: [], badges: {}, lvl: 0, progV: PROG_V, t: 0 };
  o.set.mapp = "brave"; o.set.launch = "home"; o.set.rem = { days: [0, 1, 3, 4], time: "18:00", photo: true }; o.set.ytIn = false; o.set.vol = "mid"; o.set.cues = { rest: true, tick: true, go: true, done: true };
  if (!d || typeof d !== "object") return o;
  o.onb = !!d.onb;
  if (d.prof && typeof d.prof === "object") o.prof = { name: String(d.prof.name || "Mathys").slice(0, 30), kg: num(d.prof.kg, 73), cm: num(d.prof.cm, 175), age: num(d.prof.age, 18) };
  if (d.ex && typeof d.ex === "object") for (const k in d.ex) { const s = d.ex[k]; if (EX[k] && s && typeof s === "object") o.ex[k] = { w: num(s.w, EX[k].start), tgt: arrN(s.tgt), last: arrN(s.last), lw: num(s.lw, num(s.w)), first: num(s.first, num(s.w)), fails: num(s.fails), stall: num(s.stall), msg: String(s.msg || "").slice(0, 300) } }
  if (Array.isArray(d.hist)) o.hist = d.hist.filter(e => e && (SESS[e.sid] || OLDN[e.sid])).map(e => ({ d: num(e.d), sid: e.sid, dur: num(e.dur), deload: !!e.deload, ex: (Array.isArray(e.ex) ? e.ex : []).filter(x => x && EX[x.id] && Array.isArray(x.s)).map(x => ({ id: x.id, s: x.s.map(p => [num(p && p[0]), num(p && p[1])]), f: ["easy", "ok", "hard"].includes(x.f) ? x.f : "ok", ...(x.r ? { r: 1 } : {}) })), cardio: e.cardio && typeof e.cardio === "object" ? { ...cleanC(e.cardio), done: !!e.cardio.done } : null }));
  if (Array.isArray(d.extra)) o.extra = d.extra.filter(x => x && num(x.d)).map(x => ({ d: num(x.d), ...cleanCd(x) }));
  if (Array.isArray(d.bw)) o.bw = d.bw.filter(b => b && num(b.kg) > 0).map(b => ({ d: num(b.d), kg: num(b.kg) }));
  if (Array.isArray(d.waist)) o.waist = d.waist.filter(b => b && num(b.cm) > 0).map(b => ({ d: num(b.d), cm: num(b.cm) }));
  if (Array.isArray(d.arm)) o.arm = d.arm.filter(b => b && num(b.cm) > 0).map(b => ({ d: num(b.d), cm: num(b.cm) }));
  if (d.days && typeof d.days === "object") for (const k in d.days) if (/^\d{4}-\d\d-\d\d$/.test(k)) { const v = d.days[k] || {}; o.days[k] = { p: !!v.p, s: !!v.s, e: !!v.e, z: !!v.z } }
  if (d.prog && d.prog.sets && typeof d.prog.sets === "object") for (const k in d.prog.sets) { const n = num(d.prog.sets[k]); if (EX[k] && n >= 2 && n <= 5) o.prog.sets[k] = n }
  if (d.cd) o.cd = cleanCd(d.cd);
  o.step = {}; if (d.step && typeof d.step === "object") for (const k in d.step) { const v = num(d.step[k]); if (EX[k] && [1, 1.25, 2, 2.5, 4.5, 5, 10].includes(v)) o.step[k] = v }
  if (Array.isArray(d.log)) o.log = d.log.slice(-40).map(l => ({ d: num(l && l.d), txt: String(l && l.txt || "").slice(0, 300) }));
  if (d.swap && typeof d.swap === "object") for (const s of [...Object.keys(SESS), ...Object.keys(OLDN)]) { const v = d.swap[s]; if (v && typeof v === "object") { const r = {}; for (const i in v) { const id = v[i]; const L = SESS[s] ? SESS[s].ex : (SESS6[s] || SESS5[s] || []); if (EX[id] && EX[id].type !== "cardio" && +i >= 0 && +i < L.length && EX[L[+i]] && EX[L[+i]].type !== "cardio") r[+i] = id } o.swap[s] = r } }
  const st = d.set && typeof d.set === "object" ? d.set : {}; const cu = st.cues && typeof st.cues === "object" ? st.cues : {};
  o.set = { theme: ["dark", "light", "auto"].includes(st.theme) ? st.theme : "dark", sound: st.sound !== false, wake: st.wake !== false, mapp: ["brave", "youtube", "spotify", "apple", "deezer"].includes(st.mapp) ? st.mapp : "brave", launch: st.launch === "today" ? "today" : "home", rem: (r => ({ days: Array.isArray(r.days) ? [...new Set(r.days.map(Number).filter(x => x >= 0 && x <= 6))].sort() : [0, 1, 3, 4], time: /^\d\d:\d\d$/.test(r.time) ? r.time : "18:00", photo: r.photo !== false }))(st.rem && typeof st.rem === "object" ? st.rem : {}), ytIn: st.ytIn === true, vol: ["low", "mid", "high"].includes(st.vol) ? st.vol : "mid", cues: { rest: cu.rest !== false, tick: cu.tick !== false, go: cu.go !== false, done: cu.done !== false } };
  const mu = d.music && typeof d.music === "object" ? d.music : {};
  o.music = { st: M.STATIONS.some(x => x.id === mu.st) || M.liveById(mu.st) ? mu.st : "beast", auto: false, lib: [], br: mu.br !== false, pl: [] };
  if (Array.isArray(mu.pl)) o.music.pl = mu.pl.filter(x => x && /^https:\/\/[^\s"'<>]{4,600}$/.test(String(x.u))).slice(0, 30).map(x => ({ id: String(x.id || Math.random().toString(36).slice(2)).slice(0, 20), n: String(x.n || "Playlist").slice(0, 40), u: String(x.u) }));
  o.music.mp = Array.isArray(mu.mp) ? mu.mp.filter(p => p && Array.isArray(p.tr)).slice(0, 30).map(p => ({ id: String(p.id || Math.random().toString(36).slice(2)).replace(/[^\w-]/g, "").slice(0, 20) || Math.random().toString(36).slice(2, 10), n: String(p.n || "Ma playlist").slice(0, 40), at: num(p.at) || Date.now(), tr: p.tr.filter(t => t && /^[\w-]{11}$/.test(String(t.v))).slice(0, 50).map(t => ({ v: String(t.v), t: String(t.t || "Son").slice(0, 100), a: String(t.a || "").slice(0, 80), s: K.STY[t.s] ? t.s : "perso", d: Math.min(3600, num(t.d) || 210) })) })) : [];
  o.music.last = mu.last && /^(mix|pl)$/.test(mu.last.k) && /^[\w-]{1,24}$/.test(String(mu.last.id)) ? { k: mu.last.k, id: String(mu.last.id) } : null;
  o.music.shuf = mu.shuf === true; o.music.fav = /^(live|long|mix|pl):[\w-]{1,30}$/.test(String(mu.fav || "")) ? String(mu.fav) : ""; o.music.chk = num(mu.chk) || 0; o.music.src = mu.src === "live" ? "live" : "yt";
  o.music.bad = Array.isArray(mu.bad) ? mu.bad.filter(v => /^[\w-]{11}$/.test(String(v))).slice(0, 200) : [];
  if (Array.isArray(mu.lib)) o.music.lib = mu.lib.filter(x => x && ["au", "file"].includes(x.k) && /^[\w-]{1,64}$/.test(String(x.v))).slice(0, 500).map(x => ({ id: String(x.id || Math.random().toString(36).slice(2)).slice(0, 20), k: x.k, v: String(x.v), t: String(x.t || "Son").slice(0, 120), a: String(x.a || "").slice(0, 80), art: /^https:\/\/[^\s"'<>]+$/.test(String(x.art || "")) ? String(x.art) : "", dur: num(x.dur) }));
  if (Array.isArray(d.pics)) o.pics = d.pics.filter(p => p && /^[\w]{4,24}$/.test(String(p.id)) && ["face", "profil", "dos"].includes(p.k) && num(p.d)).slice(-300).map(p => ({ id: String(p.id), d: num(p.d), k: p.k })).sort((a, b) => a.d - b.d);
  if (d.badges && typeof d.badges === "object") for (const k in d.badges) if (/^[a-z0-9]{1,8}$/.test(k) && num(d.badges[k])) o.badges[k] = num(d.badges[k]);
  o.lvl = num(d.lvl); o.progV = num(d.progV); o.phase = typeof d.phase === "string" ? d.phase.slice(0, 8) : ""; o.goal = num(d.goal); o.cycle0 = num(d.cycle0); o.lastBackup = num(d.lastBackup); o.plateauAt = num(d.plateauAt); o.cdMsg = String(d.cdMsg || "").slice(0, 200);
  if (d.cur && !SESS[d.cur.sid] && OLDMAP[d.cur.sid]) d.cur.sid = OLDMAP[d.cur.sid];
  if (d.cur && SESS[d.cur.sid] && Array.isArray(d.cur.items) && d.cur.items.every(it => it && EX[it.id])) o.cur = d.cur;
  o.club = {}; if (d.club && typeof d.club === "object") for (const k in d.club) if (EX[k] && ["no", "fear"].includes(d.club[k])) o.club[k] = d.club[k]; o.pull = num(d.pull) > 0 ? 1 : 0;
  for (const [k, lo, hi] of [["vol", -1, 2], ["volc", -3, 3]]) if (d[k] && typeof d[k] === "object") for (const id in d[k]) { const v = Math.max(lo, Math.min(hi, Math.round(num(d[k][id])))); if (EX[id] && v) o[k][id] = v }
  o.temps = [60, 75, 90].includes(num(d.temps)) ? num(d.temps) : 75; o.forme = d.forme && /^\d{4}-\d\d-\d\d$/.test(d.forme.d) && [-1, 0, 1].includes(num(d.forme.v)) ? { d: d.forme.d, v: num(d.forme.v) } : null;
  o.ce = cleanCe(d.ce); o.cmode = d.cmode === "esc" ? "esc" : "tapis"; o.t = num(d.t); return o;
}
let S = clean(null);
try { const r = localStorage.getItem(LS) || localStorage.getItem(OLD); if (r) S = clean(JSON.parse(r)); if (!localStorage.getItem(LS) && localStorage.getItem(OLD)) S.onb = false } catch (e) { try { const r = localStorage.getItem(LS); if (r && !localStorage.getItem(LS + "-secours")) localStorage.setItem(LS + "-secours", r) } catch (e2) { } }
function save() { S.t = Date.now(); try { localStorage.setItem(LS, JSON.stringify(S)) } catch (e) { } snapLater() }
try { navigator.storage && navigator.storage.persist && navigator.storage.persist() } catch (e) { }

/* ================= programme ================= */
const nS = ex => S.prog.sets[ex.id] || ex.sets;
function altFor(id, used) { for (const a of ALT[id] || []) if (EX[a] && !S.club[a] && !used.has(a)) return a; return null }
// exercices réels d'une séance : tes remplacements, ton niveau aux tractions, puis ce qu'il y a dans ta salle
function sessEx(sid) {
  const base = SESS[sid].ex.map((id, i) => { const x = S.swap[sid] && EX[S.swap[sid][i]] ? S.swap[sid][i] : id; return x === "neg-pullup" && S.pull ? "pullup" : x }), used = new Set(base.filter(x => !S.club[x]));
  return base.map(x => { if (!S.club[x] || EX[x].type === "cardio") return x; const a = altFor(x, used); if (a) { used.add(a); return a } return x });
}
const curW = id => S.ex[id] ? S.ex[id].w : EX[id].start;
// ta forme (valable pour la journée) et la séance du jour, adaptée
const formeNow = () => S.forme && S.forme.d === dkey(Date.now()) ? S.forme.v : 0;
function dayPlan(sid) { return planFor({ sid, core: sessEx(sid), EX, hist: S.hist, now: Date.now(), sets: id => nS(EX[id]), club: S.club, vol: S.vol, forme: formeNow(), temps: S.temps, cardio: cdMin(), deload: PH.deload, coreAll: new Set(SIDS.flatMap(sessEx)) }) }
// deux séances de suite où la plupart des charges ou des reps baissent : il faut souffler
function tired() {
  const l = S.hist.slice(-2); if (l.length < 2 || l.some(h => h.deload)) return false; let n = 0, down = 0;
  l.forEach(h => h.ex.forEach(x => { if (x.r || !EX[x.id].inc) return; const sr = exSeries(x.id), i = sr.findIndex(z => z.d === h.d); if (i < 1) return; n++; if (sr[i].v < sr[i - 1].v * .97) down++ })); return n >= 5 && down / n >= .6;
}
const stepOf = id => (S.step && S.step[id]) || EX[id].inc || 2.5;
const onStep = (id, w) => { const k = stepOf(id); return Math.max(0, Math.round(w / k) * k) };
const allProgIds = () => [...new Set(SIDS.flatMap(sessEx))].filter(id => EX[id].type !== "cardio");
function cycle() { const c0 = S.cycle0 || Date.now(), w = Math.max(0, Math.floor((monday(Date.now()) - monday(c0)) / (7 * DAY))); return { week: w % 6 + 1, n: Math.floor(w / 6) + 1, deload: w % 6 === 5 } }
const nextSid = () => { const l = S.hist[S.hist.length - 1]; if (!l) return SIDS[0]; const k = SESS[l.sid] ? l.sid : OLDMAP[l.sid]; return SIDS[(SIDS.indexOf(k) + 1) % PW] };
const weekCount = () => S.hist.filter(e => e.d >= monday(Date.now())).length;
function cardioWeek(a, b) { let m = 0; S.hist.forEach(e => { if (e.d >= a && e.d < b && e.cardio && e.cardio.done) m += e.cardio.min }); S.extra.forEach(x => { if (x.d >= a && x.d < b) m += x.min }); return m }
function estMin(L) { let s = 300; L.forEach(id => { const e = EX[id]; if (e.type === "cardio") return; const w = e.unit === "s" ? e.max : 40; s += nS(e) * (e.rest + w * (e.uni ? 2 : 1)) }); return Math.round(s / 300) * 5 }
const wLab = ex => ex.assist ? "Aide (kg)" : "Charge (kg)";
const cdMin = () => S.cmode === "esc" ? S.ce.min : S.cd.min, cdId = () => S.cmode === "esc" ? "stairs" : "cardio";
function doseW(id) { const e = EX[id]; if (e.type === "cardio") return `${S.cd.min} min`; return e.inc ? (e.assist ? fmtN(curW(id)) + " kg d’aide" : fmtN(curW(id)) + " kg") : (e.unit === "s" ? "à tenir" : "poids du corps") }
function doseL(id) { const e = EX[id]; return e.type === "cardio" ? `pente ${fmtN(S.cd.pente)} % · ${fmtN(S.cd.vit)} km/h` : `${nS(e)} × ${e.min}–${e.max}${e.unit === "s" ? " s" : ""}` }
function mkItem(id, deload, o = {}) {
  const ex = EX[id]; if (ex.type === "cardio") return { id, feel: "ok", cardio: S.cmode === "esc" ? { ...S.cd, mode: "esc", min: S.ce.min, niv: S.ce.niv, done: false } : { ...S.cd, mode: "tapis", niv: S.ce.niv, done: false } };
  const s = S.ex[id]; let w = s ? s.w : ex.start; let n = o.n || nS(ex);
  if (deload && ex.inc) { const k = stepOf(id); n = Math.max(2, n - 1); w = ex.assist ? w + k : Math.max(k, Math.round(w * .9 / k) * k) }
  // rappel sur une machine déjà travaillée dans la semaine : plus léger, plus de reps, sans toucher à ta progression
  if (o.light && ex.inc) { const k = stepOf(id); w = ex.assist ? w + 2 * k : Math.max(k, Math.round(w * .85 / k) * k); return { id, feel: "ok", rap: 1, light: 1, sets: Array.from({ length: n }, () => ({ w, r: ex.max, done: false })) } }
  return { id, feel: "ok", ...(o.rap ? { rap: 1 } : {}), sets: Array.from({ length: n }, (_, j) => ({ w, r: s && s.tgt && s.tgt.length ? (s.tgt[j] != null ? s.tgt[j] : s.tgt[s.tgt.length - 1]) : (ex.r0 != null ? ex.r0 : ex.unit === "s" ? ex.min : ex.min + 2), done: false })) };
}
const isDone = it => it.cardio ? !!it.cardio.done : it.sets.every(s => s.done);
function lastOf(id) { for (let i = S.hist.length - 1; i >= 0; i--) { const x = S.hist[i].ex.find(z => z.id === id && !z.r); if (x && x.s.length) return { d: S.hist[i].d, s: x.s } } return null }
const setTxt = (ex, p) => ex.inc ? `${fmtN(p[0])}${ex.assist ? " (aide)" : ""} × ${p[1]}` : `${p[1]} ${unitL(ex)}`;

/* ================= progression ================= */
const e1 = (w, r) => w * (1 + r / 30);
const score = (ex, w, r) => ex.assist ? r - w / 5 : ex.inc ? e1(w, r) : r;
function exSeries(id) { const ex = EX[id]; return S.hist.filter(h => !h.deload && h.ex.some(x => x.id === id && x.s.length && !x.r)).map(h => { const x = h.ex.find(x => x.id === id && !x.r); let best = -1e9, top = x.s[0]; x.s.forEach(p => { const v = score(ex, p[0], p[1]); if (v > best) { best = v; top = p } }); return { d: h.d, v: best, top } }) }
function nextFor(ex, it) {
  const done = it.sets.filter(s => s.done), prev = S.ex[ex.id] || {}, n = nS(ex), inc = stepOf(ex.id);
  const w = num(done[done.length - 1].w), reps = done.map(s => num(s.r)), sum = reps.reduce((a, b) => a + b, 0), avg = sum / reps.length;
  const need = Math.max(1, Math.min(n, it.sets.length)), allTop = done.length >= need && reps.every(r => r >= ex.max), stp = ex.unit === "s" ? 5 : 1;
  const fill = v => Array.from({ length: n }, (_, k) => v[k] != null ? v[k] : v[v.length - 1]);
  const same = prev.lw === w && prev.last && prev.last.length && sum <= prev.last.reduce((a, b) => a + b, 0);
  let nw = w, fails = 0, stall = same && !allTop ? (prev.stall || 0) + 1 : 0, tg, msg;
  const harder = d => ex.assist ? Math.max(0, w - d) : w + d, easier = d => ex.assist ? w + d : Math.max(inc, w - d);
  if (!ex.inc || (ex.assist && w === 0)) { if (allTop) { tg = fill([ex.max]); msg = ex.assist ? "Toutes tes reps sans aide : passe aux vraies, et vise plus de reps." : ex.hard || "Max atteint : passe à une version plus dure." } else { tg = fill(reps.map(r => Math.min(ex.max, Math.max(ex.min, r + stp)))); msg = `Objectif : ${tg.join(" / ")} ${unitL(ex)}.` } stall = 0 }
  else if (allTop) { let k = it.feel === "easy" ? 2 : 1; if (!ex.assist && ex.unit !== "s" && avg >= ex.max + 2) { const want = e1(w, avg) / (1 + (ex.min + 1) / 30); k = Math.max(k, Math.min(3, Math.round((want - w) / inc))) } nw = harder(inc * k); tg = fill([ex.min]); msg = ex.assist ? (nw === 0 ? "Plus d’aide du tout : tu passes aux vraies !" : `Tout validé : aide réduite à ${fmtN(nw)} kg. Vise ${ex.min} reps minimum.`) : `Tout validé : +${fmtN(nw - w)} kg. Vise ${ex.min} reps minimum, puis remonte.` }
  else if (avg < ex.min) { fails = (prev.fails || 0) + 1; if (fails >= 2 || it.feel === "hard") { nw = easier(inc); fails = 0; tg = fill([ex.min]); msg = ex.assist ? `Aide remontée à ${fmtN(nw)} kg pour des reps propres.` : `Charge baissée à ${fmtN(nw)} kg pour repartir propre.` } else { tg = fill([ex.min]); msg = `Même réglage : vise au moins ${ex.min} reps à chaque série.` } }
  else if (it.feel === "easy") { nw = harder(inc); tg = fill([ex.min]); msg = ex.assist ? `C’était facile : aide réduite de ${fmtN(inc)} kg.` : `C’était facile : +${fmtN(inc)} kg.` }
  else if (stall >= 3 && !ex.assist) { nw = Math.max(inc, Math.round(w * .9 / inc) * inc); stall = 0; tg = fill([ex.max]); msg = `Bloqué 3 séances : on redescend à ${fmtN(nw)} kg pour repartir plus fort. Descente en 3 s.` }
  else { tg = fill(reps.map(r => Math.min(ex.max, Math.max(ex.min, r + 1)))); msg = `Même réglage : vise ${tg.join(" / ")} reps.${stall >= 2 ? " Tu stagnes : soigne la descente lente." : ""}` }
  return { w: nw, fails, stall, tgt: tg, last: reps, lw: w, first: prev.first != null && S.ex[ex.id] ? prev.first : num(done[0].w), msg };
}
function nextCardio(k, feel) {
  if (k.mode === "esc") {
    const e = { ...S.ce }; let msg;
    if (!k.done) return { cd: { ...S.cd }, ce: e, msg: "Escalier pas fait la dernière fois : aujourd’hui, le cardio est obligatoire." };
    const did = { min: k.min, niv: k.niv };
    if (feel === "hard") { Object.assign(e, did); msg = "C’était dur : même réglage." }
    else if (did.min < 20) { e.min = Math.min(20, did.min + (feel === "easy" ? 3 : 2)); e.niv = did.niv; msg = `+${e.min - did.min} min d’escalier.` }
    else { e.min = did.min; e.niv = Math.min(20, did.niv + 1); msg = "Niveau +1." }
    return { cd: { ...S.cd }, ce: cleanCe(e), msg };
  }
  const c = { ...S.cd }; let msg;
  if (!k.done) return { cd: c, ce: { ...S.ce }, msg: "Marche pas faite la dernière fois : aujourd’hui, elle est obligatoire." };
  const did = { min: k.min, pente: k.pente, vit: k.vit };
  if (feel === "hard") { Object.assign(c, did); msg = "C’était dur : même réglage." }
  else if (did.min < 25) { c.min = Math.min(25, did.min + (feel === "easy" ? 3 : 2)); c.pente = did.pente; c.vit = did.vit; msg = `+${c.min - did.min} min de marche.` }
  else if (did.pente < 15) { c.min = did.min; c.pente = Math.min(15, did.pente + 1); c.vit = did.vit; msg = "Pente +1 %." }
  else { c.min = did.min; c.pente = did.pente; c.vit = Math.min(6.5, Math.round((did.vit + .2) * 10) / 10); msg = "Vitesse +0,2 km/h." }
  return { cd: cleanCd(c), ce: { ...S.ce }, msg };
}
function liveAdjust(it, j) {
  const ex = EX[it.id], x = it.sets[j]; if (!ex.inc || ex.unit === "s") return; const r = num(x.r), rest = it.sets.filter((z, k) => k > j && !z.done); if (!rest.length) return;
  let d = 0; if (r >= ex.max + 3) d = 1; else if (r > 0 && r <= ex.min - 3) d = -1; if (!d) return;
  const k = stepOf(it.id), w0 = num(x.w), nw = ex.assist ? Math.max(0, w0 - d * k) : Math.max(k, w0 + d * k); if (nw === w0) return;
  rest.forEach(z => { if (num(z.w) === w0) z.w = nw }); it.adj = 1;
  setTimeout(() => toast(`<span><small>${d > 0 ? "Trop facile" : "Trop lourd"}</small><b>${ex.assist ? "Aide" : "Charge"} réglée à ${fmtN(nw)} kg pour la suite</b></span>`), 900);
}
function setW(id, w) { const ex = EX[id]; w = Math.max(0, Math.round(w * 100) / 100); const o = S.ex[id] || { tgt: [], last: [], lw: w, first: w, fails: 0, stall: 0 }; S.ex[id] = { ...o, w, msg: "Charge réglée par toi." }; if (S.cur) S.cur.items.forEach(it => { if (it.id === id && it.sets) it.sets.forEach(s => { if (!s.done) s.w = w }) }) }
function volOf(e) { let v = 0; e.ex.forEach(x => { const ex = EX[x.id]; if (ex.inc && !ex.assist) x.s.forEach(p => v += p[0] * p[1]) }); return v }
function curVol() { let v = 0, n = 0, t = 0; if (!S.cur) return { v, n, t }; S.cur.items.forEach(it => { if (it.cardio) return; const ex = EX[it.id]; it.sets.forEach(s => { t++; if (s.done) { n++; if (ex.inc && !ex.assist) v += num(s.w) * num(s.r) } }) }); return { v, n, t } }
function muscleSets(a, b) { const m = {}; S.hist.forEach(h => { if (h.d < a || h.d >= b) return; h.ex.forEach(x => { const ex = EX[x.id], n = x.s.length; ex.mp.forEach(k => m[k] = (m[k] || 0) + n); ex.ms.forEach(k => m[k] = (m[k] || 0) + n * .5) }) }); return m }

/* ================= coach ================= */
function addLog(txt) { S.log.push({ d: Date.now(), txt }); S.log = S.log.slice(-40) }
/* ================= plan de l'année : phases de 6 semaines jusqu'à l'été ================= */
const PHASES = [
  { k: "base", n: "Fondations", d: "Technique parfaite et charges qui montent chaque semaine. On construit la base." },
  { k: "vol", n: "Volume", d: "+1 série sur les bras, les pecs, les épaules et les abdos : plus de travail, plus de muscle.", plus: 1 },
  { k: "volp", n: "Volume +", d: "+1 série sur les priorités et dernière série des isolations en dégressive. La phase la plus dure.", plus: 1, drop: 1 },
  { k: "force", n: "Force", d: "Gros exercices en 6–10 reps, plus lourd. La force gagnée ici, c’est du muscle en plus pour l’été.", force: 1 },
  { k: "def", n: "Définition", d: "Isolations en 12–20 reps, repos plus courts, +5 min de marche : on dessine tout.", def: 1 },
  { k: "peak", n: "Finition", d: "Densité maximale et dégressives : la dernière ligne droite avant l’été.", def: 1, drop: 1 }
];
const BASE = {}; for (const k in EX) BASE[k] = { sets: EX[k].sets, min: EX[k].min, max: EX[k].max, rest: EX[k].rest };
const isComp = id => COMP.includes(id);
const isPrio = id => !isComp(id) && EX[id] && (EX[id].mp || []).some(m => PRIO.includes(m));
let PH = { ...PHASES[0], i: 0 };
function phase() { const c = cycle(); const i = (c.n - 1) % PHASES.length; return { ...PHASES[i], i, cyc: c.n, week: c.week, deload: c.deload } }
function applyPhase() {
  const ph = phase();
  for (const k in BASE) {
    const e = EX[k], b = BASE[k]; if (b.sets == null || e.type === "cardio") continue; Object.assign(e, b);
    if (ph.plus && isPrio(k) && e.unit !== "s") e.sets = Math.min(4, b.sets + 1);
    if (ph.force && isComp(k) && e.inc && !e.assist) { e.min = Math.max(5, b.min - 2); e.max = Math.max(e.min + 3, b.max - 2); e.rest = b.rest + 30 }
    if (ph.def && !isComp(k) && e.inc) { e.min = b.min + 2; e.max = Math.min(20, b.max + 5); e.rest = Math.max(45, b.rest - 15) }
  }
  return PH = ph;
}
function shiftLoads(o, n) {
  for (const id in S.ex) {
    const e = EX[id], st = S.ex[id]; if (!e || !st || e.type === "cardio") continue;
    let f = 1;
    if (e.inc && !e.assist && st.w) { if (isComp(id)) { if (n.force && !o.force) f = 1.07; if (o.force && !n.force) f = .95 } else { if (n.def && !o.def) f = .9; if (o.def && !n.def) f = 1.08 } }
    if (f !== 1) st.w = Math.max(e.inc, Math.round(st.w * f / e.inc) * e.inc);
    if (Array.isArray(st.tgt)) st.tgt = st.tgt.map(r => Math.min(e.max, Math.max(e.min, r)));
    if (f !== 1) st.msg = f > 1 ? "Nouvelle phase : charge montée pour la nouvelle fourchette de reps." : "Nouvelle phase : charge ajustée pour faire plus de reps.";
  }
  if (n.def && !o.def) S.cd.min = Math.min(30, S.cd.min + 5);
}
function phaseCheck() {
  const ph = applyPhase();
  if (!S.phase) { S.phase = ph.k; save(); return null }
  if (S.phase === ph.k) return null;
  const o = PHASES.find(p => p.k === S.phase) || PHASES[0]; shiftLoads(o, ph); S.phase = ph.k;
  addLog(`Nouvelle phase : ${ph.n}. ${ph.d}`); save(); return ph;
}
const GOAL0 = new Date(2027, 5, 30).getTime();
const goalTs = () => S.goal || GOAL0;
const daysLeft = () => Math.max(0, Math.ceil((goalTs() - Date.now()) / DAY));
function goalStrip() {
  const c0 = monday(S.cycle0 || Date.now()), pct = Math.min(100, Math.max(2, (Date.now() - c0) / Math.max(DAY, goalTs() - c0) * 100));
  return `<button class="goalc" data-view="prog" aria-label="Voir le plan jusqu’à l’été"><span class="gd"><small>Objectif été</small><b>J-${daysLeft()}</b></span><span class="gp"><small>Phase ${PH.i + 1} · <b>${PH.n}</b>${PH.deload ? " · semaine allégée" : ` · sem. ${PH.week}/6`}</small><i class="gbar"><u style="width:${pct.toFixed(1)}%"></u></i></span><span class="gch">›</span></button>`;
}
function planCard() {
  const c0 = monday(S.cycle0 || Date.now()), CY = 42 * DAY, nC = Math.max(PH.cyc, Math.ceil((goalTs() - c0) / CY)), f = t => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  const rows = Array.from({ length: Math.min(nC, 9) }, (_, i) => { const p = PHASES[i % PHASES.length], a = c0 + i * CY, cur = i + 1 === PH.cyc, past = i + 1 < PH.cyc; return `<li class="${cur ? "cur" : past ? "past" : ""}"><i>${past ? "✓" : i + 1}</i><span><b>${p.n}</b><small>${f(a)} → ${f(a + CY - DAY)}${cur ? `, semaine ${PH.week} sur 6` : ""}</small>${cur ? `<em>${p.d}</em>` : ""}</span></li>${i === 2 ? `<li class="mile"><i>★</i><span><b>Bilan 4 mois</b><small>${f(a + CY)} : photos, tour de bras, records</small></span></li>` : ""}` }).join("");
  return `<section class="cardc plan7"><h2>Ton plan jusqu’à l’été <span class="num">J-${daysLeft()}</span></h2><p class="mute" style="margin-top:0">Toutes les 6 semaines, le programme passe tout seul à la phase suivante. La 6e semaine est allégée pour récupérer, et tes charges suivent automatiquement.</p><ol class="plan">${rows}</ol></section>`;
}
const KEY_EX = ["biceps-machine", "larry-scott", "cable-curl", "triceps-dip", "triceps-rope", "crunch-machine", "chest-press", "shoulder-press", "seated-row", "leg-press"];
function projOf(id) {
  const ex = EX[id]; if (!ex || !ex.inc || ex.assist) return null;
  const sr = exSeries(id).slice(-10); if (sr.length < 3) return null;
  const t0 = sr[0].d, xs = sr.map(s => (s.d - t0) / (7 * DAY)), ys = sr.map(s => s.v), n = xs.length; if (xs[n - 1] < 1.5) return null;
  const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let nu = 0, de = 0; xs.forEach((x, k) => { nu += (x - mx) * (ys[k] - my); de += (x - mx) ** 2 }); const slope = de ? nu / de : 0;
  const last = Math.max(...ys.slice(-3)), wk = Math.max(0, (goalTs() - Date.now()) / (7 * DAY));
  const fut = Math.min(last * 1.6, last + Math.max(0, slope) * wk * .55), r10 = v => Math.round(v / (1 + 10 / 30) / ex.inc) * ex.inc;
  return { now: r10(last), fut: r10(fut), up: slope > 0 };
}
// cap sur 4 mois : les 3 premiers blocs du plan, avec des objectifs tirés de tes premières charges
const M4 = () => monday(S.cycle0 || Date.now()) + 126 * DAY;
function cap4() {
  const end = M4(), left = Math.ceil((end - Date.now()) / DAY), c0 = monday(S.cycle0 || Date.now()); if (left < -21) return "";
  const nS4 = S.hist.filter(h => h.d >= c0 && h.d < end).length, goal = 54, f = t => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
  const rows = ["chest-press", "lat-pulldown", "seated-row", "biceps-machine", "triceps-dip", "leg-press"].filter(id => !S.club[id]).map(id => { const st = S.ex[id], a = st ? num(st.first, EX[id].start) || EX[id].start : EX[id].start, now = st ? st.w : a, tg = Math.max(a + stepOf(id) * 2, onStep(id, a * 1.4)), p = Math.max(0, Math.min(1, (now - a) / (tg - a))); return `<li><span><b>${EX[id].n}</b><em class="num">${fmtN(now)} → ${fmtN(tg)} kg</em></span><i class="bar9"><u style="width:${(4 + p * 96).toFixed(0)}%"></u></i></li>` });
  const pb = Math.max(0, ...S.hist.flatMap(h => h.ex.filter(x => x.id === "pullup").flatMap(x => x.s.map(q => q[1])))), pt = pb ? `${pb} traction${pb > 1 ? "s" : ""} → 5` : S.pull ? "ta première → 5" : "négatives → 5 vraies";
  rows.push(`<li><span><b>Tractions</b><em class="num">${pt}</em></span><i class="bar9"><u style="width:${(4 + Math.min(1, pb ? .4 + pb * .12 : S.pull ? .35 : .1) * 96).toFixed(0)}%"></u></i></li>`);
  return `<section class="cardc cap9"><h2>Cap 4 mois <span class="num">${left > 0 ? "J-" + left : "Bilan"}</span></h2><p class="mute" style="margin-top:0">${left > 0 ? `D’ici le ${f(end)} : +40 % sur tes charges de départ. C’est ambitieux : des débutants très réguliers l’ont fait en 3 mois.` : "C’est l’heure du bilan : refais tes photos et tes mesures, puis compare."}</p>
   <div class="ses9"><b class="num">${nS4}</b><span>séance${nS4 > 1 ? "s" : ""} faite${nS4 > 1 ? "s" : ""} sur ${goal}</span><i class="bar9"><u style="width:${Math.min(100, 2 + nS4 / goal * 98).toFixed(0)}%"></u></i></div><ul>${rows.join("")}</ul></section>`;
}
function projCard() {
  const L = KEY_EX.map(id => [id, projOf(id)]).filter(x => x[1]);
  return `<section class="cardc"><h2>Projection pour l’été</h2>${L.length ? `<p class="mute" style="margin-top:0">À ton rythme actuel, charge pour 10 reps propres :</p><ul class="sum proj">${L.map(([id, p]) => `<li><span>${EX[id].n}</span><b>${fmtN(p.now)} → <em>${fmtN(p.fut)} kg</em></b></li>`).join("")}</ul><p class="mute" style="margin:8px 0 0">Estimation prudente. Ce qui la fait monter : régularité, protéines, sommeil.</p>` : `<p class="mute" style="margin:0">Après 3 séances sur un exercice (sur au moins 2 semaines), je te montre où tu en seras en juin à ce rythme.</p>`}</section>`;
}
function recOf(id) { const sr = exSeries(id); if (!sr.length) return null; let b = sr[0]; sr.forEach(x => { if (x.v > b.v) b = x }); return b }
function ssOf(sid, id) { for (const [a, b] of (SESS[sid] && SESS[sid].ss) || []) { if (a === id) return { o: b, first: true }; if (b === id) return { o: a, first: false } } return null }


// tendance : droite des moindres carrés sur toutes les mesures de la fenêtre (une pesée isolée ne fausse plus rien)
function rate(list, key, days) {
  const now = Date.now(), l = list.filter(x => x.d >= now - days * DAY); if (l.length < 2) return null;
  const span = (l[l.length - 1].d - l[0].d) / DAY; if (span < 9) return null;
  const xs = l.map(x => (x.d - l[0].d) / DAY), ys = l.map(x => x[key]), n = l.length, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) * (x - mx) }); const sl = sxx ? sxy / sxx : 0;
  return { perWeek: sl * 7, span, first: my + sl * (xs[0] - mx), last: my + sl * (xs[n - 1] - mx) };
}
// poids lissé : moyenne des pesées des 7 derniers jours (ou la dernière)
function avg7(list, key, t = Date.now()) { const l = list.filter(x => x.d <= t && x.d > t - 7 * DAY); if (l.length) return l.reduce((a, x) => a + x[key], 0) / l.length; const b = list.filter(x => x.d <= t); return b.length ? b[b.length - 1][key] : null }
// lecture de la sèche, partagée par l'onglet Corps et le coach
function bodyStatus() {
  const r = rate(S.bw, "kg", 28), w = rate(S.waist, "cm", 42), kg = avg7(S.bw, "kg") || S.prof.kg || 73;
  if (!r) return { k: "", t: S.bw.length ? "Encore quelques pesées" : "Première pesée", d: "Pèse-toi le matin, à jeun, après les toilettes, 3 à 7 fois par semaine. Au bout de 10 jours, la tendance apparaît.", r: null, w };
  const pc = r.perWeek / kg * 100;
  if (pc < -1) return { k: "warn", t: "Tu descends trop vite", d: `Au-delà de 1 % de ton poids par semaine, tu perds aussi du muscle. Ajoute une portion de féculents par jour.`, r, w };
  if (pc <= -.25) return { k: "good", t: "Rythme de sèche idéal", d: "Le gras part, le muscle reste. Ne change rien.", r, w };
  if (w && w.perWeek <= -.2) return { k: "good", t: "Recomposition", d: `Le poids bouge peu mais ta taille fond : tu perds du gras et tu prends du muscle en même temps.`, r, w };
  if (r.perWeek > .15) return { k: "warn", t: "Ton poids monte", d: "Si ta taille monte aussi, enlève un extra par jour (soda, gâteau, 2e assiette) et garde le cardio.", r, w };
  if (r.span < 14) return { k: "", t: "Stable pour l’instant", d: "Encore quelques jours de mesures pour savoir si c’est un vrai plateau.", r, w };
  return { k: "warn", t: "Plateau", d: "Poids et taille stables depuis 2 semaines : enlève un petit extra par jour (~150 kcal) et garde ton tapis incliné. J’ai rallongé ton tapis.", r, w };
}
function analyse() {
  const out = [], now = Date.now(), last = S.hist[S.hist.length - 1], cy = cycle();
  if (!S.hist.length) { out.push(["", "Prêt ?", "Lance ta première séance : l’appli apprend tes charges dès la fin de la séance."]); return out }
  const since = Math.floor((now - last.d) / DAY);
  if (since >= 4) out.push(["bad", `${since} jours sans séance`, `Ta prochaine : ${SESS[nextSid()].name}. Même courte, elle compte : vas-y aujourd’hui.`]);
  if (cy.deload) out.push(["", "Semaine allégée", "Semaine 6 du cycle : charges −10 % et une série de moins. Tes muscles et tes articulations récupèrent, tu repars plus fort la semaine prochaine."]);
  if (weekCount() >= PW) out.push(["good", "Semaine validée", PW + " séances cette semaine. C’est la régularité qui fait les abdos et les bras."]);
  const bs = bodyStatus(); if (bs.r) out.push([bs.k, `${bs.t} (${sgn(bs.r.perWeek)} kg/sem)`, bs.d]);
  const wr = rate(S.waist, "cm", 42); if (wr && wr.last < wr.first - .3 && bs.t !== "Recomposition") out.push(["good", `Tour de taille : ${fmtN(wr.last - wr.first)} cm`, "La meilleure preuve que les poignées d’amour fondent, même si la balance bouge peu."]);
  const m = monday(now), cw = cardioWeek(m - 7 * DAY, m), miss = S.hist.slice(-6).filter(e => e.cardio && !e.cardio.done).length;
  if (miss) out.push(["bad", `Tapis sauté ${miss} fois récemment`, "Il est obligatoire : c’est lui qui fait apparaître les abdos. Même 20 min, fais-le."]);
  else if (S.hist.length >= 3) out.push([cw >= 90 ? "good" : "warn", `Cardio la semaine dernière : ${cw} min`, cw >= 90 ? "Objectif tenu. Pour accélérer la sèche, ajoute 30 min un jour off." : `Vise ${CARDIO_WEEK} min par semaine : ajoute une marche de 30 min un jour sans muscu.`]);
  const st = Object.keys(S.ex).filter(id => (S.ex[id].stall || 0) >= 2).map(id => EX[id].n);
  if (st.length) out.push(["warn", "Ça stagne sur : " + st.join(", "), "Descente lente en 3 s et vraie amplitude. Si ça dure, l’appli baisse de 10 % pour relancer."]);
  const ms = muscleSets(monday(now) - 7 * DAY, monday(now)), weak = GROUPS.filter(g => ["abs", "arms-b", "arms-t", "delts", "back", "quads"].includes(g[0]) && g[2].reduce((a, k) => a + (ms[k] || 0), 0) < g[3] * .6);
  if (S.hist.length >= 3 && weak.length) out.push(["warn", "Pas assez de séries : " + weak.map(g => g[1]).join(", "), `La semaine dernière, ces muscles prioritaires ont eu peu de travail. Fais tes ${PW} séances complètes.`]);
  const arms = ["biceps-machine", "triceps-dip", "triceps-rope", "hammer-rope"].map(id => { const s = exSeries(id); return s.length > 1 && s[0].v > 0 ? s[s.length - 1].v / s[0].v - 1 : null }).filter(x => x != null);
  if (arms.length) { const a = Math.round(arms.reduce((x, y) => x + y, 0) / arms.length * 100); out.push([a > 0 ? "good" : "", `Bras : ${a > 0 ? "+" : ""}${a} % de force`, "Moyenne de tes exercices de biceps et triceps depuis le début."]) }
  if (backupDue()) out.push(["warn", "Sauvegarde à faire", `${unsaved().txt} pas encore sauvegardé${unsaved().n > 1 ? "s" : ""}. Un appui depuis l’accueil.`]);
  return out;
}
function topTip() { const a = analyse(); return a.find(z => z[0] === "bad") || a.find(z => z[0] === "warn") || a[0] }
function autoAdapt() { const r = rate(S.bw, "kg", 28), w = rate(S.waist, "cm", 28); if (r && r.span >= 14 && r.perWeek > -.15 && !(w && w.perWeek < -.3) && Date.now() - S.plateauAt > 14 * DAY && S.cd.min < 30) { S.cd.min = Math.min(30, S.cd.min + 5); S.plateauAt = Date.now(); addLog(`Poids stable 2 semaines : tapis incliné passée à ${S.cd.min} min.`) } }

/* ================= composants ================= */
const markSvg = (sz = 26) => `<svg viewBox="0 0 100 100" width="${sz}" height="${sz}" aria-hidden="true">${MARK}</svg>`;
function ring(v, t, lab, val) { const p = Math.min(1, t ? v / t : 0), C = 2 * Math.PI * 26; return `<div class="ring"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--soft)" stroke-width="7"/><circle cx="32" cy="32" r="26" fill="none" stroke="url(#rg${lab.length})" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - p)).toFixed(1)}" transform="rotate(-90 32 32)"/><defs><linearGradient id="rg${lab.length}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a2e"/><stop offset="1" stop-color="#e5173c"/></linearGradient></defs></svg><b>${val}</b><span>${lab}</span></div>` }
function weekStrip() { const m = monday(Date.now()), Lb = ["L", "M", "M", "J", "V", "S", "D"], td = dkey(Date.now()); return `<div class="ws" aria-label="Ta semaine">${Lb.map((l, i) => { const d = new Date(m); d.setDate(d.getDate() + i); const k = dkey(d.getTime()), s = S.hist.filter(x => dkey(x.d) === k), xc = S.extra.some(x => dkey(x.d) === k), last = s[s.length - 1]; return `<div class="${k === td ? "today" : ""}"><span>${l}</span><i class="${last ? "on" : xc ? "cx" : ""}" style="${last ? kv(last.sid) : ""}">${last ? (SESS[last.sid] ? SESS[last.sid].t1.slice(0, 1) : "✓") : d.getDate()}</i></div>` }).join("")}</div>` }

/* ================= vues ================= */
let view = "home", pick = null, onbStep = 0, lastDone = null;
function brandBar(right) { return `<div class="brand"><span class="lg">${markSvg()}TRACÉ</span>${right || ""}</div>` }

function onb() {
  const dots = `<div class="dots">${[0, 1, 2].map(i => `<i class="${i <= onbStep ? "on" : ""}"></i>`).join("")}</div>`;
  if (onbStep === 0) return `<div class="onb"><svg class="mk" viewBox="0 0 100 100">${MARK}</svg>${dots}<h1 class="t">Sec. Défini.<br><span class="gt">Tracé.</span></h1><p class="mute" style="font-size:16px;margin-top:12px">Ton programme de muscu Basic-Fit, réglé sur toi : 3 séances par semaine, 4 si tu es chaud (abdos et bras en priorité), tapis incliné, et une progression qui s’adapte à chaque série.</p><button class="go" data-onb="1">Commencer</button></div>`;
  if (onbStep === 1) { const p = S.prof; const st = (k, v, s) => `<div class="stp"><button data-pf="${k}:-${s}" aria-label="Moins">−</button><input inputmode="decimal" data-pfi="${k}" value="${fmtN(v)}"><button data-pf="${k}:${s}" aria-label="Plus">+</button></div>`; return `<div class="onb">${dots}<h1 class="t">Toi</h1><p class="mute">Pour calculer tes objectifs de protéines et suivre ta sèche.</p><div class="fl"><label>Prénom</label><input class="fi" style="width:100%" id="pfn" value="${esc(p.name)}" autocomplete="given-name"></div><div class="fl"><label>Poids (kg)</label>${st("kg", p.kg, 0.5)}</div><div class="fl"><label>Taille (cm)</label>${st("cm", p.cm, 1)}</div><div class="fl"><label>Âge</label>${st("age", p.age, 1)}</div><button class="go" data-onb="2">Suivant</button></div>` }
  return `<div class="onb" style="justify-content:flex-start;padding-top:10px">${dots}<h1 class="t">Tes charges</h1><p class="mute">Mets ce que tu soulèves déjà. Si tu ne sais pas, laisse : l’appli ajustera dès la 1re séance.</p><div class="cardc">${loadsList()}</div><button class="go" data-onb="3">C’est parti</button></div>`;
}
function loadsList() { return allProgIds().filter(id => EX[id].inc).map(id => { const e = EX[id]; return `<div class="ld"><img src="${TH(id)}" alt=""><span><b>${e.n}</b><small>${e.assist ? "aide" : e.mu}</small></span><div class="stp"><button data-lw="${id}:-1" aria-label="Moins">−</button><input inputmode="decimal" data-lwi="${id}" value="${fmtN(curW(id))}" aria-label="${esc(e.n)}"><button data-lw="${id}:1" aria-label="Plus">+</button></div></div>` }).join("") }

function coachBrief(sid, L) {
  let best = null;
  for (const id of L) { const ex = EX[id], st = S.ex[id]; if (!ex || ex.type === "cardio" || !ex.inc || !st) continue; const r = recOf(id); if (!r) continue; const reps = (st.tgt && st.tgt[0]) || ex.min, sc = score(ex, st.w, reps); if (sc > r.v + .01 && (!best || sc - r.v > best.g)) best = { id, w: st.w, reps, g: sc - r.v, ex } }
  const first = L.find(id => EX[id].type !== "cardio"), fe = EX[first], fs = S.ex[first];
  const goal = best ? `<b>${best.ex.n}</b> : ${fmtN(best.w)} kg${best.ex.assist ? " d’aide" : ""} × ${best.reps}. Fais-le et c’est un nouveau record.` : fs ? `<b>${fe.n}</b> : ${fe.inc ? fmtN(fs.w) + " kg × " : ""}${(fs.tgt && fs.tgt[0]) || fe.min} ${unitL(fe)}, descente lente sur chaque rep.` : `Première fois : prends des charges où tu fais ${fe.min} reps propres, pas plus.`;
  const tip = topTip(), d = daysSince();
  let title, txt;
  if (PH.deload) { title = "Semaine allégée"; txt = "Charges −10 % et une série en moins : ton corps récupère pour repartir plus fort la semaine prochaine." }
  else if (d >= 4 && S.hist.length) { title = `${d} jours sans séance`; txt = `On reprend aujourd’hui avec ${SESS[sid].name}. Même courte, elle compte.` }
  else if (tip) { title = tip[1]; txt = tip[2] }
  else { title = `Phase ${PH.n}`; txt = PH.d }
  return { goal, title, txt };
}
function daysSince() { const l = S.hist[S.hist.length - 1]; return l ? Math.floor((monday(Date.now()) + (Date.now() - monday(Date.now())) - l.d) / DAY) : 0 }
const ICO = { save: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2"/></svg>`, target: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>`, coach: `<svg viewBox="0 0 24 24"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>` };
const feelBtns = (it, i) => [["easy", "Trop facile"], ["ok", "Parfait"], ["hard", "À fond"]].map(([k, l]) => `<button data-feel="${i}:${k}" class="${it.feel === k ? "on" : ""}" aria-pressed="${it.feel === k}">${l}</button>`).join("");

/* ===== v6 : accueil, séance une machine à la fois ===== */
const TH = id => `img/t/${id}.webp?5`;
const wkDone = () => { const m = monday(Date.now()); return new Set(S.hist.filter(h => h.d >= m).map(h => SESS[h.sid] ? h.sid : OLDMAP[h.sid])) };
function doseB(id) { const e = EX[id]; if (e.type === "cardio") return `${id === "stairs" ? S.ce.min : S.cd.min} min`; return e.inc ? `${fmtN(curW(id))} kg` : e.unit === "s" ? "à tenir" : "ton poids" }
function doseS(id) { const e = EX[id]; if (e.type === "cardio") return id === "stairs" ? `niveau ${S.ce.niv}` : `pente ${fmtN(S.cd.pente)} % · ${fmtN(S.cd.vit)} km/h`; return `${nS(e)} × ${e.min}–${e.max}${e.unit === "s" ? " s" : ""}${e.assist ? " · aide" : ""}` }
function mrow(id, attrs, extra = "") { const e = EX[id]; return `<li><button class="mr" ${attrs}><img src="${TH(id)}" alt="" loading="lazy" data-myph="${id}"><span class="mrn"><b>${e.n}</b><small>${esc(e.m)}</small></span><span class="mrd"><b>${doseB(id)}</b><small>${doseS(id)}</small></span>${extra}</button></li>` }
/* ================= films des mouvements ================= */
// films refaits : leur adresse change, donc eux seuls sont retéléchargés
const MEDIA = "trace-media-1", F2 = new Set("neg-pullup leg-press cardio calf-press leg-ext leg-curl leg-raise seated-row triceps-dip stairs lat-pulldown crunch-machine rear-delt pullup assisted-pullup calf-raise incline-press smith-squat assisted-dip leg-curl-seated hack-squat hip-add hip-abd plank side-plank reverse-crunch rope-crunch pulldown-close".split(" ")), fv = id => F2.has(id) ? "?2" : "", VID = id => `img/v/${id}.mp4${fv(id)}`, STL = id => `img/s/${id}.webp${fv(id)}`, AN = id => `img/a/${id}.webp${fv(id)}`;
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const film = (id, keep, cls = "") => `<div class="film ${cls}" data-film="${id}" data-keep="${keep}"><img src="${STL(id)}" data-an="${id}" alt="Mouvement : ${esc(EX[id].n)}"></div>`;
document.addEventListener("error", e => { const t = e.target; if (t && t.tagName === "IMG" && t.dataset.an) { const id = t.dataset.an; delete t.dataset.an; t.src = TH(id) } }, true);
const blobs = new Map(); let lowPow = false;
const kept = async u => { try { const c = await caches.open(MEDIA), h = await c.match(u); if (h) return h; const r = await fetch(u); if (r.ok) c.put(u, r.clone()).catch(() => { }); return r } catch (e) { return fetch(u) } };
function filmUrl(id) {
  if (!blobs.has(id)) { blobs.set(id, kept(VID(id)).then(r => { if (!r.ok) throw 0; return r.blob() }).then(b => URL.createObjectURL(b.type === "video/mp4" ? b : new Blob([b], { type: "video/mp4" })))); blobs.get(id).catch(() => blobs.delete(id)); if (blobs.size > 14) { const [k, v] = blobs.entries().next().value; blobs.delete(k); v.then(u => setTimeout(() => { if (![...document.querySelectorAll("video")].some(x => x.src === u)) URL.revokeObjectURL(u) }, 500)).catch(() => { }) } }
  return blobs.get(id);
}
// iPhone en mode économie d'énergie : la vidéo ne démarre pas seule, on passe à l'image animée
const still2an = el => { const im = el.querySelector("img"), id = el.dataset.film; if (im && !im.dataset.low) { im.dataset.low = 1; const t = new Image(); t.onload = () => { im.src = t.src }; t.src = AN(id) } };
function playFilm(el) {
  const id = el.dataset.film; if (calm()) return; if (lowPow) { still2an(el); return }
  let v = el.querySelector("video"); const go = () => { const q = v.play(); if (q && q.catch) q.catch(e => { if (e && e.name === "NotAllowedError") { lowPow = true; v.remove(); still2an(el) } }) };
  if (v) { if (v.paused) go(); return }
  v = document.createElement("video"); v.muted = true; v.defaultMuted = true; v.loop = true; v.autoplay = true; v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true"); v.disablePictureInPicture = true; v.disableRemotePlayback = true; v.preload = "auto";
  v.addEventListener("playing", () => v.classList.add("on"), { once: true }); el.appendChild(v);
  filmUrl(id).then(u => { if (!v.isConnected) return; v.src = u; if (el.dataset.slow) v.playbackRate = .5; go() }).catch(() => { v.remove() });
}
function films(root = document) { root.querySelectorAll(".film").forEach(playFilm) }
// garde les films déjà lancés quand l'écran se redessine
const holdFilms = root => new Map([...root.querySelectorAll(".film")].map(f => [f.dataset.keep + ":" + f.dataset.film, f]));
function backFilms(root, old) { root.querySelectorAll(".film").forEach(f => { const o = old.get(f.dataset.keep + ":" + f.dataset.film); if (o && o !== f) f.replaceWith(o) }); films(root) }
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") films() });

const CHV = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}"/></svg>`;
const NOTE = `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;
const hm = m => Math.floor(m / 60) ? Math.floor(m / 60) + " h " + String(m % 60).padStart(2, "0") : m + " min";
const clockAt = min => { const d = new Date(Date.now() + min * 6e4); return d.getHours() + "\u00a0h\u00a0" + String(d.getMinutes()).padStart(2, "0") };
const whyRow = ([k, t, d]) => `<li class="${k}"><i>${k === "rap" ? IW.rap : k === "down" ? IW.down : k === "time" ? IW.time : IW.up}</i><span><b>${t}</b><small>${d}</small></span></li>`;
const IWs = d => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const IW = { rap: IWs("M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"), up: IWs("M12 19V5M6 11l6-6 6 6"), down: IWs("M12 5v14M6 13l6 6 6-6"), time: IWs("M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18") };

function home() {
  const sid = pick || (S.cur && S.cur.sid) || nextSid(), se = SESS[sid], P_ = dayPlan(sid), core = sessEx(sid), going = S.cur && S.cur.sid === sid, done = wkDone(), f = formeNow(), wk = weekCount(), hero = EX[se.hero] && !S.club[se.hero] ? se.hero : P_.L[0].id;
  const dt = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }), why = [...P_.why]; if (f === 0 && tired()) why.unshift(["down", "Ton corps fatigue", "Tes reps baissent depuis 2 séances. Choisis « Fatigué » aujourd’hui : tu récupères et tu repars plus fort."]);
  if (PH.deload) why.unshift(["down", "Semaine allégée", "Charges à −10 % et une série de moins : tes muscles récupèrent avant le bloc suivant."]);
  const row = (x, i, ctx) => { const id = x.id, e = EX[id], st = S.ex[id], up = !x.light && st && e.inc && st.lw != null && st.w !== st.lw && (e.assist ? st.w < st.lw : st.w > st.lw), n = PH.deload ? Math.max(2, x.n - 1) : x.n; return `<li><button class="row7" data-ex="${id}" data-ctx="${ctx}"><span class="ix7 num">${i}</span><span class="th7"><img src="${TH(id)}" alt="" loading="lazy" data-myph="${id}"></span><span class="rt7"><b>${e.n}</b><small>${esc(e.m)}</small></span><span class="rd7">${up ? `<em class="up7">${e.assist ? "−" : "+"}${fmtN(Math.abs(st.w - st.lw))} kg</em>` : ""}<b class="num">${x.light ? fmtN(mkItem(id, false, x).sets[0].w) + " kg" : doseB(id)}</b><small>${n} × ${x.light ? e.max : e.min + "–" + e.max}${e.unit === "s" ? " s" : ""}</small></span></button></li>` };
  let n = 0, last = ""; const cid = cdId(), list = P_.L.map(x => { const bk = x.rap ? "Rappel du jour" : blockOf(sid, x.id), h = bk !== last ? `<li class="bk7${x.rap ? " rp" : ""}">${bk}</li>` : ""; last = bk; const ci = core.indexOf(x.id); return h + row(x, ++n, x.rap || ci < 0 ? "" : sid + ":" + ci) }).join("");
  const seg = (k, L, cur) => `<div class="seg9" role="group" aria-label="${k === "forme" ? "Ta forme aujourd’hui" : "Ton temps aujourd’hui"}">${L.map(([v, l]) => `<button data-${k}="${v}" class="${v === cur ? "on" : ""}" aria-pressed="${v === cur}">${l}</button>`).join("")}</div>`, fv = favOf();
  return `<section class="hero9">${film(hero, "hero")}<header class="hd9"><span class="lg7">${markSvg()}<b>TRACÉ</b></span><button class="phc7" data-plan><i></i>${PH.deload ? "Semaine allégée" : `Phase ${PH.i + 1}, ${PH.n}`}</button></header>
   <div class="ttl9"><p>${dt.charAt(0).toUpperCase() + dt.slice(1)}${wk ? `, ${wk} séance${wk > 1 ? "s" : ""} cette semaine` : ""}</p><h1>${se.name}</h1></div></section>
  <div class="sid7" role="group" aria-label="Choisir la séance">${SIDS.map(k => `<button data-pick="${k}" class="${k === sid ? "on" : ""}${done.has(k) ? " ok" : ""}" style="${sv(k)}" aria-pressed="${k === sid}" aria-label="${SESS[k].name}${done.has(k) ? ", faite cette semaine" : ""}"><b>${SESS[k].t1}</b><span>${SESS[k].t2}</span>${done.has(k) ? `<i></i>` : ""}</button>`).join("")}</div>
  ${going ? "" : `<div class="day9">${seg("forme", [[-1, "Fatigué"], [0, "Normal"], [1, "En feu"]], f)}${seg("temps", [[60, "1 h"], [75, "1 h 15"], [90, "1 h 30"]], S.temps)}</div>`}
  <div class="cta9"><button class="go go7" data-start="${sid}">${going ? "Reprendre la séance" : "Démarrer la séance"}</button><button class="mus9${P.state().playing ? " on" : ""}" data-mgo aria-label="Lancer ma musique : ${esc(fv.n)}">${NOTE}</button></div>
  <p class="meta7">${P_.L.length} exercices, puis ${S.cmode === "esc" ? "l’escalier" : "le tapis"} ${P_.cardio} min. Fini vers ${clockAt(P_.min)}.</p>
  ${why.length && !going ? `<section class="why9"><h2>Adapté à toi aujourd’hui</h2><ul>${why.slice(0, 3).map(whyRow).join("")}</ul></section>` : ""}
  ${backupBanner()}
  <h2 class="sec7">Au programme</h2><p class="goal8" style="margin:6px 2px 0">${se.goal}</p>
  <ol class="list7">${list}<li class="bk7">Cardio</li>${row({ id: cid, n: 1 }, ++n, "").replace(/<small>1 × [^<]*<\/small>/, `<small>${doseS(cid)}</small>`).replace(/<b class="num">[^<]*<\/b>/, `<b class="num">${P_.cardio} min</b>`)}</ol>
  <button class="club8" data-view="club"><span><b>Mes machines</b><small>Coche celles de ta salle : les séances s’adaptent.</small></span>${CHV(1)}</button>`;
}

function ladder(it) {
  const ex = EX[it.id], st = S.ex[it.id] || {}, n = it.sets.length; if (it.light || (!ex.inc && ex.unit !== "s" && !ex.max)) return "";
  const k = stepOf(it.id), w = num(it.sets[0].w), nxt = ex.assist ? Math.max(0, w - k) : w + k, u = ex.unit === "s" ? " s" : "";
  const bars = it.sets.map((z, j) => { const r = z.done ? num(z.r) : (st.last && st.last[j] != null ? st.last[j] : 0), f = Math.min(1, r / ex.max); return `<i class="${z.done ? "dn" : ""}${r >= ex.max ? " top" : ""}"><u style="width:${(f * 100).toFixed(0)}%"></u></i>` }).join("");
  const txt = !ex.inc ? `Vise ${ex.max}${u || " reps"} à chaque série.` : ex.assist ? (w === 0 ? `Sans aide : vise ${ex.max} reps à chaque série.` : `${n} × ${ex.max} reps et l’aide descend à <b>${fmtN(nxt)} kg</b>.`) : `${n} × ${ex.max} reps et tu passes à <b>${fmtN(nxt)} kg</b>.`;
  return `<div class="lad7"><div class="ladh"><span>Pour progresser</span><em>${ex.min} à ${ex.max}${u}</em></div><div class="ladb">${bars}</div><p>${txt}</p></div>`;
}
// l'effort à mettre dans la série : c'est lui qui fait pousser le muscle
function effTxt(it, j, c) {
  const ex = EX[it.id], last = j === it.sets.length - 1; if (ex.unit === "s") return "Tiens jusqu’à ce que tes doigts lâchent.";
  if (it.id === "neg-pullup") return "5 secondes par descente. Si ça s’accélère, arrête la série.";
  if (c.deload || c.forme < 0) return "Facile aujourd’hui : garde 3 reps en réserve."; if (it.light) return "Plus léger, plus de reps : cherche la brûlure, garde 1\u00a0ou\u00a02 reps.";
  if (!lastOf(it.id)) return "Première fois : arrête-toi quand il t’en reste 2\u00a0ou\u00a03."; return last ? (isComp(it.id) ? "Dernière série : garde 1 rep en réserve, pas plus." : "Dernière série : va jusqu’à la dernière rep propre.") : "Arrête-toi quand il t’en reste 1\u00a0ou\u00a02.";
}
// série « à fond » : la dernière des isolations sur machine, une fois que tu connais l'exercice
const isBurn = (it, j, c) => EX[it.id].burn && !c.deload && !it.light && !(c.forme < 0) && j === it.sets.length - 1 && !!lastOf(it.id);
function burnTxt(it, j) { const w = num(it.sets[j].w), k = stepOf(it.id), low = Math.max(k, Math.floor(w * .7 / k) * k); return `<div class="burn8"><b>Dernière série, à fond</b><span>Va jusqu’à ne plus pouvoir. Sans te lever, passe à ${fmtN(low)} kg et continue jusqu’au bout. Note les reps de la première partie.</span></div>` }
// temps qu'il reste, d'après les séries pas encore faites
function leftMin(c) { let s = 0; c.items.forEach(it => { if (it.cardio) { if (!it.cardio.done) s += it.cardio.min * 60; return } const e = EX[it.id], n = it.sets.filter(z => !z.done).length; if (n) s += 30 + n * (e.rest + (e.unit === "s" ? e.max : 40) * (e.uni ? 2 : 1)) }); return Math.round(s / 60) }

function workout() {
  const c = S.cur, se = SESS[c.sid], n = c.items.length;
  if (!(c.open >= 0 && c.open < n)) { const k = c.items.findIndex(x => !isDone(x)); c.open = k < 0 ? n - 1 : k }
  const i = c.open, it = c.items[i], ex = EX[it.id], cd = !!it.cardio, stt = S.ex[it.id], esq = cd && it.cardio.mode === "esc", xv = esq ? EX.stairs : ex;
  const nxt = c.items.findIndex((x, k) => k > i && !isDone(x)), nxt2 = nxt >= 0 ? nxt : c.items.findIndex((x, k) => k !== i && !isDone(x));
  const nm = k => c.items[k].cardio ? (c.items[k].cardio.mode === "esc" ? "Escalier" : "Tapis incliné") : EX[c.items[k].id].n;
  const nextBtn = nxt2 >= 0 ? `<button class="go go7" data-go="${nxt2}">Suivant : ${nm(nxt2)}</button>` : `<button class="go go7" data-finish>Terminer la séance</button>`;
  const anyDone = c.items.some(x => x.cardio ? x.cardio.done : x.sets.some(s => s.done)), pl = P.state().playing, six = sessEx(c.sid).indexOf(it.id), lm = leftMin(c);
  const bar = (main, mid) => `<div class="bar8"><div class="in8">${main}<div class="bnav8"><button data-go="${Math.max(0, i - 1)}" ${i ? "" : "disabled"} aria-label="Exercice précédent">${CHV(-1)}</button>${mid}<button data-go="${Math.min(n - 1, i + 1)}" ${i < n - 1 ? "" : "disabled"} aria-label="Exercice suivant">${CHV(1)}</button></div></div></div>`;
  let h = `<section class="wk9">${film(xv.id, "work")}<img class="myc8" alt="Ta photo de la machine" data-myph="${xv.id}">
   <div class="ov9"><div class="seg7" role="group" aria-label="Exercices de la séance">${c.items.map((x, k) => `<button data-go="${k}" class="${k === i ? "on" : ""}${isDone(x) ? " ok" : ""}" aria-label="${esc(EX[x.id].n)}${isDone(x) ? ", fait" : ""}"></button>`).join("")}</div>
   <header class="wh8"><button class="ib7" data-view="home" aria-label="Retour à l’accueil, la séance reste ouverte">${CHV(-1)}</button><button class="wt8" data-wmenu aria-label="Voir toute la séance"><b>${se.name}</b><small>${i + 1} sur ${n}${lm > 0 ? `, fini vers ${clockAt(lm)}` : ""}</small></button><span class="clk7 num" id="elapsed">${mmss((Date.now() - c.start) / 1000)}</span><button class="ib7${pl ? " on" : ""}" data-musq aria-label="Musique">${NOTE}</button></header></div>
   <div class="ttl9 sm"><p><span class="tag9">${esc(xv.m)}</span>${it.rap ? `<span class="tag9 rp">Rappel</span>` : ""}</p><h1 class="ex7">${xv.n}</h1></div>
   <button class="see8" data-ex="${xv.id}" data-ctx="${esq || six < 0 ? "" : c.sid + ":" + six}" aria-label="Fiche de l’exercice">Fiche</button></section>
  ${xv.cue ? `<p class="cue9">${xv.cue}</p>` : ""}`;
  if (cd) {
    const k = it.cardio, F = esq ? [["min", "Minutes"], ["niv", "Niveau"]] : [["min", "Minutes"], ["pente", "Pente %"], ["vit", "km/h"]];
    return h + `<div class="cm7" role="group" aria-label="Choix du cardio"><button data-cmode="${i}:tapis" class="${esq ? "" : "on"}" aria-pressed="${!esq}">Tapis incliné</button><button data-cmode="${i}:esc" class="${esq ? "on" : ""}" aria-pressed="${esq}">Escalier</button></div>
    <section class="pad7"><div class="cg7${esq ? " two" : ""}">${F.map(([f, l]) => `<label><span>${l}</span><div class="stp7"><button data-cd="${i}:${f}:-1" aria-label="Moins">−</button><input class="num" inputmode="decimal" data-cdi="${i}:${f}" value="${fmtN(k[f])}" aria-label="${l}"><button data-cd="${i}:${f}:1" aria-label="Plus">+</button></div></label>`).join("")}</div></section>
    ${k.done ? `<div class="end7"><p>C’était comment ?</p><div class="feel">${feelBtns(it, i)}</div></div>${nxt2 >= 0 ? `<button class="warm7" data-finish>Terminer la séance maintenant</button>` : ""}` : `<p class="set8">${esq ? "Mains posées sur les rampes, sans t’y pendre." : "Marche sans te tenir aux barres."} Essoufflé, mais capable de parler.</p>`}
    ${bar(k.done ? nextBtn : `<button class="go go7" data-cdgo="${i}">Lancer le chrono, ${k.min} min</button>`, k.done ? `<button data-cddone="${i}">Annuler</button>` : `<button data-cddone="${i}">${esq ? "Escalier fait" : "Tapis fait"}</button>`)}`;
  }
  const j = it.sets.findIndex(s => !s.done), cur = j >= 0 ? it.sets[j] : null, lo = lastOf(it.id), un = unitL(ex), burn = cur && isBurn(it, j, c);
  const sets = `<div class="sets7">${it.sets.map((s, k) => `<button data-done="${i}:${k}" class="${s.done ? "dn" : k === j ? "cur" : ""}" ${s.done || k === j ? "" : "disabled"} aria-label="Série ${k + 1}${s.done ? ", faite : touche pour annuler" : ""}"><span class="num">${s.done ? (ex.inc ? fmtN(s.w) + "×" : "") + num(s.r) + (ex.unit === "s" ? " s" : "") : k + 1}</span></button>`).join("")}</div>`;
  if (cur) h += `<section class="pad7">${sets}<div class="padg7${ex.inc ? "" : " one"}">${ex.inc ? `<div class="fld7"><span>${ex.assist ? "Aide (kg)" : ex.uni ? "Charge par bras (kg)" : "Charge (kg)"}</span><div class="stp7"><button data-w="${i}:${j}:-1" aria-label="Moins">−</button><input class="num" inputmode="decimal" data-wi="${i}:${j}" value="${fmtN(cur.w)}"${fmtN(cur.w).length > 3 ? ` data-l="${fmtN(cur.w).length}"` : ""} aria-label="${ex.assist ? "Aide" : "Charge"} en kg"><button data-w="${i}:${j}:1" aria-label="Plus">+</button></div></div>` : ""}
   <div class="fld7"><span>${ex.unit === "s" ? "Secondes" : it.id === "neg-pullup" ? "Descentes de 5 s" : "Répétitions"}, ${it.light ? "vise " + ex.max : ex.min + " à " + ex.max}</span><div class="stp7"><button data-r="${i}:${j}:-1" aria-label="Moins">−</button><input class="num" inputmode="numeric" data-ri="${i}:${j}" value="${num(cur.r)}" aria-label="${un}"><button data-r="${i}:${j}:1" aria-label="Plus">+</button></div></div></div>${burn ? "" : `<p class="eff9">${effTxt(it, j, c)}</p>`}</section>${burn ? burnTxt(it, j) : ""}`;
  else h += `<section class="pad7">${sets}</section><div class="end7"><p>Exercice terminé. C’était comment ?</p><div class="feel">${feelBtns(it, i)}</div></div>`;
  h += `<div class="set8">${lo ? "" : `<p><b>La trouver</b>${ex.see || ""}</p>`}<p><b>La régler</b>${ex.set}</p></div>
  ${lo ? `<p class="last7">Dernière fois : ${lo.s.map(p => setTxt(ex, p)).join(", ")}</p>` : !ex.inc ? "" : `<p class="tip7">Première fois : la charge est une estimation. Après ta 1re série, l’appli la corrige si c’est trop facile ou trop dur.</p>`}${stt && stt.msg && lo && !it.light ? `<p class="tip7">${esc(stt.msg)}</p>` : ""}
  ${ladder(it)}
  ${anyDone ? (nxt2 >= 0 ? `<button class="warm7" data-finish>Terminer la séance maintenant</button>` : "") : `<button class="warm7" data-guide="warm">Échauffement guidé, ${gMin("warm")} min</button>`}`;
  const hold = ex.unit === "s" && cur;
  return h + bar(cur ? (hold ? `<div class="two8"><button class="go go7" data-hold="${i}:${j}">Chrono ${num(cur.r)} s</button><button class="go go7 sec" data-done="${i}:${j}">Fait</button></div>` : `<button class="go go7 done7" data-done="${i}:${j}">Série ${j + 1} faite</button>`) : nextBtn, `<button data-chg="${i}">Changer d’exercice</button>`);
}

// changer d'exercice : prise, introuvable, pas pour toi, ou au choix
function chgDlg(i) {
  const c = S.cur, it = c && c.items[i]; if (!it || it.cardio) return; const id = it.id, ex = EX[id], used = new Set(c.items.map(x => x.id)), a = altFor(id, used), left = c.items.some((x, k) => k !== i && !x.cardio && !isDone(x)), fresh = !it.sets.some(s => s.done);
  const L = [...new Set([...(ALT[id] || []), ...Object.keys(EX).filter(k => EX[k].type !== "cardio" && EX[k].mp && EX[k].mp.some(m => ex.mp.includes(m)))])].filter(k => k !== id && !used.has(k) && !S.club[k]).slice(0, 6);
  ask(`<h2>${ex.n}</h2><div class="chg8">${left && fresh ? `<button data-later="${i}"><b>La machine est prise</b><small>Je la fais plus tard dans la séance</small></button>` : ""}
  <button data-nocl="${id}:no"><b>Je ne la trouve pas</b><small>${a ? `Remplacée par : ${EX[a].n}, dans toutes les séances` : "Retirée de cette séance"}</small></button>
  <button data-nocl="${id}:fear"><b>Elle ne me va pas</b><small>${a ? `Même remplacement, pour de bon` : "Retirée de cette séance"}</small></button></div>
  ${L.length && fresh ? `<p class="mute" style="margin:14px 0 8px">Ou choisis toi-même, juste pour aujourd’hui :</p><div class="alts6">${L.map(k => `<button data-today="${i}:${k}"><img src="${TH(k)}" alt=""><span><b>${EX[k].n}</b><small>${esc(EX[k].m)}</small></span></button>`).join("")}</div>` : ""}`, [["Garder cet exercice", "", () => { }]]);
}
function noClub(id, why) {
  S.club[id] = why; const c = S.cur, msg = [], begun = c && c.items.some(it => it.id === id && !it.cardio && it.sets.some(s => s.done)); if (c) for (let k = c.items.length - 1; k >= 0; k--) { const it = c.items[k]; if (it.cardio || it.id !== id || it.sets.some(s => s.done)) continue; const a = altFor(id, new Set(c.items.map(x => x.id))); if (a) { c.items[k] = mkItem(a, c.deload); msg.push(EX[a].n) } else { c.items.splice(k, 1); if (c.open >= c.items.length) c.open = c.items.length - 1 } }
  addLog(`${EX[id].n} : ${why === "no" ? "pas dans ta salle" : "pas pour toi"}, remplacée.`); save(); render(); toast(`<span><small>${EX[id].n}</small><b>${msg.length ? "Remplacée par : " + msg[0] : begun ? "Remplacée dès la prochaine séance" : altFor(id, new Set()) ? "Remplacée dans tes séances" : "Pas d’équivalent : passe-la"}</b></span>`);
}
/* --- mes machines : ce qu'il y a dans ta salle --- */
const CLUBL = [["Zone machines", ["chest-press", "pec-deck", "rear-delt", "lat-pulldown", "seated-row", "assisted-pullup", "shoulder-press", "biceps-machine", "triceps-dip", "crunch-machine", "leg-press", "leg-ext", "leg-curl", "leg-curl-seated", "hack-squat", "calf-raise", "hip-add", "hip-abd"]], ["Poulies", ["hammer-rope", "overhead-tri", "triceps-rope", "cable-curl", "lat-raise", "rope-crunch"]], ["Zone poids libres", ["neg-pullup", "leg-raise", "larry-scott", "incline-press", "smith-squat"]]];
function clubV() {
  const inP = new Set(SIDS.flatMap(sessEx));
  return `<header class="wh8"><button class="ib7" data-view="home" aria-label="Retour">${CHV(-1)}</button><div class="wt8"><b>Mes machines</b><small>Basic-Fit Montargis</small></div></header>
  <p class="goal8" style="margin-top:16px">Fais un tour de la salle avec cette liste. Coupe ce qui n’y est pas ou ce qui ne te va pas : l’exercice est remplacé partout, tout de suite.</p>
  ${CLUBL.map(([t, L]) => `<h2 class="sec7">${t}</h2><ul class="list7 cl8">${L.map(id => { const e = EX[id], off = S.club[id]; return `<li class="${off ? "off" : ""}"><div class="row8"><button class="th7" data-ex="${id}" aria-label="Voir la fiche : ${esc(e.n)}"><img src="${TH(id)}" alt="" loading="lazy" data-myph="${id}"></button><span class="rt7"><b>${e.n}</b><small>${esc(e.m)}${off ? (off === "fear" ? ", pas pour toi" : ", absente") : inP.has(id) ? ", dans tes séances" : ""}</small></span><button class="swb8" data-clubt="${id}" role="switch" aria-checked="${!off}" aria-label="${esc(e.n)} dans ma salle"><i class="sw${off ? "" : " on"}"></i></button></div></li>` }).join("")}</ul>`).join("")}`;
}
/* --- musique : un appui, soit dans TRACÉ (radios), soit dans Brave (un seul long mix, qui ne s'arrête pas) --- */
const LONG = [
  { id: "rapus", n: "Rap US", d: "Eminem, 50 Cent, Tech N9ne", v: "F6GbthP2zrc", c: "#2f7bff" }, { id: "old", n: "Rap old school", d: "2Pac, Eminem, DMX, Lil Jon", v: "lWFzB5Qcpyk", c: "#8a5bff" },
  { id: "pac", n: "2Pac Sparta", d: "Mégamix, 1 h", v: "83UtE50lBOY", c: "#c0452b" }, { id: "phonk", n: "Phonk", d: "Kordhell, DVRST, 1 h", v: "TWfXwgwdyjE", c: "#e0263f" },
  { id: "gogg", n: "Goggins", d: "Discours, 1 h", v: "LeHfpam45zw", c: "#9aa3af" }, { id: "rock", n: "Rock énergie", d: "Hard rock, 1 h", v: "FQu4gOfg2pE", c: "#ff6a1a" },
  { id: "funk", n: "Good vibes", d: "Funk et nu disco, 2 h", v: "N0pMpMiCTls", c: "#ffb21f" }, { id: "zimmer", n: "Hans Zimmer", d: "Épique, 2 h", v: "GUDgc5_MJj0", c: "#4aa8d8" }
];
const longOf = id => LONG.find(x => x.id === id);
// ta musique = la dernière chose que tu as lancée ; le bouton ♪ la relance partout dans l'appli
function favOf() {
  const [k, id] = (S.music.fav || "").split(/:(.*)/); if (k === "live" && M.liveById(id)) { const x = M.liveById(id); return { k, id, n: x.n, d: "Radio en direct, dans TRACÉ", c: x.c } }
  if (k === "long" && longOf(id)) { const x = longOf(id); return { k, id, n: x.n, d: x.d + ", dans Brave", c: x.c, v: x.v } }
  if (k === "mix" || k === "pl") { const l = listOf(k, id); if (l && l.tr.length) return { k, id, n: l.n, d: `${l.tr.length} titres, dans Brave`, c: "#ff7038", v: l.tr[0].v } }
  const x = longOf("rapus"); return { k: "long", id: x.id, n: x.n, d: x.d + ", dans Brave", c: x.c, v: x.v };
}
function goLong(id) { const x = longOf(id); if (!x) return; if (P.state().playing) P.toggle(); S.music.fav = "long:" + id; S.music.src = "yt"; save(); openOut("https://m.youtube.com/watch?v=" + x.v); toast(`<b>${esc(x.n)}</b> se lance dans ${S.music.br !== false ? "Brave" : "ton navigateur"}.`) }
function goMusic() { const f = favOf(), st = P.state(); if (st.cur && st.playing) { P.toggle(); return } if (f.k === "live") { playStation(f.id); return } if (f.k === "long") goLong(f.id); else mPlay(f.k, f.id) }
const thumbY = v => `https://i.ytimg.com/vi/${v}/mqdefault.jpg`;
const longTile = x => `<button class="lg9" data-mlong="${x.id}" data-mclose style="--mc:${x.c}"><span class="cv9"><img src="${thumbY(x.v)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()"><i>${IC.play}</i></span><b>${esc(x.n)}</b><small>${esc(x.d)}</small></button>`;
const liveTiles = st => `<div class="mgr8">${QUICK.map(id => M.liveById(id)).filter(Boolean).map(x => `<button data-st="${x.id}" data-mclose class="${stOn(x.id, st) && st.playing ? "on" : ""}" style="--mc:${x.c}">${esc(x.n)}</button>`).join("")}</div>`;
function musDlg() {
  const st = P.state(), cur = st.cur && st.cur.k === "live" ? M.liveById(st.cur.st || S.music.st) || M.liveById(S.music.st) : null, f = favOf();
  ask(`<h2>Musique</h2>${st.cur ? `<button class="mnow8" data-ptog data-mclose><span>${st.playing ? IC.pause : IC.play}</span><span><b>${esc(cur ? cur.n : st.cur.t || "En cours")}</b><small>${st.playing ? "Touche pour mettre en pause" : "Touche pour reprendre"}</small></span></button>` : `<button class="mnow8" data-mgo data-mclose><span>${IC.play}</span><span><b>${esc(f.n)}</b><small>${esc(f.d)}</small></span></button>`}
  <p class="mute" style="margin:14px 0 8px">Dans TRACÉ, sans quitter ta séance</p>${liveTiles(st)}
  <p class="mute" style="margin:14px 0 8px">Dans Brave, un seul long mix</p><div class="rail lr9">${LONG.map(longTile).join("")}</div>`, [["Fermer", "", () => { }]]);
}
function wMenu() {
  const c = S.cur; if (!c) return;
  ask(`<h2>Ta séance</h2><ol class="wmenu">${c.items.map((x, k) => `<li><button data-go="${k}" class="${k === c.open ? "on" : ""}"><img src="${TH(x.id)}" alt=""><span>${EX[x.id].n}</span><em>${isDone(x) ? "✓" : x.cardio ? "" : x.sets.filter(s => s.done).length + "/" + x.sets.length}</em></button></li>`).join("")}</ol>`,
    [["Continuer", "pri", () => { }], ["Terminer la séance", "", () => finish(false)], ["Abandonner", "red", () => ask(`<h2>Abandonner la séance ?</h2><p class="mute">Les séries de cette séance ne seront pas enregistrées.</p>`, [["Continuer la séance", "pri", () => { }], ["Abandonner", "red", () => { S.cur = null; stopT(); save(); view = "home"; render() }]])]]);
}
/* tes photos de machines remplacent l'image de la machine partout */
const MPU = {};
async function myPhUrl(id) { if (id in MPU) return MPU[id]; const b = await IDB.get("m:" + id); MPU[id] = b ? URL.createObjectURL(b) : null; return MPU[id] }
function loadMyPh(root) { (root || document).querySelectorAll("img[data-myph]").forEach(async im => { const u = await myPhUrl(im.dataset.myph); if (u && im.isConnected) { im.src = u; im.classList.add("mine") } }) }

/* ===== v6 : fiche machine ===== */
let spSlow = false, spTab = "mv";
function exSheet(id, ctx) {
  const ex = EX[id], cd = ex.type === "cardio", [sid, ix] = (ctx || "").split(":"), i = +ix, okCtx = !!SESS[sid] && ix !== undefined && i >= 0 && i < SESS[sid].ex.length;
  const cur = okCtx ? sessEx(sid) : [], alts = !cd && okCtx ? Object.keys(EX).filter(k => k !== id && EX[k].type !== "cardio" && !cur.includes(k) && !S.club[k] && EX[k].mp.some(m => ex.mp.includes(m))) : [], orig = okCtx ? SESS[sid].ex[i] : null;
  const ser = cd ? [] : exSeries(id), hist = cd ? [] : S.hist.filter(h => h.ex.some(x => x.id === id)).slice(-5).reverse();
  const chips = [...ex.mp.map(m => `<span class="mc p"><i></i>${MUS[m] || m}</span>`), ...ex.ms.filter(m => !ex.mp.includes(m)).map(m => `<span class="mc s"><i></i>${MUS[m] || m}</span>`)].join("");
  return `<div class="stage6 stage9" id="stage" data-id="${id}">${film(id, "sheet")}<div class="v3" id="v3" aria-label="Animation 3D : ${esc(ex.n)}"></div><img class="st6mine" id="st6mine" alt="Ta machine au club" hidden>
   <button class="x6" data-close aria-label="Fermer"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
   <div class="st6tabs" id="st6tabs"><button data-shm="mv" class="on">Film</button><button data-shm="3d">3D</button><button data-shm="mine" id="shmine" hidden>Ta machine</button></div>
   <button class="st6slow${spSlow ? " on" : ""}" data-slow id="st6slow">${spSlow ? "Vitesse normale" : "Ralenti"}</button></div>
  <div class="sb6">
   <h2 class="t s6n">${ex.n}</h2><p class="lab7"><b>${esc(ex.m)}</b>${ex.zn ? `<span>${ex.zn}</span>` : ""}</p>
   <div class="mcs">${chips}</div>
   ${ex.cue ? `<p class="cueb8">${ex.cue}</p>` : ""}
   ${ex.see ? `<p class="find8"><b>La trouver</b>${ex.see}${ex.bf ? " Basic-Fit la montre sur son site." : ""}</p>` : ""}
   <div id="vid8">${ex.v ? `<button class="vid8b" data-vid="${ex.v}">${IC.play}<span><b>Voir la vraie machine</b><small>Vidéo tournée à Basic-Fit</small></span></button>` : cd ? "" : `<button class="vid8b" data-out="https://m.youtube.com/results?search_query=${encodeURIComponent("tuto " + ex.m.toLowerCase() + " basic fit")}">${IC.play}<span><b>Chercher une vidéo</b><small>S’ouvre dans Brave</small></span></button>`}</div>
   <ol class="how6"><li><span><b>Réglage</b>${ex.set}</span></li>${ex.how.slice(0, 3).map(x => `<li><span>${x}</span></li>`).join("")}</ol>
   ${ex.no && ex.no[0] ? `<p class="no6"><b>À éviter :</b> ${ex.no[0]}</p>` : ""}
   ${cd ? (id === "stairs" ? `<div class="chips6"><span>${S.ce.min} min</span><span>niveau ${S.ce.niv}</span><span>1 à 25</span></div>` : `<div class="chips6"><span>${S.cd.min} min</span><span>pente ${fmtN(S.cd.pente)} %</span><span>${fmtN(S.cd.vit)} km/h</span></div>`) : `${ex.inc ? `<div class="load6"><button data-sw="${id}:-1" aria-label="Moins">−</button><div><b>${fmtN(curW(id))} kg</b><small>${ex.assist ? "d’aide : plus d’aide = plus facile" : "à mettre sur la machine"}</small></div><button data-sw="${id}:1" aria-label="Plus">+</button></div><div class="stp6"><span>Les poids de ta machine montent de</span><div>${[1, 2.5, 5].map(v => `<button data-step="${id}:${v}" class="${stepOf(id) === v ? "on" : ""}" aria-pressed="${stepOf(id) === v}">${fmtN(v)} kg</button>`).join("")}</div></div>` : ""}<p class="dose6">${nS(ex)} séries de ${ex.min} à ${ex.max} ${unitL(ex)} · repos ${fmtRest(ex.rest)}</p>`}
   <div id="myph6"></div>
   ${!cd && okCtx ? `<details class="d6"><summary>Remplacer cet exercice</summary><div class="chg8"><button data-nocl="${id}:no"><b>Elle n’est pas dans ma salle</b><small>Je te mets l’équivalent partout</small></button><button data-nocl="${id}:fear"><b>Elle ne me va pas</b><small>Même chose, elle ne revient plus</small></button></div>${alts.length ? `<div class="alts6">${alts.map(k => `<button data-swap="${sid}:${i}:${k}"><img src="${TH(k)}" alt=""><span><b>${EX[k].n}</b><small>${esc(EX[k].m)}</small></span><em>Choisir</em></button>`).join("")}</div>` : ""}${orig !== id ? `<button class="lnk" data-swap="${sid}:${i}:${orig}">Revenir à : ${EX[orig].n}</button>` : ""}</details>` : ""}
   ${cd ? "" : `<details class="d6"${ser.length ? "" : " hidden"}><summary>Ton historique</summary>${ser.length > 1 ? `<div class="fig" style="height:120px"><svg id="chx"></svg></div>` : ""}${hist.map(h => `<div class="hrow"><span>${fmtD(h.d)}</span><span>${h.ex.find(x => x.id === id).s.map(p => setTxt(ex, p)).join(" · ")}</span></div>`).join("")}</details>`}
  </div>`;
}
function renderSheet(first) {
  const id = exOpen; if (!id) return; const st0 = $("#stage"), keep3 = !first && st0 && st0.dataset.id === id;
  if (sp && !keep3) { sp.stop(); sp = null }
  const keep = $("#sheet").scrollTop; $("#sheetc").innerHTML = exSheet(id, exCtx); if (!first) $("#sheet").scrollTop = keep;
  if (keep3) $("#stage").replaceWith(st0); else spTab = "mv"; films($("#sheet"));
  const ser = exSeries(id); if (ser.length > 1 && $("#chx")) { CH.chx = ser; const s = $("#chx"); ro.observe(s); drawChart("chx") }
  showMyPhoto6(id);
}
function open3D(id) { const ex = EX[id], box = $("#v3"); if (!box || sp) return; mount3D(box, id, ex.mp, ex.ms, null, c => { if (exOpen !== id) { c.stop(); return } if (sp) sp.stop(); sp = c; c.setSpeed(spSlow ? .45 : 1) }) }
async function showMyPhoto6(id) {
  const el = $("#myph6"); if (!el || exOpen !== id) return; const u = await myPhUrl(id); if (exOpen !== id) return;
  const tabs = $("#shmine"), mine = $("#st6mine");
  if (u) { if (mine) mine.src = u; if (tabs) tabs.hidden = false; el.innerHTML = `<div class="mp6"><span>Ta photo de cette machine s’affiche aussi dans ta séance.</span><button class="lnk" data-mph="${id}">Changer</button><button class="lnk red" data-mphdel="${id}">Supprimer</button></div>` }
  else { if (tabs) tabs.hidden = true; el.innerHTML = EX[id].type === "cardio" ? "" : `<button class="cam6" data-mph="${id}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg><span><b>Photographie ta machine au club</b><small>La prochaine fois, tu verras ta vraie machine dans la séance.</small></span></button>` }
}

function doneV() {
  const e = lastDone; if (!e) { view = "home"; return home() }
  const ent = e.ent, prev = [...S.hist].reverse().find(h => h !== ent && h.sid === ent.sid && !h.deload), v = volOf(ent), pv = prev ? volOf(prev) : 0, dv = pv ? Math.round((v / pv - 1) * 100) : null;
  return `<div class="done-h"><span class="big">✓</span><h1 class="t" style="margin-top:16px">${esc(sNm(ent.sid))} validée</h1><p class="mute">${fmtD(ent.d)}</p></div>
  <div class="stats"><div><b>${ent.dur} min</b><span>durée</span></div><div><b>${fmtK(v)}</b><span>volume soulevé${dv != null ? ` · <span class="${dv >= 0 ? "up" : ""}">${dv >= 0 ? "+" : "−"}${Math.abs(dv)} %</span>` : ""}</span></div><div><b>${ent.ex.reduce((a, x) => a + x.s.length, 0)}</b><span>séries</span></div><div><b>${e.prs.length}</b><span>record${e.prs.length > 1 ? "s" : ""}</span></div></div>
  ${e.xp ? (() => { const a = level(e.xp[0]), b = level(e.xp[1]), up = b.L > a.L; return `<section class="cardc xpc${up ? " lvup" : ""}"><div class="lvh"><span class="md on${up ? " big" : ""}">${b.L}</span><div><p class="kick">${up ? "Niveau supérieur" : "Niveau " + b.L + ", " + b.rank}</p><h2 class="t">+${fmtXP(e.xp[1] - e.xp[0])} XP</h2>${up ? `<p class="mute" style="margin:2px 0 0">Niveau ${b.L} atteint${b.rank !== a.rank ? ` · nouveau rang : <b>${b.rank}</b>` : ""}</p>` : ""}</div></div><div class="meter"><i style="width:${(b.cur / b.need * 100).toFixed(1)}%"></i></div><div class="ml"><span>${fmtXP(b.cur)} / ${fmtXP(b.need)} XP</span><span>niveau ${b.L + 1} dans ${fmtXP(b.need - b.cur)} XP</span></div></section>` })() : ""}
  ${e.prs.length ? `<section class="cardc"><h2 class="gt">Records battus</h2><ul class="sum">${e.prs.map(n => `<li><span>${esc(n)}</span><span class="up">nouveau record</span></li>`).join("")}</ul></section>` : ""}
  <section class="cardc"><h2>La prochaine fois</h2><ul class="sum">${e.next.map(([n, t, up]) => `<li><span>${esc(n)}</span><span class="${up ? "up" : ""}">${esc(t)}</span></li>`).join("")}</ul></section>
  ${e.nb && e.nb.length ? `<section class="cardc nbd"><h2 class="gt">Nouveau${e.nb.length > 1 ? "x" : ""} badge${e.nb.length > 1 ? "s" : ""}</h2><div class="bdg">${e.nb.map(b => `<button data-bd="${b[0]}" class="on"><span class="md on">${esc(b[2])}</span><small>${esc(b[1])}</small></button>`).join("")}</div></section>` : ""}
  <section class="cardc"><h2>${ent.cardio && ent.cardio.mode === "esc" ? "Escalier" : "Tapis incliné"}</h2><p>${ent.cardio && ent.cardio.done ? (ent.cardio.mode === "esc" ? `Fait : ${ent.cardio.min} min, niveau ${ent.cardio.niv}.` : `Fait : ${ent.cardio.min} min, pente ${fmtN(ent.cardio.pente)} %, ${fmtN(ent.cardio.vit)} km/h.`) : "Pas fait cette fois. La prochaine fois, garde 20 min pour lui."}</p></section>
  <div class="gbtns one">${gBtn("stretch", "maintenant, muscles chauds")}</div>
  ${backupBanner()}
  <button class="go" data-view="home">Terminer</button>`;
}


/* --- corps : la sèche se lit ici --- */
const fmtW = v => v == null ? "–" : fmtN(Math.round(v * 10) / 10);
function bodySeries(days) {
  const t0 = Date.now() - days * DAY, raw = S.bw.filter(x => x.d >= t0), pts = raw.map(x => ({ t: x.d, v: x.kg }));
  const sm = []; for (let t = Math.max(t0, raw.length ? raw[0].d : t0); t <= Date.now() + 1; t += DAY) { const v = avg7(S.bw, "kg", t); if (v != null) sm.push({ t, v }) }
  return { pts, sm };
}
// graphique temporel : pesées en points, poids lissé en trait
function drawBody(id) {
  const s = document.getElementById(id), d = CH[id]; if (!s || !d) return; const W = s.clientWidth, H = s.clientHeight; if (!W) return;
  const all = [...d.pts, ...d.sm]; if (!all.length) { s.innerHTML = ""; return }
  const t0 = Math.min(...all.map(q => q.t)), t1 = Math.max(Date.now(), ...all.map(q => q.t)), vs = all.map(q => q.v), lo = Math.min(...vs), hi = Math.max(...vs), pad = Math.max(.4, (hi - lo) * .18), y0 = lo - pad, y1 = hi + pad;
  const X = t => 34 + (t - t0) / Math.max(DAY, t1 - t0) * (W - 46), Y = v => 10 + (1 - (v - y0) / (y1 - y0)) * (H - 30);
  const line = d.sm.map(q => X(q.t).toFixed(1) + "," + Y(q.v).toFixed(1)).join(" ");
  const ticks = [lo, hi].map(v => `<text x="0" y="${(Y(v) + 4).toFixed(1)}" class="ax">${fmtW(v)}</text><line x1="30" x2="${W}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="gl"/>`).join("");
  const dates = [t0, t1].map((t, i) => `<text x="${i ? W - 4 : 34}" y="${H - 6}" text-anchor="${i ? "end" : "start"}" class="ax">${new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</text>`).join("");
  s.innerHTML = `${ticks}${dates}${d.pts.map(q => `<circle cx="${X(q.t).toFixed(1)}" cy="${Y(q.v).toFixed(1)}" r="3" class="pt"/>`).join("")}${d.sm.length > 1 ? `<polyline points="${line}" class="sm"/>` : ""}${d.sm.length ? `<circle cx="${X(d.sm[d.sm.length - 1].t).toFixed(1)}" cy="${Y(d.sm[d.sm.length - 1].v).toFixed(1)}" r="5.5" class="now"/>` : ""}`;
}
function bodyTab() {
  const bs = bodyStatus(), cur = avg7(S.bw, "kg"), last = S.bw[S.bw.length - 1], ser = bodySeries(60);
  CH.chb = ser; CHD.chb = drawBody;
  const wl = S.waist[S.waist.length - 1], w0 = S.waist[0], wr = bs.w, today = last && dkey(last.d) === dkey(Date.now());
  const wTxt = wr ? `${sgn(wr.perWeek)} cm/sem` : w0 && wl && wl !== w0 ? `${sgn(wl.cm - w0.cm)} cm depuis le ${fmtD(w0.d)}` : "1 mesure par semaine";
  const lastPic = S.pics[S.pics.length - 1], picAgo = lastPic ? Math.floor((Date.now() - lastPic.d) / DAY) : null;
  const due = [!today && "pesée du jour", (!wl || Date.now() - wl.d > 6 * DAY) && "tour de taille de la semaine", (picAgo == null || picAgo >= 28) && "photo du mois"].filter(Boolean);
  return `<section class="bodyh ${bs.k}">
    <p class="bh-l">Poids lissé sur 7 jours</p>
    <div class="bh-n"><b class="num">${fmtW(cur)}</b><span>kg</span>${bs.r ? `<em class="trend ${bs.k}">${bs.r.perWeek <= 0 ? "↘" : "↗"} ${sgn(bs.r.perWeek)} kg/sem</em>` : ""}</div>
    <p class="bh-s"><b>${esc(bs.t)}.</b> ${esc(bs.d)}</p>
    ${S.bw.length ? `<div class="fig bfig"><svg id="chb" role="img" aria-label="Évolution du poids"></svg></div><p class="bh-k"><i class="kd pt"></i>pesées<i class="kd sm"></i>moyenne 7 jours</p>` : ""}
    <div class="bh-a"><button class="go" data-bwadd>${today ? "Corriger la pesée du jour" : "Me peser"}</button></div>
  </section>
  ${due.length ? `<p class="todo">À faire : ${due.join(", ")}.</p>` : ""}
  <section class="cardc tw"><div class="twr"><div><h2>Tour de taille</h2><p class="mute">Au nombril, ventre relâché, le lundi matin.</p></div><div class="twn"><b class="num">${wl ? fmtW(wl.cm) : "–"}</b><span>cm</span></div></div>
    ${S.waist.length > 1 ? (() => { CH.cht = S.waist.slice(-12).map(x => ({ v: x.cm })); return `<div class="fig" style="height:84px"><svg id="cht" role="img" aria-label="Évolution du tour de taille"></svg></div>` })() : ""}
    <div class="twb"><span class="${wr && wr.perWeek < 0 ? "up" : ""}">${wTxt}</span><button class="btn sec" data-wadd>Mesurer</button></div></section>
  ${(() => { const L = S.arm, l = L[L.length - 1], a = L[0]; return `<section class="cardc tw"><div class="twr"><div><h2>Tour de bras</h2><p class="mute">Bras contracté, au plus gros du biceps, une fois par mois.</p></div><div class="twn"><b class="num">${l ? fmtW(l.cm) : "–"}</b><span>cm</span></div></div><div class="twb"><span class="${l && a && l.cm > a.cm ? "up" : ""}">${l && a && l !== a ? `${sgn(l.cm - a.cm)} cm depuis le ${fmtD(a.d)}` : "Première mesure : ton point de départ"}</span><button class="btn sec" data-armadd>Mesurer</button></div></section>` })()}
  ${picsCard()}
  <details class="cardc meas"><summary><h2>Toutes les mesures</h2><span>${S.bw.length + S.waist.length + S.arm.length}</span></summary>
    <div class="prl">${[...S.bw.map(x => ["bw", x, `${fmtW(x.kg)} kg`]), ...S.waist.map(x => ["w", x, `${fmtW(x.cm)} cm de taille`]), ...S.arm.map(x => ["arm", x, `${fmtW(x.cm)} cm de bras`])].sort((a, b) => b[1].d - a[1].d).slice(0, 40).map(([k, x, t]) => `<div><span>${t}<small>${fmtD(x.d)}</small></span><button class="lnk" data-mdel="${k}:${x.d}" aria-label="Supprimer la mesure du ${fmtD(x.d)}">Supprimer</button></div>`).join("") || `<p class="mute">Aucune mesure.</p>`}</div></details>`;
}
// saisie au pouce : grand chiffre, − / +, valeur précédente proposée
function measureDlg(kind) {
  const bw = kind === "bw", arm = kind === "arm", list = bw ? S.bw : arm ? S.arm : S.waist, key = bw ? "kg" : "cm", st = bw ? .1 : arm ? .2 : .5, last = list[list.length - 1], v0 = last ? last[key] : bw ? (S.prof.kg || 73) : arm ? 32 : 82, NM = bw ? "Pesée" : arm ? "Tour de bras" : "Tour de taille";
  ask(`<h2>${bw ? "Ta pesée" : arm ? "Ton tour de bras" : "Ton tour de taille"}</h2><p class="mute">${bw ? "Le matin, à jeun, après les toilettes." : arm ? "Bras plié et contracté, mètre ruban au plus gros, avant l’entraînement." : "Mètre ruban au nombril, ventre relâché, sans serrer."}</p>
    <div class="mstep"><button data-mst2="-${st}" aria-label="Moins ${fmtN(st)}">−</button><input id="mval" inputmode="decimal" value="${fmtN(v0)}" aria-label="${NM} en ${key}"><span>${key}</span><button data-mst2="${st}" aria-label="Plus ${fmtN(st)}">+</button></div>`,
    [["Enregistrer", "pri", () => {
      const v = parseFloat(($("#mval").value || "").replace(",", ".")); if (!(bw ? v > 30 && v < 250 : arm ? v > 15 && v < 70 : v > 40 && v < 200)) return;
      const r = Math.round(v * 10) / 10, now = Date.now(), i = list.findIndex(x => dkey(x.d) === dkey(now));
      if (i >= 0) list[i] = { d: now, [key]: r }; else list.push({ d: now, [key]: r });
      list.sort((a, b) => a.d - b.d); if (bw) S.prof.kg = Math.round(avg7(S.bw, "kg") * 10) / 10;
      autoAdapt(); save(); bump(); render(); toast(`<span><small>${NM} enregistré${bw ? "e" : ""}</small><b>${fmtN(r)} ${key}</b></span>`);
    }], ["Annuler", "", () => { }]]);
}
/* --- progrès --- */
const CH = {}, CHD = {};
const ro = new ResizeObserver(() => { for (const id in CH) (CHD[id] || drawChart)(id) });
function drawChart(id) { const s = document.getElementById(id), d = CH[id]; if (!s || !d) return; const W = s.clientWidth, H = s.clientHeight; if (!W || !d.length) { s.innerHTML = ""; return } const vs = d.map(q => q.v), lo = Math.min(...vs), hi = Math.max(...vs), pad = (hi - lo) || Math.max(1, Math.abs(hi) * .1), y0 = lo - pad * .3, y1 = hi + pad * .3; const X = i => d.length < 2 ? W / 2 : 10 + i * (W - 20) / (d.length - 1), Y = v => 12 + (1 - (v - y0) / (y1 - y0)) * (H - 24); const pts = d.map((q, i) => X(i).toFixed(1) + "," + Y(q.v).toFixed(1)); s.innerHTML = `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4a24" stop-opacity=".35"/><stop offset="1" stop-color="#ff4a24" stop-opacity="0"/></linearGradient><linearGradient id="${id}l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff8a2e"/><stop offset="1" stop-color="#e5173c"/></linearGradient></defs>${d.length > 1 ? `<path d="M${pts[0]}L${pts.join("L")}L${X(d.length - 1).toFixed(1)},${H}L${X(0).toFixed(1)},${H}Z" fill="url(#${id}g)"/>` : ""}<polyline points="${pts.join(" ")}" fill="none" stroke="url(#${id}l)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${d.map((q, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(q.v).toFixed(1)}" r="${i === d.length - 1 ? 6 : 3.5}" fill="#ff4a24" stroke="var(--card)" stroke-width="2"/>`).join("")}` }
function bars(fn) { const m = monday(Date.now()), a = []; for (let i = 7; i >= 0; i--) { const s = new Date(m); s.setDate(s.getDate() - 7 * i); const st = s.getTime(), en = new Date(st); en.setDate(en.getDate() + 7); a.push({ s: st, ...fn(st, en.getTime()) }) } return `<div class="wb">${a.map(w => `<div><span class="col"><i class="${w.cls}" style="height:${w.h}%"></i></span><b>${w.n}</b><span>${new Date(w.s).toLocaleDateString("fr-FR", { day: "numeric", month: "numeric" })}</span></div>`).join("")}</div>` }
let chartEx = null;
function strength() { const ids = Object.keys(EX).filter(id => EX[id].type !== "cardio" && exSeries(id).length); if (!ids.length) return `<p class="mute">Ta courbe apparaîtra après ta première séance.</p>`; if (!chartEx || !ids.includes(chartEx)) chartEx = ids[0]; const ex = EX[chartEx], ser = exSeries(chartEx); CH.chs = ser; const f = ser[0], l = ser[ser.length - 1], pc = ex.assist || !f.v ? null : Math.round((l.v / f.v - 1) * 100); return `<select id="cx" aria-label="Choisir un exercice">${ids.map(id => `<option value="${id}"${id === chartEx ? " selected" : ""}>${EX[id].n}</option>`).join("")}</select><p class="mute" style="margin-top:8px">${ex.assist ? "Score : plus de reps avec moins d’aide." : ex.inc ? "Force estimée : la charge que tu pourrais soulever une fois." : "Ta meilleure série à chaque séance."}</p><div class="fig"><svg id="chs" role="img" aria-label="Évolution ${esc(ex.n)}"></svg></div><div class="kp"><span>Début (${fmtD(f.d)}) : <b>${setTxt(ex, f.top)}</b></span><span>Dernière : <b>${setTxt(ex, l.top)}</b>${pc != null && ser.length > 1 ? ` <b class="${pc > 0 ? "up" : ""}">(${pc > 0 ? "+" : ""}${pc} %)</b>` : ""}</span></div>` }
function bodyChart(list, key, unit, id) { const b = list.slice(-30); if (!b.length) return `<p class="mute" style="margin-top:10px">Aucune mesure pour l’instant.</p>`; CH[id] = b.map(x => ({ v: x[key] })); const l = b[b.length - 1], d = l[key] - list[0][key]; return `${b.length > 1 ? `<div class="fig" style="height:120px"><svg id="${id}"></svg></div>` : ""}<div class="kp"><span>${fmtD(list[0].d)} · ${fmtN(list[0][key])} ${unit}</span><span>${fmtD(l.d)} · <b>${fmtN(l[key])} ${unit}</b> (${d > 0 ? "+" : ""}${fmtN(d)})</span></div>` }
/* ================= sauvegardes automatiques ================= */
// 1) sur l'iPhone : un point de sauvegarde par jour, gardé 3 semaines (pour revenir en arrière)
let snapDbP = null, snapT = 0, snapLast = 0;
function snapDb() { return snapDbP || (snapDbP = new Promise((res, rej) => { const q = indexedDB.open("trace-snap", 1); q.onupgradeneeded = () => q.result.createObjectStore("s"); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error) })) }
async function snapList() { try { const db = await snapDb(); return await new Promise(res => { const out = [], c = db.transaction("s").objectStore("s").openCursor(); c.onsuccess = () => { const r = c.result; if (r) { out.push({ k: r.key, t: r.value.t, n: r.value.n }); r.continue() } else res(out.sort((a, b) => b.t - a.t)) }; c.onerror = () => res([]) }) } catch (e) { return [] } }
async function snapGet(k) { try { const db = await snapDb(); return await new Promise(res => { const q = db.transaction("s").objectStore("s").get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null) }) } catch (e) { return null } }
async function snapSave(key) {
  try {
    const db = await snapDb(); snapLast = Date.now();
    await new Promise(res => { const tx = db.transaction("s", "readwrite"); tx.objectStore("s").put({ t: Date.now(), n: S.hist.length, j: JSON.stringify(S) }, key || dkey(Date.now())); tx.oncomplete = res; tx.onerror = res; tx.onabort = res });
    const old = (await snapList()).filter(x => /^\d{4}-\d\d-\d\d$/.test(x.k)).slice(21);
    if (old.length) { const tx = db.transaction("s", "readwrite"); old.forEach(x => tx.objectStore("s").delete(x.k)) }
  } catch (e) { }
}
function snapLater() { if (!S.onb) return; clearTimeout(snapT); snapT = setTimeout(() => snapSave(), Date.now() - snapLast > 60e3 ? 2500 : 60e3) }
// 2) en ligne : un gist secret sur ton compte GitHub, mis à jour tout seul après chaque séance
const GH_KEY = "trace-gh", GH_FILE = "trace-sauvegarde.json", GH_DESC = "TRACÉ · sauvegarde automatique";
const ghGet = () => { try { const g = JSON.parse(localStorage.getItem(GH_KEY) || "null"); return g && typeof g.tok === "string" && g.tok ? g : null } catch (e) { return null } };
const ghSet = g => { try { g ? localStorage.setItem(GH_KEY, JSON.stringify(g)) : localStorage.removeItem(GH_KEY) } catch (e) { } };
async function ghApi(path, tok, opt = {}) {
  const r = await fetch("https://api.github.com" + path, { ...opt, cache: "no-store", headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + tok, ...(opt.body ? { "Content-Type": "application/json" } : {}) } });
  if (!r.ok) throw new Error(String(r.status)); return r.status === 204 ? null : r.json();
}
async function ghFind(tok) { for (let p = 1; p <= 5; p++) { const l = await ghApi(`/gists?per_page=100&page=${p}`, tok); const g = l.find(x => x.files && x.files[GH_FILE]); if (g) return g.id; if (l.length < 100) break } return null }
async function ghRead(g) { const r = await ghApi("/gists/" + g.id, g.tok), f = r.files && r.files[GH_FILE]; if (!f) return null; let txt = f.content; if (f.truncated && f.raw_url) txt = await (await fetch(f.raw_url, { cache: "no-store" })).text(); const o = JSON.parse(txt); return o && o.state ? o : null }
const ghErr = e => e && e.message === "401" ? "Ton jeton GitHub n’est plus valide : reconnecte-toi." : e && e.message === "403" ? "GitHub refuse l’accès : vérifie que le jeton a bien le droit « gist »." : "Pas de réseau : nouvel essai à la prochaine ouverture.";
let ghBusy = false, ghTry = 0, ghDraft = "", ghOpen = false;
async function ghBackup(manual, force) {
  const g = ghGet(); if (!g || ghBusy || !S.onb) return;
  if (!manual && (g.last && S.t <= g.last || (!force && Date.now() - ghTry < 10 * 60e3))) return;
  ghBusy = true; ghTry = Date.now();
  try {
    const files = { [GH_FILE]: { content: JSON.stringify({ app: "TRACÉ", v: 1, d: Date.now(), state: S }) } };
    let id = g.id || await ghFind(g.tok);
    if (id) { try { await ghApi("/gists/" + id, g.tok, { method: "PATCH", body: JSON.stringify({ description: GH_DESC, files }) }) } catch (e) { if (e.message === "404") id = null; else throw e } }
    if (!id) id = (await ghApi("/gists", g.tok, { method: "POST", body: JSON.stringify({ description: GH_DESC, public: false, files }) })).id;
    ghSet({ ...ghGet(), id, last: Date.now(), err: "" });
    if (manual) toast(`<span><small>Sauvegarde en ligne</small><b>C’est à l’abri sur GitHub</b></span>`);
  } catch (e) { const c = ghGet(); if (c) ghSet({ ...c, err: ghErr(e) }); if (manual) toast(`<span><small>Sauvegarde en ligne</small><b>${esc(ghErr(e))}</b></span>`) }
  ghBusy = false; if (view === "set") render();
}
async function ghConnect() {
  const el = $("#ghtok"), tok = ((el && el.value) || "").trim(); ghDraft = tok; ghOpen = true; if (!/^(ghp_|github_pat_|gho_)[\w]{20,}$/.test(tok)) { toast(`<span><small>GitHub</small><b>Colle le jeton complet (il commence par ghp_)</b></span>`); return }
  toast(`<span><small>GitHub</small><b>Connexion…</b></span>`);
  try {
    const u = await ghApi("/user", tok), id = await ghFind(tok); ghSet({ tok, user: u.login, id, last: 0, err: "" }); ghDraft = ""; ghOpen = false;
    let o = null; if (id) try { o = await ghRead(ghGet()) } catch (e) { }
    const n = o && o.state && Array.isArray(o.state.hist) ? o.state.hist.length : 0;
    if (o && n > S.hist.length) { render(); ask(`<h2>Sauvegarde trouvée</h2><p class="mute">Sur ton GitHub : ${n} séance${n > 1 ? "s" : ""}, du ${fmtD(o.d)}. Ici : ${S.hist.length}. Tu veux la récupérer ?</p>`, [["Récupérer ma sauvegarde", "pri", () => restoreState(o.state, "GitHub")], ["Garder ce téléphone", "sec", () => ghBackup(true)]]); return }
    await ghBackup(true);
  } catch (e) { toast(`<span><small>GitHub</small><b>${e && e.message === "401" ? "Jeton refusé par GitHub : vérifie que tu l’as copié en entier." : esc(ghErr(e))}</b></span>`) }
  render();
}
async function restoreState(st, from) {
  await snapSave("avant-restauration"); const keep = { lastBackup: S.lastBackup };
  S = clean(st); Object.assign(S, keep); S.onb = true; save();
  toast(`<span><small>Restauré depuis ${esc(from)}</small><b>${S.hist.length} séance${S.hist.length > 1 ? "s" : ""} récupérée${S.hist.length > 1 ? "s" : ""}</b></span>`);
  setTimeout(() => { location.hash = "home"; location.reload() }, 900);
}
async function fillSnaps() {
  const el = $("#snapl"); if (!el) return; const l = (await snapList()).slice(0, 21);
  el.innerHTML = l.length ? l.map(x => `<div class="sn8"><span>${x.k === "avant-restauration" ? "Avant la dernière restauration" : fmtD(x.t)}<small>${x.n} séance${x.n > 1 ? "s" : ""} · ${new Date(x.t).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</small></span><button class="btn sec" data-snapr="${esc(x.k)}">Revenir ici</button></div>`).join("") : `<p class="mute" style="margin:0">Le premier point arrive dans quelques secondes.</p>`;
}
function backupCard() {
  const g = ghGet(), ago = t => { const m = Math.floor((Date.now() - t) / 60e3); return m < 1 ? "à l’instant" : m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.floor(m / 60)} h` : `il y a ${Math.floor(m / 1440)} j` };
  return `<section class="cardc bkc"><h2>Sauvegarde</h2>
  <div class="bk8"><span class="bkd on"></span><span><b>Automatique sur ton iPhone</b><small>Un point par jour, gardé 3 semaines. Rien à faire.</small></span></div>
  <div class="bk8"><span class="bkd${g && g.last && !g.err ? " on" : g && g.err ? " err" : ""}"></span><span><b>${g ? "En ligne sur GitHub" : "En ligne : pas encore activée"}</b><small>${g ? (g.err ? esc(g.err) : g.last ? `Après chaque séance, toute seule · dernière ${ago(g.last)}` : "Première sauvegarde en cours…") : "Pour tout retrouver si tu perds ou changes de téléphone."}</small></span></div>
  ${g ? `<div class="inrow" style="margin-top:12px"><button class="btn" data-ghnow>Sauvegarder maintenant</button><button class="btn sec" data-ghrest>Récupérer</button></div><button class="lnk" data-ghoff style="margin-top:8px">Déconnecter GitHub${g.user ? ` (${esc(g.user)})` : ""}</button>`
    : `<details class="gh8"${ghOpen ? " open" : ""}><summary>Activer la sauvegarde en ligne (2 min, une seule fois)</summary><ol><li>Ouvre <a href="https://github.com/settings/tokens/new?scopes=gist&description=TRACE%20sauvegarde" target="_blank" rel="noopener">cette page GitHub</a> : le droit « gist » est déjà coché.</li><li>Expiration : choisis « No expiration », puis touche « Generate token ».</li><li>Copie le jeton (il commence par ghp_) et colle-le ici. Ne le donne à personne.</li></ol>
    <div class="inrow"><input id="ghtok" class="fi" value="${esc(ghDraft)}" placeholder="ghp_…" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Jeton GitHub"><button class="btn" data-ghon>Activer</button></div><p class="mute" style="margin:8px 0 0">Tes séances vont dans un gist secret de ton compte (sans les photos). Le jeton reste sur ce téléphone.</p></details>`}
  <details class="gh8"><summary>Revenir à un jour précédent</summary><div id="snapl"><p class="mute" style="margin:0">Chargement…</p></div></details>
  <details class="gh8"><summary>Fichier complet, avec les photos</summary><p class="mute" style="margin-top:0">Un seul fichier avec tout, photos et musiques importées comprises. À ranger dans iCloud Drive. Dernier : ${S.lastBackup ? ago(S.lastBackup) : "jamais"} · stockage de l’iPhone : <b id="pstat">…</b>.</p><div class="inrow"><button class="btn" data-export>Créer le fichier</button><button class="btn sec" data-import>Restaurer un fichier</button></div></details></section>`;
}

/* ================= calendrier ================= */
let calM = null, calSel = null;
const mStart = t => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), 1).getTime() };
const mShift = (t, n) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth() + n, 1).getTime() };
// records et progrès d'une séance à l'autre, calculés dans l'ordre chronologique
function histMarks() {
  const best = {}, prev = {}, out = new Map();
  S.hist.forEach(h => {
    const m = { pr: [], dl: {} };
    if (!h.deload) h.ex.forEach(x => {
      const ex = EX[x.id]; if (!ex || !x.s.length) return; let b = -1e9, top = x.s[0];
      x.s.forEach(p => { const v = score(ex, p[0], p[1]); if (v > b) { b = v; top = p } });
      if (best[x.id] != null && b > best[x.id] + 1e-9) m.pr.push(x.id);
      const pv = prev[x.id]; if (pv && ex.inc) { const dw = ex.assist ? pv[0] - top[0] : top[0] - pv[0], dr = top[1] - pv[1]; m.dl[x.id] = dw ? `${dw > 0 ? "+" : "−"}${fmtN(Math.abs(dw))} kg` : dr ? `${dr > 0 ? "+" : "−"}${Math.abs(dr)} rep${Math.abs(dr) > 1 ? "s" : ""}` : "" }
      best[x.id] = Math.max(best[x.id] == null ? -1e9 : best[x.id], b); prev[x.id] = top;
    });
    out.set(h, m);
  });
  return out;
}
function dayIdx() {
  const I = {}, g = k => I[k] = I[k] || { s: [], w: [], bw: null, wa: null, pic: 0 };
  S.hist.forEach(h => g(dkey(h.d)).s.push(h)); S.extra.forEach(x => g(dkey(x.d)).w.push(x));
  S.bw.forEach(x => g(dkey(x.d)).bw = x.kg); S.waist.forEach(x => g(dkey(x.d)).wa = x.cm); S.pics.forEach(x => g(dkey(x.d)).pic++);
  return I;
}
const sLab = k => SESS[k] ? SESS[k].t1 : "Séance";
function calCard() {
  const now = Date.now(), cur = mStart(now); if (calM == null) calM = cur;
  const I = dayIdx(), MK = histMarks(), d0 = new Date(calM), y = d0.getFullYear(), mo = d0.getMonth(), nd = new Date(y, mo + 1, 0).getDate(), off = (d0.getDay() + 6) % 7, td = dkey(now);
  const keys = [...Array(nd)].map((_, i) => dkey(new Date(y, mo, i + 1).getTime()));
  // sélection : le jour choisi, sinon aujourd'hui, sinon la dernière séance du mois
  if (!calSel || !keys.includes(calSel)) calSel = keys.includes(td) ? td : [...keys].reverse().find(k => I[k] && (I[k].s.length || I[k].w.length)) || keys[0];
  const inM = keys.map(k => I[k]).filter(Boolean), ses = inM.flatMap(x => x.s);
  const cmin = ses.reduce((a, h) => a + (h.cardio && h.cardio.done ? h.cardio.min : 0), 0) + inM.flatMap(x => x.w).reduce((a, w) => a + w.min, 0);
  const bws = inM.filter(x => x.bw != null).map(x => x.bw), dbw = bws.length > 1 ? bws[bws.length - 1] - bws[0] : null;
  const npr = ses.reduce((a, h) => a + (MK.get(h) || { pr: [] }).pr.length, 0);
  const cells = [];
  for (let i = 0; i < off; i++) cells.push(`<span class="cd8 out" aria-hidden="true"></span>`);
  keys.forEach((k, i) => {
    const x = I[k], h = x && x.s[0], pr = x && x.s.some(z => (MK.get(z) || { pr: [] }).pr.length), fut = k > td;
    const lab = h ? `<b class="sx" style="${sv(h.sid)}">${sLab(h.sid)}${x.s.length > 1 ? "+" : ""}</b>` : x && x.w.length ? `<b class="sx wk">Marche</b>` : "";
    const al = `${new Date(y, mo, i + 1).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}${h ? " : " + sNm(h.sid) : ""}${pr ? ", record" : ""}${x && x.bw != null ? `, ${fmtN(x.bw)} kg` : ""}`;
    cells.push(`<button class="cd8${k === td ? " today" : ""}${k === calSel ? " sel" : ""}${fut ? " fut" : ""}${h ? " on" : ""}" data-cday="${k}" aria-label="${al}" aria-pressed="${k === calSel}"><span class="n">${i + 1}</span>${pr ? `<i class="pr" aria-hidden="true">★</i>` : ""}${lab}${x && x.bw != null ? `<small>${fmtN(x.bw)}</small>` : ""}</button>`);
  });
  const title = d0.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  return `<section class="cardc cal8c"><div class="calh"><button class="ib8" data-calm="-1" aria-label="Mois précédent" ${S.hist.length || S.bw.length ? "" : "disabled"}>‹</button><h2>${title[0].toUpperCase() + title.slice(1)}</h2><button class="ib8" data-calm="1" aria-label="Mois suivant" ${calM >= cur ? "disabled" : ""}>›</button></div>
  <div class="ms8"><div><b>${ses.length}</b><span>séance${ses.length > 1 ? "s" : ""}</span></div><div><b>${cmin}</b><span>min cardio</span></div><div><b>${npr}</b><span>record${npr > 1 ? "s" : ""}</span></div><div><b>${dbw == null ? (bws.length ? fmtN(bws[0]) : "–") : `${dbw > 0 ? "+" : dbw < 0 ? "−" : ""}${fmtN(Math.abs(dbw))}`}</b><span>${dbw == null ? "kg" : "kg ce mois"}</span></div></div>
  <div class="cal8">${["L", "M", "M", "J", "V", "S", "D"].map(l => `<span class="wd" aria-hidden="true">${l}</span>`).join("")}${cells.join("")}</div>
  <div class="lg8">${SIDS.map(k => `<span><i style="background:var(--${k})"></i>${SESS[k].name}</span>`).join("")}<span><i class="wk"></i>Marche</span><span><i class="st">★</i>Record</span></div></section>
  ${dayCard(calSel, I[calSel], MK)}`;
}
function dayCard(k, x, MK) {
  const [yy, mm, dd] = k.split("-").map(Number), t = new Date(yy, mm - 1, dd).getTime(), lab = new Date(t).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const dy = S.days[k] || {}, habs = `<div class="hb8">${HAB.map(([c, l]) => `<span class="${dy[c] ? "on" : ""}">${dy[c] ? "✓ " : ""}${l}</span>`).join("")}</div>`;
  if (!x || (!x.s.length && !x.w.length && x.bw == null && x.wa == null && !x.pic)) return `<section class="cardc dd8"><h2>${lab[0].toUpperCase() + lab.slice(1)}</h2><p class="mute" style="margin:2px 0 10px">${k > dkey(Date.now()) ? "À venir." : "Jour de repos : la récup, c’est là que le muscle se construit."}</p>${k <= dkey(Date.now()) ? habs : ""}</section>`;
  const ses = x.s.map(h => {
    const m = MK.get(h) || { pr: [], dl: {} }, c = h.cardio;
    return `<div class="ds8"><div class="dh8"><span class="tg8" style="${sv(h.sid)}">${esc(sNm(h.sid))}</span><span class="mute">${h.dur} min · ${fmtK(volOf(h))}${h.deload ? " · allégée" : ""}</span></div>
    <ul class="dx8">${h.ex.map(z => { const ex = EX[z.id]; if (!ex) return ""; const pr = m.pr.includes(z.id), dl = m.dl[z.id]; return `<li><span>${ex.n}${pr ? ` <em>Record</em>` : ""}</span><b>${z.s.map(p => ex.inc ? `${fmtN(p[0])}×${p[1]}` : setTxt(ex, p)).join(" · ")}</b>${dl ? `<small class="${dl[0] === "+" ? "up" : "dn"}">${dl}</small>` : ""}</li>` }).join("")}
    ${c ? `<li><span>${c.mode === "esc" ? "Escalier" : "Tapis incliné"}</span><b>${c.done ? (c.mode === "esc" ? `${c.min} min · niveau ${c.niv}` : `${c.min} min · ${fmtN(c.pente)} % · ${fmtN(c.vit)} km/h`) : "pas fait"}</b></li>` : ""}</ul></div>`;
  }).join("");
  const walk = x.w.map(w => `<li><span>Marche</span><b>${w.min} min · ${fmtN(w.pente)} %</b></li>`).join("");
  const body = [x.bw != null && `Poids <b>${fmtN(x.bw)} kg</b>`, x.wa != null && `Tour de taille <b>${fmtN(x.wa)} cm</b>`, x.pic && `<b>${x.pic} photo${x.pic > 1 ? "s" : ""}</b>`].filter(Boolean);
  return `<section class="cardc dd8"><h2>${lab[0].toUpperCase() + lab.slice(1)}</h2>${ses}${walk ? `<ul class="dx8">${walk}</ul>` : ""}${body.length ? `<p class="bd8">${body.join("<i>·</i>")}</p>` : ""}${habs}</section>`;
}
// progrès depuis le début : chaque machine du programme, première séance → aujourd'hui
function sinceCard() {
  const rows = allProgIds().filter(id => EX[id].inc).map(id => { const s = exSeries(id); if (s.length < 2) return null; const f = s[0], l = s[s.length - 1], ex = EX[id]; const g = ex.assist ? (f.top[0] - l.top[0]) / Math.max(1, f.top[0]) * 100 : (l.v / f.v - 1) * 100; return { id, f, l, g, ex } }).filter(Boolean).sort((a, b) => b.g - a.g);
  const b0 = S.bw[0], b1 = S.bw[S.bw.length - 1], w0 = S.waist[0], w1 = S.waist[S.waist.length - 1];
  if (!rows.length && !(b0 && b1 && b0 !== b1)) return "";
  const mx = Math.max(10, ...rows.map(r => r.g));
  return `<section class="cardc"><h2>Depuis le début</h2><p class="mute" style="margin-top:0">Ta meilleure série de la première séance, comparée à la dernière.</p>
  ${b0 && b1 && b0 !== b1 || (w0 && w1 && w0 !== w1) ? `<div class="sb8">${b0 && b1 && b0 !== b1 ? `<div><span>Poids</span><b>${fmtN(b0.kg)} → ${fmtN(b1.kg)} kg</b></div>` : ""}${w0 && w1 && w0 !== w1 ? `<div><span>Tour de taille</span><b>${fmtN(w0.cm)} → ${fmtN(w1.cm)} cm</b></div>` : ""}</div>` : ""}
  <ul class="gr8">${rows.slice(0, 8).map(r => `<li><span>${r.ex.n}<small>${setTxt(r.ex, r.f.top)} → ${setTxt(r.ex, r.l.top)}</small></span><i><u style="width:${Math.max(4, Math.min(100, r.g / mx * 100))}%"></u></i><b class="${r.g > 0 ? "up" : r.g < 0 ? "dn" : ""}">${r.g > 0 ? "+" : r.g < 0 ? "−" : ""}${Math.abs(Math.round(r.g))} %</b></li>`).join("")}</ul></section>`;
}

let pTab = "cal";
function prog() {
  for (const k in CH) delete CH[k];
  const m = monday(Date.now()), tv = S.hist.reduce((a, h) => a + volOf(h), 0), ms = muscleSets(m, m + 7 * DAY);
  let wkOk = 0; for (let i = 0; i < 52; i++) { const a = m - i * 7 * DAY; if (S.hist.filter(h => h.d >= a && h.d < a + 7 * DAY).length >= 3) wkOk++; else if (i > 0) break }
  const recs = Object.keys(EX).filter(id => EX[id].type !== "cardio").map(id => { const s = exSeries(id); if (!s.length) return null; let b = s[0]; s.forEach(x => { if (x.v > b.v) b = x }); return [id, b] }).filter(Boolean);
  const tabs = `<div class="ptabs" role="tablist" aria-label="Rubriques">${[["cal", "Calendrier"], ["force", "Force"], ["corps", "Corps"], ["coach", "Coach"]].map(([k, l]) => `<button role="tab" aria-selected="${pTab === k}" class="${pTab === k ? "on" : ""}" data-ptab="${k}">${l}</button>`).join("")}</div>`;
  const head = `${brandBar()}<h1 class="t">Tes progrès</h1>${tabs}`;
  if (pTab === "corps") return head + bodyTab();
  if (pTab === "coach") return head + coachV(true) + planCard();
  if (pTab === "niveau" || pTab === "seances") pTab = "cal";
  if (pTab === "force") return head + `${cap4()}
  <section class="cardc"><h2>Ta force</h2>${strength()}</section>
  ${projCard()}
  <section class="cardc"><h2>Séries par muscle <span>cette semaine</span></h2><p class="mute" style="margin-top:0">Le trait marque l’objectif de la semaine.</p><div class="vm">${GROUPS.map(g => { const v = g[2].reduce((a, k) => a + (ms[k] || 0), 0), mx = Math.max(20, g[3] * 1.6); return `<div><div class="l">${g[1]}<span>${fmtN(v)} / ${g[3]}</span></div><div class="tr"><i style="width:${Math.min(100, v / mx * 100)}%"></i><u style="left:${g[3] / mx * 100}%"></u></div></div>` }).join("")}</div></section>
  <details class="cardc acc"><summary><h2>Tes records</h2><span>${recs.length || ""}</span></summary>${recs.length ? `<div class="prl">${recs.map(([id, b]) => `<div><span>${EX[id].n}<small>${fmtD(b.d)}</small></span><b>${setTxt(EX[id], b.top)}</b></div>`).join("")}</div>` : `<p class="mute">Ils apparaîtront après ta première séance.</p>`}</details>`;
  return head + calCard() + sinceCard() + `<section class="cardc"><h2>Régularité</h2><p class="mute" style="margin-top:0">Séances par semaine. Objectif : ${PW}. ${wkOk ? `${wkOk} semaine${wkOk > 1 ? "s" : ""} complète${wkOk > 1 ? "s" : ""} d’affilée.` : ""}</p>${bars((a, z) => { const n = S.hist.filter(x => x.d >= a && x.d < z).length; return { n, h: Math.min(PW, n) / PW * 100, cls: n >= PW ? "full" : n ? "mid" : "" } })}</section>
  <section class="cardc"><h2>Cardio</h2><p class="mute" style="margin-top:0">Tapis et escalier, minutes par semaine. Objectif : ${CARDIO_WEEK}.</p>${bars((a, z) => { const n = cardioWeek(a, z); return { n, h: Math.min(180, n) / 180 * 100, cls: n >= CARDIO_WEEK ? "full" : n ? "mid" : "" } })}
  <h3 style="margin-top:14px">Marche un jour sans muscu</h3><div class="inrow"><input id="xm" class="fi" inputmode="numeric" value="30" aria-label="Minutes" style="width:80px"><span>min</span><input id="xp" class="fi" inputmode="decimal" value="${fmtN(S.cd.pente)}" aria-label="Pente" style="width:80px"><span>%</span><button class="btn" data-extra>Ajouter</button></div></section>
  ${lvlCard()}<div class="stats"><div><b>${S.hist.length}</b><span>séance${S.hist.length > 1 ? "s" : ""}</span></div><div><b>${fmtK(tv)}</b><span>soulevés au total</span></div><div><b>${recs.length}</b><span>exercices suivis</span></div><div><b>${wkOk}</b><span>semaine${wkOk > 1 ? "s" : ""} complète${wkOk > 1 ? "s" : ""} d’affilée</span></div></div>${badgesCard()}`;
}

/* --- coach --- */
function coachV(inner) {
  const a = analyse(), now = Date.now(), m = monday(now), wk = weekCount(), cw = cardioWeek(m, m + 7 * DAY), cy = cycle(), days = [...Array(7)].map((_, i) => S.days[dkey(now - i * DAY)] || {}), hp = Math.round(days.reduce((s, d) => s + HAB.filter(h => d[h[0]]).length, 0) / 28 * 100);
  const met = (l, v, t, u) => `<div class="ml"><span>${l}</span><span>${u === "%" ? v + " %" : v + " / " + t + u}</span></div><div class="meter"><i style="width:${Math.min(100, v / t * 100)}%"></i></div>`;
  return `${inner ? "" : `${brandBar()}<h1 class="t">Ton coach</h1>`}<p class="mute" style="margin-top:8px">Il lit tes séances, ton tapis et ton poids, puis ajuste tout seul tes charges, tes reps et ton tapis.</p>
  <section class="cardc"><h2>Cycle ${cy.n} <span>semaine ${cy.week}/6</span></h2><div class="cyc">${[1, 2, 3, 4, 5, 6].map(i => `<i class="${i < cy.week ? "d" : i === cy.week ? "c" : i === 6 ? "l" : ""}"></i>`).join("")}</div><p class="mute" style="margin:0">Semaines 1 à 5 : tu progresses. Semaine 6 : semaine allégée (−10 %, une série de moins) pour récupérer et éviter de stagner. Puis un nouveau cycle repart plus fort.</p></section>
  <section class="cardc"><h2>Cette semaine</h2>${met("Séances", wk, PW, "")}${met("Cardio", cw, CARDIO_WEEK, " min")}</section>
  <section class="cardc"><h2>Ce que je vois</h2><ul class="al">${a.map(([c, t, x]) => `<li class="${c}"><b>${esc(t)}</b>${esc(x)}</li>`).join("")}</ul></section>
  <section class="cardc"><h2>Ce que j’ai ajusté</h2>${S.log.length ? `<ul class="al">${S.log.slice(-15).reverse().map(l => `<li><b>${fmtD(l.d)}</b>${esc(l.txt)}</li>`).join("")}</ul>` : `<p class="mute">Après chaque séance, tu verras ici chaque charge montée, baissée ou relancée.</p>`}</section>
  <section class="cardc hl"><h2>Les règles du jeu</h2>
  <details><summary>Abdos visibles : la vraie équation <span>›</span></summary><p class="mute">Tes abdos sont déjà là, sous une couche de gras. Pour les voir : baisser ton taux de gras (alimentation + tapis incliné) et les muscler (crunch, relevés de jambes, gainage). On ne peut pas brûler le gras d’un seul endroit : les poignées d’amour partent avec le reste, souvent en dernier. Suis ton tour de taille.</p></details>
  <details><summary>Manger pour sécher <span>›</span></summary><p class="mute">Léger déficit : environ 300 à 400 kcal de moins que ce que tu dépenses, pas un régime strict. Protéines : 1,6 à 2 g par kg, soit ${Math.round(S.prof.kg * 1.6)} à ${Math.round(S.prof.kg * 2)} g par jour pour toi (viande, poisson, œufs, skyr, fromage blanc, légumineuses, whey si besoin). Bon rythme : 0,3 à 0,5 kg perdu par semaine.</p></details>
  <details><summary>Ta semaine type <span>›</span></summary><p class="mute">3 séances qui tournent dans l’ordre : Pecs & Dos, Bras & Épaules, Jambes & Abdos. Par exemple lundi, mercredi, vendredi. Une 4e séance si tu es chaud : tu continues simplement la boucle. Chaque séance finit par le tapis incliné ou l’escalier. Un jour off, 30 min de marche en plus accélèrent la sèche. Dors 8 h.</p></details>
  <details><summary>Comment l’appli progresse <span>›</span></summary><p class="mute">Toutes tes séries au haut de la fourchette → la charge monte (aux tractions assistées, c’est l’aide qui baisse). « Trop facile » → elle monte plus vite. Sous la fourchette deux fois → elle baisse un peu. Bloqué 3 séances → −10 % pour relancer. Tu peux toujours mettre ta propre charge : l’appli repart de ce que tu as vraiment fait.</p></details>
  <details><summary>Sécurité <span>›</span></summary><p class="mute">La brûlure dans le muscle, c’est normal. Une douleur dans une articulation (genou, épaule, coude, dos), non : arrête l’exercice, baisse la charge ou prends l’alternative.</p></details></section>`;
}

/* --- réglages --- */
function settings() {
  const p = S.prof, st = (k, v, s) => `<div class="stp" style="width:150px"><button data-pf="${k}:-${s}" aria-label="Moins">−</button><input inputmode="decimal" data-pfi="${k}" value="${fmtN(v)}"><button data-pf="${k}:${s}" aria-label="Plus">+</button></div>`;
  return `${brandBar()}<h1 class="t">Réglages</h1>
  ${backupCard()}
  <section class="cardc"><h2>Ton profil</h2><div class="opt"><b>Prénom</b><input class="fi" style="width:150px" id="pfn" value="${esc(p.name)}"></div><div class="opt"><b>Poids</b>${st("kg", p.kg, .5)}</div><div class="opt"><b>Taille (cm)</b>${st("cm", p.cm, 1)}</div></section>
  <button class="cardc club8 in" data-view="club"><span><b>Mes machines</b><small>Celles de ta salle. ${Object.keys(S.club).length ? Object.keys(S.club).length + " retirée" + (Object.keys(S.club).length > 1 ? "s" : "") + "." : ""}</small></span>${CHV(1)}</button>
  <details class="cardc acc"><summary><h2>Mes charges</h2><span>${allProgIds().filter(id => EX[id].inc).length} machines</span></summary><p class="mute">Change ta charge de départ quand tu veux. Aux tractions assistées, c’est l’aide : plus tu en mets, plus c’est facile.</p>${loadsList()}</details>
  <section class="cardc"><h2>Options</h2>
  <div><b>Thème</b><div class="seg3">${[["dark", "Sombre"], ["light", "Clair"], ["auto", "Auto"]].map(([k, l]) => `<button data-theme="${k}" class="${S.set.theme === k ? "on" : ""}">${l}</button>`).join("")}</div></div>
  <div style="border-top:1px solid var(--line);padding-top:10px;margin-top:4px"><b>À l’ouverture de l’appli</b><div class="seg3 two">${[["home", "Accueil"], ["today", "Ma séance du jour"]].map(([k, l]) => `<button data-launch="${k}" class="${S.set.launch === k ? "on" : ""}">${l}</button>`).join("")}</div></div>
  <div class="opt"><span><b>Date objectif « physique d’été »</b><br><small class="mute">Le plan se cale dessus. J-${daysLeft()}.</small></span><input type="date" id="goald" class="fi" style="width:150px" value="${new Date(goalTs() - new Date(goalTs()).getTimezoneOffset() * 60000).toISOString().slice(0, 10)}" aria-label="Date objectif"></div>
  <button class="opt" data-view="music"><span><b>Musique et bips</b><br><small class="mute">Tes playlists, Brave, le son des bips.</small></span><span>›</span></button>
  <button class="opt" data-opt="wake"><span><b>Écran allumé pendant la séance</b><br><small class="mute">Pour garder le chrono sous les yeux.</small></span><i class="sw${S.set.wake ? " on" : ""}"></i></button>
  <div class="opt"><span><b>Tapis incliné</b><br><small class="mute">Durée actuelle</small></span><div class="stp" style="width:150px"><button data-cdset="-1" aria-label="Moins">−</button><input value="${S.cd.min} min" readonly aria-label="Durée de marche"><button data-cdset="1" aria-label="Plus">+</button></div></div>
  ${Object.values(S.swap).some(v => Object.keys(v).length) || Object.keys(S.prog.sets).length ? `<button class="opt" data-resetprog><span><b>Remettre le programme d’origine</b><br><small class="mute">Annule les exercices remplacés.</small></span><span>›</span></button>` : ""}</section>
  ${remCard()}
  <details class="cardc acc"><summary><h2>À propos</h2><span></span></summary><p class="mute">TRACÉ · ton programme personnel. Personnage 3D : MakeHuman (CC0), avec peau, cheveux, yeux et chaussures des ressources système MakeHuman (CC0). Machines 3D : modèles maison inspirés des machines Matrix des clubs Basic-Fit (aucun lien avec Matrix ni Basic-Fit). Moteur 3D : three.js (licence MIT). Police : Saira (licence OFL). Radios : Radio France, SomaFM, Radio Paradise.</p><button class="lnk" data-replay>Revoir l’accueil</button></details>
  <button class="ghost" data-reset>Tout réinitialiser</button>`;
}

const AUD = { p: null, open() { return this.p || (this.p = new Promise((res, rej) => { try { const r = indexedDB.open("trace-audio", 1); r.onupgradeneeded = () => r.result.createObjectStore("files"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error) } catch (e) { rej(e) } })) }, async get(k) { try { const db = await this.open(); return await new Promise(res => { const q = db.transaction("files").objectStore("files").get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null) }) } catch (e) { return null } }, async set(k, v) { try { const db = await this.open(); await new Promise(res => { const tx = db.transaction("files", "readwrite"), os = tx.objectStore("files"); v == null ? os.delete(k) : os.put(v, k); tx.oncomplete = res; tx.onerror = res }) } catch (e) { } } };
const IC = { radio: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="2.2" fill="currentColor"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 16.2a6 6 0 0 0 0-8.4M4.9 4.9a10 10 0 0 0 0 14.2M19.1 19.1a10 10 0 0 0 0-14.2"/></svg>`, play: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>`, pause: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>`, prev: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg>`, next: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg>`, file: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`, list: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h10M4 18h10M17 15l4 3-4 3z"/></svg>` };
/* --- musique : tout se joue dans TRACÉ, sans pub --- */
let mq = "", mres = [], mbusy = false, mMsg = "", fMsg = "";
const MC_KEY = "trace-mc";
function mcGet(id) { try { const c = JSON.parse(localStorage.getItem(MC_KEY) || "{}")[id]; return c && Date.now() - c.t < 36 * 3600e3 && Array.isArray(c.items) && c.items.length ? c.items : null } catch (e) { return null } }
function mcSet(id, items) { try { const c = JSON.parse(localStorage.getItem(MC_KEY) || "{}"); c[id] = { t: Date.now(), items: items.slice(0, 120) }; localStorage.setItem(MC_KEY, JSON.stringify(c)) } catch (e) { } }
const stOf = id => M.STATIONS.find(s => s.id === id) || M.STATIONS[0];
function playLive(id) {
  const x = M.liveById(id); if (!x) return false; const g = M.LIVE.find(g => g.id === x.g);
  S.music.st = id; S.music.src = "live"; S.music.fav = "live:" + id; save(); P.unlock();
  P.playQueue(g.items.map(M.liveItem), g.items.findIndex(y => y.id === id), { label: "En direct · " + g.n }); return true;
}
const stOn = (id, st) => { const x = M.liveById(id); return x ? !!(st.cur && st.cur.k === "live" && st.cur.v === id) : !!(st.cur && st.label === stOf(id).n) };
async function playStation(id) {
  if (playLive(id)) return;
  const st = stOf(id); S.music.st = st.id; save();
  const refill = p => M.stationBatch(st.id, p);
  const cached = mcGet(st.id);
  if (cached) { P.playQueue(cached, Math.floor(Math.random() * Math.min(cached.length, 12)), { label: st.n, refill, shuffle: true }); M.stationBatch(st.id, 0).then(l => { if (l.length) mcSet(st.id, l) }).catch(() => { }); return }
  P.unlock(); P.setLoading(true, st.n);
  try { const l = await M.stationBatch(st.id, 0); if (!l.length) throw new Error("vide"); mcSet(st.id, l); P.playQueue(l, 0, { label: st.n, refill }) }
  catch (e) { P.setError("Impossible de charger la radio. Vérifie ta connexion et réessaie.") }
}
async function doSearch() {
  const el = $("#mq"); mq = ((el && el.value) || mq).trim(); if (!mq) return; mbusy = true; mMsg = ""; render();
  try { mres = await M.search(mq); mMsg = mres.length ? "" : "Aucun son trouvé. Essaie un style (phonk, drill, trap, afro…) ou un autre nom." } catch (e) { mres = []; mMsg = "Recherche impossible : pas de réseau ?" }
  mbusy = false; render();
}
const isFav = it => it && S.music.lib.some(x => x.k === it.k && x.v === it.v);
function favToggle(it) { if (!it) return; const i = S.music.lib.findIndex(x => x.k === it.k && x.v === it.v); if (i >= 0) S.music.lib.splice(i, 1); else S.music.lib.unshift(it.k === "live" ? { id: Math.random().toString(36).slice(2, 10), k: "live", v: it.v, t: it.st || it.t, a: "Radio en direct", art: "", dur: 0 } : { id: Math.random().toString(36).slice(2, 10), k: it.k, v: it.v, t: it.t, a: it.a || "", art: it.art || "", dur: it.dur || 0 }); save(); render() }
const mmss2 = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") };
const artHtml = (it, big) => it && it.art ? `<img src="${esc(it.art)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : it && it.k === "live" ? `<i class="lvart" style="--mc:${esc(it.c || (M.liveById(it.v) || {}).c || "#ff4a24")}">${IC.radio}</i>` : `<i>${it && it.k === "file" ? IC.file : IC.list}</i>`;
const heart = on => `<svg viewBox="0 0 24 24" width="20" height="20" fill="${on ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.6 1.2 4.4 2.6.8-1.4 2.3-2.6 4.4-2.6 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg>`;
function npHtml() {
  const st = P.state();
  if (!st.cur) return st.loading ? `<div class="npl"><span class="spin"></span><p style="margin:0"><b>${esc(st.label || "Radio")}</b><br><small class="mute">Chargement des sons…</small></p></div>` : `<p class="mute" style="margin:0">${st.err ? esc(st.err) : "Rien en cours. Touche une radio : la musique se lance ici, sans pub, et s’enchaîne toute seule."}</p>`;
  const c = st.cur;
  return `<div class="npbig"><span class="npart">${artHtml(c, 1)}</span><div class="npm"><p class="kick" style="margin:0 0 4px">${esc(st.label || (c.k === "file" ? "Mes fichiers" : "En cours"))}</p><b>${esc(c.t)}</b><small>${esc(c.a || (c.k === "file" ? "fichier importé" : ""))}</small></div><button class="hb${isFav(c) ? " on" : ""}" data-fav aria-label="${isFav(c) ? "Retirer des favoris" : "Ajouter aux favoris"}">${heart(isFav(c))}</button></div>
  ${c.k === "live" ? `<p class="livebar"><i></i>EN DIRECT<small>${esc(c.st || "")}</small></p>` : `<input type="range" id="npseek" min="0" max="1000" value="0" aria-label="Position dans le morceau"><div class="ml"><span id="npt0">0:00</span><span id="npt1">${c.dur ? mmss2(c.dur) : "--:--"}</span></div>`}
  <div class="npc"><button data-pprev aria-label="Précédent">${IC.prev}</button><button class="big" data-ptog aria-label="${st.playing ? "Pause" : "Lecture"}">${st.loading ? `<span class="spin w"></span>` : st.playing ? IC.pause : IC.play}</button><button data-pnext aria-label="Suivant">${IC.next}</button><button data-pclose aria-label="Arrêter">✕</button></div>
  ${st.err ? `<p class="mute" style="margin:10px 0 0">${esc(st.err)}</p>` : ""}
  ${st.up.length ? `<p class="mute upn">À suivre : ${st.up.map(x => `<b>${esc(x.t)}</b>`).join(" · ")}</p>` : ""}`;
}
const row = (it, i, kind) => `<div class="lrow"><button class="lpl" data-${kind}="${kind === "lplay" ? esc(it.id) : i}" aria-label="Lire ${esc(it.t)}"><span class="lth">${artHtml(it)}<em>${IC.play}</em></span><span class="npn"><b>${esc(it.t)}</b><small>${esc(it.a || (it.k === "file" ? "fichier importé" : ""))}${it.dur ? " · " + mmss2(it.dur) : ""}</small></span></button>${kind === "lplay" ? `<button class="heart" data-ldel="${esc(it.id)}" aria-label="Retirer">✕</button>` : `<button class="hb${isFav(it) ? " on" : ""}" data-rfav="${i}" aria-label="Favori">${heart(isFav(it))}</button>`}</div>`;
// Noël en premier pendant les fêtes, masqué le reste de l'année
const liveGroups = () => { const x = M.xmasSeason(); return [...M.LIVE.filter(g => g.season && x), ...M.LIVE.filter(g => !g.season)] };
const MSTY = [["Rap FR", "rap français 2026", "#ff4a24"], ["Rap US", "rap us hits", "#2f80ff"], ["Hits du moment", "top hits 2026", "#ffbf1a"], ["Motivation muscu", "gym motivation music", "#e5173c"], ["Électro & house", "electro house mix", "#a05cff"], ["Rock", "rock classics", "#8d97a5"], ["Jazz & saxo", "jazz saxophone", "#c9a36b"], ["Piano", "piano", "#5ec8ff"], ["Noël", "chansons de noël", "#2ed47a", 1]];
const ytS = q => `https://m.youtube.com/results?search_query=${encodeURIComponent(q + " playlist")}&sp=EgIQAw%3D%3D`;
const hostOf = u => { try { return new URL(u).hostname.replace(/^(www|m)\./, "") } catch (e) { return "" } };
// Ouvre un lien externe. Appli installée : via Brave (brave://open-url). Déjà dans un navigateur : nouvel onglet.
const standalone = () => (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1), ANDR = /Android/.test(navigator.userAgent);
function braveUrl(u) { return IOS ? "brave://open-url?url=" + encodeURIComponent(u) : ANDR ? "intent://" + u.replace(/^https:\/\//, "") + "#Intent;scheme=https;package=com.brave.browser;S.browser_fallback_url=" + encodeURIComponent(u) + ";end" : "" }
function openOut(u) {
  if (!/^https:\/\//.test(u)) return;
  const b = S.music.br !== false ? braveUrl(u) : "", a = document.createElement("a");
  a.href = b || u; if (!b) { a.target = "_blank"; a.rel = "noopener" }
  document.body.appendChild(a); a.click(); a.remove();
  if (b) { const t0 = Date.now(); setTimeout(() => { if (document.visibilityState === "visible" && Date.now() - t0 < 4000) ask(`<h2>Brave ne s’est pas ouvert ?</h2><p class="mute">Vérifie que Brave est installé, puis réessaie. Sinon, copie le lien et colle-le dans la barre d’adresse de Brave.</p>`, [["Réessayer dans Brave", "pri", () => { location.href = b }], ["Copier le lien", "sec", () => { try { navigator.clipboard.writeText(u); toast("Lien copié : colle-le dans Brave.") } catch (e) { } }], ["Fermer", "", () => { }]]) }, 1600) }
}
let plMsg = "";
/* ================= musique : façon Spotify, lecture dans Brave ================= */
const MI8 = {
  shuf: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
  remix: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>`,
  more: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>`,
  link: `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>`,
  play: `<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.2-6.5a1 1 0 0 0 0-1.7L9.5 4.6A1 1 0 0 0 8 5.5z"/></svg>`,
};
const MIXC = {};
const sumD = tr => tr.reduce((a, t) => a + (t.d || 210), 0);
const durTxt = s => { const m = Math.max(1, Math.round(s / 60)); return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}` : `${m} min` };
const styOf = s => K.STY[s] || { n: "Ajouté", c: "#9aa3ad", c2: "#2a2f36" };
const okT = t => !S.music.bad.includes(t.v);
function mixOf(id) { const m = K.MIXES.find(x => x.id === id); if (!m) return null; if (!MIXC[id]) MIXC[id] = K.mix(m.st, m.min, S.music.bad); return { k: "mix", id, n: m.n, d: m.d, st: m.st, tr: MIXC[id] } }
function plOf(id) { const p = S.music.mp.find(x => x.id === id); return p ? { k: "pl", id, n: p.n, d: "Ta playlist", tr: p.tr, own: true } : null }
const listOf = (k, id) => k === "mix" ? mixOf(id) : k === "pl" ? plOf(id) : null;
const domSty = tr => { const n = {}; tr.forEach(t => { if (K.STY[t.s] && t.s !== "goggins") n[t.s] = (n[t.s] || 0) + 1 }); const k = Object.keys(n).sort((a, b) => n[b] - n[a])[0]; return styOf(k || (tr[0] || {}).s) };
const thumbBox = t => { const sy = styOf(t.s); return `<span class="th" style="--c1:${sy.c};--c2:${sy.c2}"><img src="${K.thumb(t.v)}" alt="" loading="lazy" onerror="this.remove()"></span>` };
function cover(tr, label, big) {
  const v = [...new Set(tr.filter(okT).map(t => t.v))].slice(0, 4), st = domSty(tr), im = x => `<img src="${K.thumb(x)}" alt="" loading="lazy" onerror="this.remove()">`;
  return `<span class="m8cv${big ? " big" : ""}${v.length >= 4 ? " m4" : ""}" style="--c1:${st.c};--c2:${st.c2}">${v.length >= 4 ? v.map(im).join("") : v.length ? im(v[0]) : ""}${label ? `<span class="lab">${esc(label)}</span>` : ""}</span>`;
}
let chkDone = false;
async function checkCat() {
  // vérifie une fois par semaine que les vidéos existent encore (les liens morts disparaissent des listes)
  if (chkDone || Date.now() - (S.music.chk || 0) < 7 * 864e5 || navigator.onLine === false) return; chkDone = true;
  const ids = [...new Set([...K.CAT.map(x => x.v), ...S.music.mp.flatMap(p => p.tr.map(t => t.v))])], bad = new Set(S.music.bad); let ok = 0;
  const one = async v => { try { const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent("https://www.youtube.com/watch?v=" + v)}`); if (r.status === 404 || r.status === 400) bad.add(v); else { ok++; bad.delete(v) } } catch (e) { } };
  for (let i = 0; i < ids.length; i += 6) await Promise.all(ids.slice(i, i + 6).map(one));
  if (ok) { const ch = bad.size !== S.music.bad.length; S.music.bad = [...bad].slice(0, 200); S.music.chk = Date.now(); save(); if (ch) { for (const k in MIXC) delete MIXC[k]; if (view === "music" || view === "mpl") render() } }
}
function mPlay(k, id, from) {
  const L = listOf(k, id); if (!L) return;
  let ids = L.tr.filter(okT).map(t => t.v);
  if (!ids.length) { toast("Cette playlist est vide : ajoute des titres."); return }
  if (from != null) { const v = (L.tr[from] || {}).v, i = Math.max(0, ids.indexOf(v)), rest = [...ids.slice(i + 1), ...ids.slice(0, i)]; ids = [ids[i], ...(S.music.shuf ? K.shuf(rest) : rest)] }
  else if (S.music.shuf) ids = K.shuf(ids);
  S.music.last = { k, id }; S.music.fav = k + ":" + id; S.music.src = "yt"; save();
  openOut(K.ytList(ids));
  toast(`<b>${esc(L.n)}</b> se lance dans ${S.music.br !== false ? "Brave" : "ton navigateur"}.`);
}
const QUICK = ["l-rapfr", "l-rapus", "l-classics", "l-mix", "l-mouv", "l-groove", "l-fipjazz", "l-piano", "l-bo"];
function musicV() {
  const st = P.state(), br = S.music.br !== false, app = br ? "Brave" : "ton navigateur", f = favOf(), on = !!(st.cur && st.playing), cur = on && st.cur.k === "live" ? M.liveById(st.cur.v) : null;
  setTimeout(checkCat, 1500);
  return `${brandBar()}<h1 class="t">Musique</h1>
  <button class="fav9${on ? " on" : ""}" data-mgo style="--mc:${(cur || f).c}">${!on && f.v ? `<img src="${thumbY(f.v)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}<span class="ft9"><small>${on ? "En cours" : "Ta musique"}</small><b>${esc(cur ? cur.n : on ? st.cur.t : f.n)}</b><small>${esc(cur ? "Radio en direct" : on ? st.cur.a || "" : f.d)}</small></span><i>${on ? IC.pause : IC.play}</i></button>
  <p class="mute" style="margin:10px 2px 0">Le bouton ♪ de l’accueil et de la séance relance toujours celle-ci.</p>
  <h2 class="sech">Dans TRACÉ</h2><p class="mute" style="margin:4px 2px 10px">Un appui et ça joue, sans quitter l’appli. Radios sans pub.</p>${liveTiles(st)}
  <h2 class="sech">Dans ${br ? "Brave" : "ton navigateur"}</h2><p class="mute" style="margin:4px 2px 10px">Un seul long mix par bouton : écran verrouillé, une playlist se coupe souvent après 2 ou 3 morceaux, pas un mix.${IOS && br ? " L’iPhone demande de confirmer : touche Ouvrir." : ""}</p>
  <div class="lgr9">${LONG.map(longTile).join("")}</div>
  <h2 class="sech">Tes playlists</h2><p class="mute" style="margin:4px 2px 10px">Elles s’ouvrent dans ${app}.</p>
  <div class="m8rail"><button class="m8tile m8new" data-mnew><span class="m8cv">${MI8.plus}</span><b>Créer une playlist</b><small>Tu choisis les styles, TRACÉ mélange</small></button>
   ${S.music.mp.map(p => `<button class="m8tile" data-mopen="pl:${p.id}">${cover(p.tr)}<b>${esc(p.n)}</b><small>${p.tr.length} titres, ${durTxt(sumD(p.tr))}</small></button>`).join("")}
   ${S.music.pl.map(x => `<button class="m8tile" data-plo="${x.id}"><span class="m8cv lnk">${MI8.link}</span><b>${esc(x.n)}</b><small>${esc(hostOf(x.u))}</small></button>`).join("")}</div>
  <details class="d6"><summary>Mixes de sons connus</summary><p class="mute">Touche un mix pour voir les titres.</p>
  <div class="m8grid">${K.MIXES.map(m => { const x = mixOf(m.id); return `<button class="m8tile" data-mopen="mix:${m.id}">${cover(x.tr, m.n)}<small>${esc(m.d)}</small></button>` }).join("")}</div></details>
  <details class="d6"><summary>Toutes les radios</summary><p class="mute">Rap, pop, rock, électro, jazz, piano, musiques de films : tout se lance dans TRACÉ.</p>
  ${liveGroups().map(g => `<h3 class="gh">${esc(g.n)}</h3><div class="rail">${g.items.map(x => `<button data-st="${x.id}" class="lv${stOn(x.id, st) ? " on" : ""}" style="--mc:${x.c}"><span class="ld"><i></i>${stOn(x.id, st) && st.playing ? "En cours" : "Direct"}</span><b>${esc(x.n)}</b><small>${esc(x.d)}</small></button>`).join("")}</div>`).join("")}</details>
  <details class="d6"><summary>Ajouter le lien d’une playlist (Spotify, YouTube…)</summary><p class="mute">Elle apparaîtra dans « Tes playlists » et s’ouvrira en un appui.</p>
   ${S.music.pl.length ? `<div class="pl6">${S.music.pl.map(x => `<div class="plr"><button class="plg" data-plo="${x.id}"><span class="pli">${IC.play}</span><span><b>${esc(x.n)}</b><small>${esc(hostOf(x.u))}</small></span></button><button class="pld" data-pldel="${x.id}" aria-label="Retirer ${esc(x.n)}">✕</button></div>`).join("")}</div>` : ""}
   <div class="pladd"><input id="plu" class="fi" placeholder="Lien de la playlist" inputmode="url" autocomplete="off" autocapitalize="off"><input id="pln" class="fi" placeholder="Nom (ex. Muscu)" autocomplete="off"><button class="btn" data-pladd>Ajouter</button></div>${plMsg ? `<p class="mute" style="margin:8px 0 0">${esc(plMsg)}</p>` : ""}</details>
  <details class="d6"><summary>Les bips de la séance</summary><p class="mute">Des signaux courts par-dessus ta musique. Si ton iPhone est en mode silencieux, ils ne sonnent pas : comme ça, ils ne coupent jamais ton son.</p>
   <button class="opt" data-opt="sound"><span><b>Sons activés</b></span><i class="sw${S.set.sound ? " on" : ""}"></i></button>
   <div><b>Volume des sons</b><div class="seg3">${[["low", "Discret"], ["mid", "Normal"], ["high", "Fort"]].map(([k, l]) => `<button data-vol="${k}" class="${S.set.vol === k ? "on" : ""}">${l}</button>`).join("")}</div></div>
   ${[["rest", "Série terminée", "deux notes qui descendent : tu souffles"], ["tick", "Compte à rebours", "3 petits tics avant la reprise"], ["go", "C’est reparti", "notes qui montent : nouvelle série"], ["done", "Exercice et séance finis", "petit accord de victoire"]].map(([k, l, dsc]) => `<div class="opt"><button class="tst" data-cue="${k}" aria-label="Écouter : ${l}">▶</button><span style="flex:1"><b>${l}</b><br><small class="mute">${dsc}</small></span><button class="sw${S.set.cues[k] ? " on" : ""}" data-cuet="${k}" aria-label="${l}" aria-pressed="${S.set.cues[k]}"></button></div>`).join("")}
   <button class="btn sec" style="width:100%;margin-top:6px" data-cuetest>Écouter un repos complet (5 s)</button></details>
  <details class="d6"><summary>Où s’ouvre ta musique</summary>
   <button class="opt" data-mbr><span><b>Ouvrir dans Brave</b><br><small class="mute">Sinon, les liens s’ouvrent dans le navigateur de l’iPhone.</small></span><i class="sw${S.music.br !== false ? " on" : ""}"></i></button>
   <p class="mute">Pour que la musique continue écran verrouillé : dans Brave, Réglages, Médias, active « Lire en arrière-plan ».</p></details>`;
}
let mRef = null, mAdd = false, mQ = "", mF = "";
function mplV() {
  const L = mRef && listOf(mRef.k, mRef.id); if (!L) { view = "music"; return musicV() }
  const tr = L.tr, app = S.music.br !== false ? "Brave" : "ton navigateur";
  return `<div class="m8top"><button class="m8back" data-view="music" aria-label="Retour à Musique"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><span>${L.k === "mix" ? "Mix prêt" : "Ta playlist"}</span>${L.own ? `<button class="m8ib" data-mmenu aria-label="Options de la playlist">${MI8.more}</button>` : "<i></i>"}</div>
  ${cover(tr, L.k === "mix" ? L.n : "", true)}
  <h1 class="m8t">${esc(L.n)}</h1><p class="m8meta">${L.k === "mix" ? esc(L.d) + "<br>" : ""}${tr.length} titres · ${durTxt(sumD(tr))}</p>
  <div class="m8ctl">${L.k === "mix" ? `<button class="m8ib" data-mremix aria-label="Remélanger le mix">${MI8.remix}</button><button class="m8ib" data-msave aria-label="Enregistrer dans tes playlists">${MI8.plus}</button>` : `<button class="m8ib${mAdd ? " on" : ""}" data-madd aria-label="Ajouter des titres">${MI8.plus}</button>`}<button class="m8ib${S.music.shuf ? " on" : ""}" data-mshuf aria-label="Lecture aléatoire ${S.music.shuf ? "activée" : "désactivée"}">${MI8.shuf}</button><button class="m8play" data-mplay="${L.k}:${L.id}" aria-label="Lancer dans ${app}">${MI8.play}</button></div>
  ${L.own && mAdd ? addPanel(L) : ""}
  ${L.own && !tr.length && !mAdd ? `<div class="cardc m8empty"><b>Ta playlist est vide</b><p class="mute">Ajoute des titres connus ou colle un lien YouTube.</p><button class="btn" data-madd>Ajouter des titres</button></div>` : ""}
  <ol class="m8list">${tr.map((t, i) => { const sy = styOf(t.s), dead = !okT(t); return `<li class="m8row${dead ? " dead" : ""}"><button class="tb" data-mtr="${L.k}:${L.id}:${i}" ${dead ? "disabled" : ""}>${thumbBox(t)}<span class="nm"><b>${esc(t.t)}</b><small><i class="dot" style="--sc:${sy.c}"></i>${esc(t.a || sy.n)}${dead ? " · indisponible" : ""}</small></span></button>${L.own ? `<button class="x" data-mrm="${i}" aria-label="Retirer ${esc(t.t)}">✕</button>` : `<span class="du">${mmss(t.d || 210)}</span>`}</li>` }).join("")}</ol>
  <p class="mute m8note">Le bouton lecture ouvre ${app} avec tous les titres à la suite (50 au maximum). Touche un titre pour démarrer à partir de lui.</p>`;
}
function addPanel(L) {
  const inPl = new Set(L.tr.map(t => t.v));
  return `<section class="m8add"><h2>Ajouter des titres</h2><input id="msq" class="fi" placeholder="Chercher un titre ou un artiste" value="${esc(mQ)}" autocomplete="off" autocapitalize="off">
   <div class="m8chips">${[["", "Tout", "var(--acc)", "#fff"], ...Object.entries(K.STY).map(([k, v]) => [k, v.n, v.c, v.t])].map(([k, n, c, tc]) => `<button class="m8chip${mF === k ? " on" : ""}" data-mf="${k}" style="--sc:${c};--st:${tc}">${esc(n)}</button>`).join("")}</div>
   <ul class="m8list m8cat">${K.CAT.filter(okT).map(t => `<li class="m8row" data-q="${esc((t.t + " " + t.a).toLowerCase())}" data-s="${t.s}"${(mF && t.s !== mF) || (mQ && !(t.t + " " + t.a).toLowerCase().includes(mQ.toLowerCase())) ? " hidden" : ""}><span class="tb">${thumbBox(t)}<span class="nm"><b>${esc(t.t)}</b><small><i class="dot" style="--sc:${styOf(t.s).c}"></i>${esc(t.a)}</small></span></span><button class="x add${inPl.has(t.v) ? " on" : ""}" data-mput="${t.v}" aria-label="${inPl.has(t.v) ? "Déjà dans la playlist" : "Ajouter " + esc(t.t)}">${inPl.has(t.v) ? "✓" : "+"}</button></li>`).join("")}</ul>
   <p class="mute" style="margin:14px 0 6px">Un autre son ? Dans Brave, ouvre-le sur YouTube, touche Partager, Copier le lien, puis colle-le ici.</p>
   <div class="m8link"><input id="mlink" class="fi" placeholder="Lien YouTube" inputmode="url" autocomplete="off" autocapitalize="off"><button class="btn" data-mlink>Ajouter</button></div>
   <div class="m8link"><button class="btn sec" data-mysearch>Chercher sur YouTube</button><button class="btn sec" data-madd>Terminé</button></div></section>`;
}
function mFilter() { document.querySelectorAll(".m8cat .m8row").forEach(r => { r.hidden = !!((mF && r.dataset.s !== mF) || (mQ && !r.dataset.q.includes(mQ.toLowerCase()))) }) }
function newPl() {
  ask(`<h2>Nouvelle playlist</h2><input id="mnn" class="fi" placeholder="Nom (ex. Séance bras)" maxlength="40" autocomplete="off">
   <p class="mute" style="margin:14px 0 8px">Tes styles : prends-en plusieurs, TRACÉ les mélange.</p>
   <div class="m8chips" id="mnst">${Object.entries(K.STY).map(([k, v]) => `<button class="m8chip${["rapus", "rapfr", "good"].includes(k) ? " on" : ""}" data-mtog="${k}" style="--sc:${v.c};--st:${v.t}">${esc(v.n)}</button>`).join("")}</div>
   <p class="mute" style="margin:14px 0 4px">Durée</p><div class="seg3" id="mndur">${[[45, "45 min"], [75, "1 h 15"], [90, "1 h 30"]].map(([v, l]) => `<button data-mdur="${v}" class="${v === 75 ? "on" : ""}">${l}</button>`).join("")}</div>
   <p class="mute" style="margin:0">Avec Goggins : un discours pour lancer la séance, puis un autre toutes les 30 min environ.</p>`,
    [["Créer la playlist", "", () => {
      const st = [...document.querySelectorAll("#mnst .on")].map(b => b.dataset.mtog), du = +((document.querySelector("#mndur .on") || {}).dataset || {}).mdur || 75;
      if (!st.length) { toast("Choisis au moins un style."); return }
      const n = (($("#mnn") || {}).value || "").trim().slice(0, 40) || st.map(k => K.STY[k].n).join(" + ").slice(0, 40);
      const id = Math.random().toString(36).slice(2, 10), tr = K.mix(st, du, S.music.bad).map(t => ({ v: t.v, t: t.t, a: t.a, s: t.s, d: t.d }));
      S.music.mp.unshift({ id, n, at: Date.now(), tr }); S.music.mp = S.music.mp.slice(0, 30); save();
      mRef = { k: "pl", id }; mAdd = false; view = "mpl"; render(); scrollTo(0, 0); toast(`Playlist créée : ${tr.length} titres, ${durTxt(sumD(tr))}.`);
    }], ["Annuler", "sec", () => { }]]);
}
async function addLink() {
  const u = (($("#mlink") || {}).value || "").trim(), v = K.ytId(u), p = mRef && S.music.mp.find(x => x.id === mRef.id); if (!p) return;
  if (!v) { toast("Colle un lien YouTube (youtube.com ou youtu.be)."); return }
  if (p.tr.length >= 50) { toast("50 titres maximum par playlist."); return }
  if (p.tr.some(t => t.v === v)) { toast("Ce son est déjà dans ta playlist."); return }
  const c = K.byV(v), t = c ? { v, t: c.t, a: c.a, s: c.s, d: c.d } : { v, t: "Son ajouté", a: "YouTube", s: "perso", d: 210 };
  if (!c) try { const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent("https://www.youtube.com/watch?v=" + v)}`); if (r.ok) { const j = await r.json(); t.t = String(j.title || t.t).slice(0, 100); t.a = String(j.author_name || "").slice(0, 80) } } catch (e) { }
  p.tr.push(t); save(); render(); toast("Ajouté à ta playlist.");
}
function plMenu() {
  const p = mRef && S.music.mp.find(x => x.id === mRef.id); if (!p) return;
  ask(`<h2>${esc(p.n)}</h2>`, [["Renommer", "", () => ask(`<h2>Renommer</h2><input id="mrn" class="fi" maxlength="40" value="${esc(p.n)}">`, [["Enregistrer", "", () => { const n = (($("#mrn") || {}).value || "").trim().slice(0, 40); if (n) { p.n = n; save(); render() } }], ["Annuler", "sec", () => { }]])],
    ["Mélanger l’ordre", "sec", () => { p.tr = K.shuf(p.tr); save(); render() }],
    ["Supprimer la playlist", "red", () => ask(`<h2>Supprimer « ${esc(p.n)} » ?</h2><p class="mute">Les titres restent disponibles dans les mixes.</p>`, [["Supprimer", "red", () => { S.music.mp = S.music.mp.filter(x => x !== p); if (S.music.last && S.music.last.id === p.id) S.music.last = null; save(); view = "music"; render() }], ["Annuler", "sec", () => { }]])],
    ["Fermer", "sec", () => { }]]);
}
function refreshNP() {
  const el = $("#np"); if (el) el.innerHTML = npHtml();
  const st = P.state(), pl = $("#player"), on = !!(st.cur || st.loading);
  { const mb = document.querySelector("[data-musq]"); if (mb) mb.classList.toggle("on", !!st.playing) }
  pl.hidden = !on; document.body.classList.toggle("hasP", on);
  const t = $("#ptog"); if (t) { t.innerHTML = st.loading ? `<span class="spin w"></span>` : st.playing ? IC.pause : IC.play; t.setAttribute("aria-label", st.playing ? "Pause" : "Lecture") }
  const pt = $("#ptitle"); if (pt) pt.textContent = st.cur ? st.cur.t : st.label || "Musique";
  const pa = $("#part"); if (pa) pa.textContent = st.cur ? (st.cur.a || st.label) : st.err || "Chargement…";
  const im = $("#mpa"); if (im) im.innerHTML = st.cur ? artHtml(st.cur) : `<span class="spin w"></span>`;
  { const b = document.querySelector(".mus9"); if (b) b.classList.toggle("on", !!st.playing); if (view === "music" && $("#dlg").hidden && (document.activeElement || {}).tagName !== "INPUT") { const f0 = document.querySelector(".fav9"); if (f0 && f0.classList.contains("on") !== !!st.playing) { const y = scrollY; render(); scrollTo(0, y) } } }
  if (view === "music") document.querySelectorAll("[data-st]").forEach(b => b.classList.toggle("on", stOn(b.dataset.st, st)));
}
function onTime(t, d) {
  if (!isFinite(d) || (P.state().cur && P.state().cur.k === "live")) { const b = $("#mpbar"); if (b) b.style.width = "100%"; return }
  const f = d ? t / d : 0, b = $("#mpbar"); if (b) b.style.width = (f * 100).toFixed(1) + "%";
  const sk = $("#npseek"); if (sk && !sk.matches(":active")) sk.value = Math.round(f * 1000);
  const a = $("#npt0"), z = $("#npt1"); if (a) a.textContent = mmss2(t); if (z && d) z.textContent = mmss2(d);
}

/* --- 3D : personnage articulé, tournable au doigt --- */
let V3D = null, v3dFail = false;
function load3D() { if (!V3D) V3D = import("./v3d.js").catch(e => { v3dFail = true; V3D = null; throw e }); return V3D }
function webglOk() { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")) } catch (e) { return false } }
// monte la 3D dans box ; appelle ready(ctrl) si tout va bien, sinon garde la 2D
function mount3D(box, id, mp, ms, onPhase, ready) {
  if (!box || v3dFail || !webglOk() || !poseDef(id)) return;
  box.classList.add("ld");
  load3D().then(m => m.mount(box, { id, url: "img/3d/body.glb", def: poseDef(id), solve, lerp, ease, easeR, tempo: tempoOf(id), mp, ms, onPhase }))
    .then(c => { if (!box.isConnected) { c.stop(); return } box.classList.remove("ld"); box.classList.add("on"); ready(c) })
    .catch(() => { box.classList.remove("ld") });
}
const V3BAR = `<div class="v3bar" role="group" aria-label="Angle de vue">${[["3/4", "3/4"], ["face", "Face"], ["profil", "Profil"], ["dos", "Dos"]].map(([k, l]) => `<button data-v3v="${k}">${l}</button>`).join("")}<button data-v3a aria-label="Rotation automatique">360°</button></div>`;

/* --- fiche exercice --- */
let exOpen = null, exCtx = "", sp = null, mphFor = null, myUrl = null, spMode = "anim";
function openEx(id, ctx) {
  if (!EX[id]) return; exOpen = id; exCtx = ctx || ""; renderSheet(true);
  const sh = $("#sheet"); sh.hidden = false; sh.scrollTop = 0; document.body.style.overflow = "hidden";
  setTimeout(() => { const x = sh.querySelector(".x"); if (x) x.focus({ preventScroll: true }) }, 60);
}
function closeEx() { $("#sheet").hidden = true; document.body.style.overflow = ""; exOpen = null; if (sp) { sp.stop(); sp = null } $("#sheetc").innerHTML = ""; delete CH.chx; if (myUrl) { URL.revokeObjectURL(myUrl); myUrl = null } render() }
const IDB = { p: null, open() { return this.p || (this.p = new Promise((res, rej) => { try { const r = indexedDB.open("trace", 1); r.onupgradeneeded = () => r.result.createObjectStore("photos"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error) } catch (e) { rej(e) } })) }, async get(k) { try { const db = await this.open(); return await new Promise(res => { const q = db.transaction("photos").objectStore("photos").get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null) }) } catch (e) { return null } }, async set(k, v) { try { const db = await this.open(); await new Promise(res => { const tx = db.transaction("photos", "readwrite"), os = tx.objectStore("photos"); v == null ? os.delete(k) : os.put(v, k); tx.oncomplete = res; tx.onerror = res }) } catch (e) { } } };
async function showMyPhoto(id) { const el = $("#myph"); if (!el || exOpen !== id) return; const blob = await IDB.get("m:" + id); if (exOpen !== id) return; if (myUrl) { URL.revokeObjectURL(myUrl); myUrl = null } if (blob) { myUrl = URL.createObjectURL(blob); el.innerHTML = `<img class="myimg" src="${myUrl}" alt="Ta machine"><div class="inrow"><button class="btn sec" data-mph="${id}">Changer la photo</button><button class="lnk" data-mphdel="${id}">Supprimer</button></div>` } else el.innerHTML = `<button class="btn sec" style="margin-top:8px" data-mph="${id}">Photographier la machine de ma salle</button>` }
$("#mphoto").addEventListener("change", async e => { const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f || !mphFor) return; const id = mphFor; try { let bmp; try { bmp = await createImageBitmap(f) } catch (err) { bmp = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = URL.createObjectURL(f) }) } const sc = Math.min(1, 1000 / Math.max(bmp.width, bmp.height)), cv = document.createElement("canvas"); cv.width = Math.round(bmp.width * sc); cv.height = Math.round(bmp.height * sc); cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height); const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", .8)); if (blob) { await IDB.set("m:" + id, blob); if (MPU[id]) URL.revokeObjectURL(MPU[id]); delete MPU[id]; if (exOpen === id) { await showMyPhoto6(id); const t = document.querySelector("[data-shm=mine]"); if (t) t.click() } } } catch (err) { } });

/* ================= échauffement / étirements guidés ================= */
const GUIDES = {
  warm: { t: "Échauffement", lab: "Garde le rythme", end: "Tu es chaud. Fais 1 ou 2 séries légères sur le premier exercice, puis attaque tes vraies séries.", steps: [
    { id: "cardio", n: "Marche ou vélo", s: 180, mp: ["quads"], ms: ["calves", "glutes"], x: "Rythme tranquille : tu dois pouvoir parler. Sur le tapis, monte la pente petit à petit." },
    { id: "armcircle", n: "Cercles de bras", s: 30, a: "Vers l’avant", side: "Vers l’arrière", mp: ["delt-front", "delt-side"], ms: ["delt-rear", "traps"], x: "Grands cercles lents, bras tendus. Au signal, change de sens." },
    { id: "jacks", n: "Jumping jacks", s: 40, mp: ["calves", "delt-side"], ms: ["quads", "glutes"], x: "Saute en écartant bras et jambes, puis reviens. Sans saut : écarte une jambe à la fois." },
    { id: "bw-squat", n: "Squats sans charge", s: 40, mp: ["quads", "glutes"], ms: ["hamstrings"], x: "Pieds largeur d’épaules, dos droit, bras devant. Descends en contrôle, remonte sans verrouiller les genoux." },
    { id: "plank", n: "Gainage", s: 30, mp: ["abs"], ms: ["obliques", "delt-front"], x: "Sur les avant-bras, corps bien droit. Serre fessiers et ventre, respire normalement." }] },
  stretch: { t: "Étirements", lab: "Respire, relâche", end: "Bien joué. Bois, mange des protéines dans les 2 h et dors bien : c’est pendant la récup que le muscle se construit.", steps: [
    { id: "st-quad", n: "Quadriceps", s: 60, a: "Jambe droite", side: "Jambe gauche", mp: ["quads"], ms: [], x: "Debout, attrape ta cheville et ramène le talon vers la fesse. Genoux collés, bassin en avant. Tiens-toi à une machine si besoin." },
    { id: "st-ham", n: "Ischio-jambiers", s: 40, mp: ["hamstrings"], ms: ["lowerback", "calves"], x: "Jambes tendues, penche-toi en avant dos plat et laisse descendre les mains. Jamais d’à-coups." },
    { id: "st-chest", n: "Pectoraux", s: 30, mp: ["chest"], ms: ["delt-front", "biceps"], x: "Mains croisées dans le dos, bras tendus : ouvre la poitrine et monte doucement les mains." },
    { id: "st-tri", n: "Triceps", s: 40, a: "Bras droit", side: "Bras gauche", mp: ["triceps"], ms: ["lats"], x: "Main dans le dos, coude vers le plafond. L’autre main pousse doucement le coude vers l’arrière." },
    { id: "st-child", n: "Posture de l’enfant", s: 40, mp: ["lats", "lowerback"], ms: ["delt-rear"], x: "À genoux, fesses sur les talons, bras allongés loin devant, front vers le sol. Respire dans le dos." },
    { id: "st-cobra", n: "Cobra", s: 30, mp: ["abs"], ms: ["obliques"], x: "Sur le ventre, avant-bras au sol, coudes sous les épaules : relève le buste. Hanches au sol, épaules basses." }] }
};
const gMin = k => Math.round(GUIDES[k].steps.reduce((a, s) => a + s.s, 0) / 60);
const G = { k: null, i: 0, end: 0, left: 0, paused: false, iv: null, pl: null, half: false, lastTick: null };
const gBtn = (k, sub, short) => `<button class="gb" data-guide="${k}"><i>${k === "warm" ? `<svg viewBox="0 0 24 24"><path d="M12 3c1 3 4 5 4 9a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-8z"/></svg>` : `<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2"/><path d="M4 9l8 2 8-2M12 11v4l-4 6M12 15l4 6"/></svg>`}</i><span><b>${k === "warm" ? "Échauffement" + (short ? "" : " guidé") : "Étirements" + (short ? "" : " guidés")}</b><small>${gMin(k)} min${sub ? " · " + sub : ""}</small></span>${short ? "" : `<em>${IC.play}</em>`}</button>`;
function guideOpen(k) { if (!GUIDES[k]) return; G.k = k; unlockAudio(); $("#guide").hidden = false; document.body.style.overflow = "hidden"; wake(true); gStep(0) }
function gClose() { clearInterval(G.iv); if (G.pl) { G.pl.stop(); G.pl = null } G.k = null; $("#guide").hidden = true; $("#guidec").innerHTML = ""; if (!exOpen) document.body.style.overflow = ""; wake(view === "work" && !!S.cur) }
function gStep(i) {
  const D = GUIDES[G.k], L = D.steps; i = Math.max(0, i); if (i >= L.length) { gEnd(); return }
  const st = L[i]; G.i = i; G.left = st.s; G.end = Date.now() + st.s * 1000; G.paused = false; G.half = false; G.lastTick = null;
  $("#guidec").innerHTML = `<header class="sh-h"><button class="x" data-gclose aria-label="Fermer">✕</button><div><p>${D.t} · ${i + 1}/${L.length}</p><h2 class="t">${st.n}</h2></div></header>
  <div class="gbars">${L.map((_, j) => `<i class="${j < i ? "d" : ""}">${j === i ? `<u id="gbar"></u>` : ""}</i>`).join("")}</div>
  <div class="stage" id="gstage"><div class="v3" id="gv3"></div><svg class="fig" viewBox="0 0 240 200" id="gsvg" role="img" aria-label="Animation : ${esc(st.n)}"></svg>${V3BAR}<span class="phase e" id="gside">${esc(st.a || D.lab)}</span></div>
  <div class="gtime"><b id="gt">${mmss(st.s)}</b></div><p class="gx">${st.x}</p>
  <div class="npc gctl"><button data-gstep="-1" aria-label="Précédent">${IC.prev}</button><button class="big" data-gtog id="gtog" aria-label="Pause">${IC.pause}</button><button data-gstep="1" aria-label="Suivant">${IC.next}</button></div>
  <p class="mute gnx">${L[i + 1] ? `Ensuite : <b>${L[i + 1].n}</b> · ${L[i + 1].s} s` : "Dernier exercice"}</p>`;
  $("#guide").scrollTop = 0; if (G.pl) G.pl.stop(); const svg = $("#gsvg"); G.pl = svg ? player(svg, st.id, st.mp, st.ms) : null; { const gi = G.i, gk = G.k; mount3D($("#gv3"), st.id, st.mp, st.ms, null, c => { if (G.k !== gk || G.i !== gi || !G.pl) { c.stop(); return } const was = G.pl.playing; G.pl.stop(); G.pl = c; if (!was) c.toggle(); svg.style.visibility = "hidden"; $("#gstage").classList.add("is3d") }) }
  clearInterval(G.iv); G.iv = setInterval(gTick, 200); gTick(); cue("go");
}
function gTick() {
  if (!G.k || G.paused) return; const st = GUIDES[G.k].steps[G.i]; if (!st) return;
  G.left = Math.max(0, (G.end - Date.now()) / 1000); const el = $("#gt"); if (!el) return;
  el.textContent = mmss(Math.ceil(G.left)); const b = $("#gbar"); if (b) b.style.width = (100 * (1 - G.left / st.s)).toFixed(1) + "%";
  const sec = Math.ceil(G.left); if (sec >= 1 && sec <= 3 && G.lastTick !== sec) { G.lastTick = sec; cue("tick") }
  if (st.side && !G.half && G.left <= st.s / 2) { G.half = true; cue("half"); const s = $("#gside"); if (s) { s.textContent = st.side; s.className = "phase r" } }
  if (!G.left) gStep(G.i + 1);
}
function gToggle() { if (!G.k) return; G.paused = !G.paused; if (G.paused) G.left = Math.max(0, (G.end - Date.now()) / 1000); else G.end = Date.now() + G.left * 1000; if (G.pl && G.pl.playing === G.paused) G.pl.toggle(); const t = $("#gtog"); if (t) { t.innerHTML = G.paused ? IC.play : IC.pause; t.setAttribute("aria-label", G.paused ? "Reprendre" : "Pause") } }
function gEnd() {
  const k = G.k, D = GUIDES[k]; clearInterval(G.iv); if (G.pl) { G.pl.stop(); G.pl = null } cue("finish");
  const nx = S.cur ? `<button class="go" data-gclose>Retour à ma séance</button>` : k === "warm" ? `<button class="go" data-gstart>Lancer : ${esc(sNm(pick || nextSid()))}</button><button class="ghost" data-gclose>Fermer</button>` : `<button class="go" data-gclose>Terminer</button>`;
  $("#guidec").innerHTML = `<header class="sh-h"><button class="x" data-gclose aria-label="Fermer">✕</button><div><p>${D.t}</p><h2 class="t">C’est fait</h2></div></header><div class="done-h"><span class="big">✓</span><h1 class="t" style="margin-top:16px">${D.t} terminé${k === "warm" ? "" : "s"}</h1><p class="mute" style="max-width:420px;margin:8px auto 0">${D.end}</p></div>${nx}`;
}

/* ================= photos de progression ================= */
let bAll = false;
let picK = "face", picA = null, picB = null, picNew = "face";
const POSE = { face: "De face", profil: "De profil", dos: "De dos" };
const PU = {};
async function picUrl(id) { if (PU[id]) return PU[id]; const b = await IDB.get("p:" + id); if (!b) return null; return PU[id] = URL.createObjectURL(b) }
function loadPics(root) { (root || document).querySelectorAll("img[data-pic]").forEach(async im => { const u = await picUrl(im.dataset.pic); if (u) im.src = u; else im.classList.add("miss") }) }
async function shrink(f, max) { let bmp; try { bmp = await createImageBitmap(f) } catch (err) { bmp = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = URL.createObjectURL(f) }) } const sc = Math.min(1, max / Math.max(bmp.width, bmp.height)), cv = document.createElement("canvas"); cv.width = Math.round(bmp.width * sc); cv.height = Math.round(bmp.height * sc); cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height); return await new Promise(r => cv.toBlob(r, "image/jpeg", .82)) }
const nearM = (list, key, d) => { let b = null, bd = 1e15; list.forEach(x => { const z = Math.abs(x.d - d); if (z < bd) { bd = z; b = x } }); return b && bd <= 10 * DAY ? b[key] : null };
const sgn = v => (v > 0 ? "+" : v < 0 ? "−" : "") + fmtN(Math.abs(v));
function picsCard() {
  const all = S.pics, last = all[all.length - 1], ago = last ? Math.floor((Date.now() - last.d) / DAY) : null, L = all.filter(p => p.k === picK);
  let cmp = "";
  if (all.length) {
    cmp = "";
    if (L.length >= 2) {
      const a = L.find(p => p.id === picA) || L[0], b = L.find(p => p.id === picB) || L[L.length - 1], opts = sel => L.map(p => `<option value="${p.id}"${p.id === sel.id ? " selected" : ""}>${fmtD(p.d)}</option>`).join("");
      const wa = nearM(S.bw, "kg", a.d), wb = nearM(S.bw, "kg", b.d), ta = nearM(S.waist, "cm", a.d), tb = nearM(S.waist, "cm", b.d), wks = Math.round((b.d - a.d) / (7 * DAY));
      const dl = [wa != null && wb != null ? `<b>${sgn(wb - wa)} kg</b>` : "", ta != null && tb != null ? `<b>${sgn(tb - ta)} cm</b> de taille` : ""].filter(Boolean).join(" · ");
      cmp += `<div class="cmpx" style="--p:50%"><img data-pic="${a.id}" alt="Avant, ${fmtD(a.d)}"><div class="cb"><img data-pic="${b.id}" alt="Après, ${fmtD(b.d)}"></div><i class="hdl"></i><input type="range" class="cmr" min="0" max="100" value="50" aria-label="Glisse pour comparer avant et après"><span class="la">${fmtD(a.d)}</span><span class="lb">${fmtD(b.d)}</span></div><div class="cmps"><select id="pa" aria-label="Photo avant">${opts(a)}</select><select id="pb" aria-label="Photo après">${opts(b)}</select></div><p class="cmpd">${wks >= 1 ? `En ${wks} semaine${wks > 1 ? "s" : ""}` : "Même semaine"}${dl ? " : " + dl : ""}</p>`;
    } else cmp += `<p class="mute">Encore ${2 - L.length} photo${L.length ? "" : "s"} ${POSE[picK].toLowerCase()} pour comparer avant / après.</p>`;
    const months = {}; [...all].reverse().forEach(p => { const k = new Date(p.d).toLocaleDateString("fr-FR", { month: "long", year: "numeric" }); (months[k] = months[k] || []).push(p) });
    cmp += `<details class="pgal"><summary>Toutes les photos (${all.length})</summary>${Object.entries(months).map(([m, l]) => `<h3>${m}</h3><div class="pg">${l.map(p => `<button data-pv="${p.id}" aria-label="Voir la photo du ${fmtD(p.d)}"><img data-pic="${p.id}" alt=""><small>${POSE[p.k]} · ${new Date(p.d).getDate()}</small></button>`).join("")}</div>`).join("")}</details>`;
  }
  const rem = ago == null ? `<p class="cal">Prends tes 3 photos aujourd’hui. Dans 2 mois, tu verras la différence d’un coup d’œil.</p>` : ago >= 28 ? `<p class="cal">Dernière photo il y a ${ago} jours : c’est le moment de ta photo du mois.</p>` : "";
  return `<section class="cardc pics"><h2>Photos <span>${all.length}</span></h2><p class="mute" style="margin-top:0">Une par mois et par pose, le matin, même endroit, même lumière. Elles restent sur ton iPhone.</p>${rem}
  <div class="seg3">${Object.entries(POSE).map(([k, l]) => `<button data-pk="${k}" class="${picK === k ? "on" : ""}" aria-pressed="${picK === k}">${l}</button>`).join("")}</div>
  ${cmp}<button class="btn sec wide" data-padd="${picK}">Prendre la photo ${POSE[picK].toLowerCase()}</button></section>`;
}

/* ================= badges ================= */
const BADGES = [
  ["s1", "Première séance", "1", "Ta première séance validée.", s => [s.n, 1]],
  ["s10", "10 séances", "10", "10 séances au compteur.", s => [s.n, 10]],
  ["s25", "25 séances", "25", "25 séances : c’est devenu une habitude.", s => [s.n, 25]],
  ["s50", "50 séances", "50", "50 séances. Respect.", s => [s.n, 50]],
  ["s100", "100 séances", "100", "100 séances. Niveau machine.", s => [s.n, 100]],
  ["w1", "Semaine parfaite", PW + "/" + PW, PW + " séances dans la même semaine.", s => [s.bestWeek, PW]],
  ["w4", "4 semaines parfaites", "4×", "4 semaines d’affilée à " + PW + " séances.", s => [s.streak, 4]],
  ["t10", "10 tonnes", "10 t", "10 000 kg soulevés au total.", s => [s.ton, 10]],
  ["t50", "50 tonnes", "50 t", "50 000 kg soulevés au total.", s => [s.ton, 50]],
  ["t100", "100 tonnes", "100 t", "100 000 kg soulevés : le poids d’une baleine bleue.", s => [s.ton, 100]],
  ["t250", "250 tonnes", "250 t", "250 000 kg soulevés au total.", s => [s.ton, 250]],
  ["h10", "10 h de marche", "10 h", "10 heures de tapis incliné.", s => [s.walkH, 10]],
  ["h50", "50 h de marche", "50 h", "50 heures de tapis incliné.", s => [s.walkH, 50]],
  ["pu", "Traction sans aide", "0 kg", "Une vraie traction, sans aucune aide.", s => s.pu, s => `Aide actuelle : ${fmtN(curW("assisted-pullup"))} kg`],
  ["dp", "Dip sans aide", "0 kg", "Un vrai dip, sans aucune aide.", s => s.dp, s => `Aide actuelle : ${fmtN(curW("assisted-dip"))} kg`],
  ["pr10", "10 records", "PR", "10 records personnels battus.", s => [s.prs, 10]],
  ["cy1", "Premier cycle", "6 sem", "Un cycle complet de 6 semaines, semaine allégée comprise.", s => [s.cyW, 6]],
  ["day", "Journée parfaite", "4/4", "Les 4 habitudes cochées le même jour.", s => [s.perfect, 1]],
  ["prot", "30 jours protéines", "30 j", "30 jours à environ 130 g de protéines.", s => [s.prot, 30]],
  ["ws3", "−3 cm de taille", "−3", "3 cm de tour de taille en moins depuis ta première mesure.", s => [s.waistDown, 3]],
  ["ph3", "3 mois en photos", "3", "Des photos de progression sur 3 mois différents.", s => [s.picM, 3]]
];
function bStats() {
  const now = Date.now(), s = { n: S.hist.length }, wk = {};
  S.hist.forEach(h => { const k = monday(h.d); wk[k] = (wk[k] || 0) + 1 });
  s.bestWeek = Math.max(0, ...Object.values(wk));
  let best = 0, run = 0, prev = null; Object.keys(wk).map(Number).sort((a, b) => a - b).forEach(k => { if (wk[k] >= PW) { run = run && prev != null && Math.round((k - prev) / (7 * DAY)) === 1 ? run + 1 : 1; best = Math.max(best, run) } else run = 0; prev = k }); s.streak = best;
  s.ton = S.hist.reduce((a, h) => a + volOf(h), 0) / 1000;
  s.walkH = (S.hist.reduce((a, h) => a + (h.cardio && h.cardio.done ? h.cardio.min : 0), 0) + S.extra.reduce((a, x) => a + x.min, 0)) / 60;
  const aid = id => { const f = Math.max(1, num(S.ex[id] && S.ex[id].first, EX[id].start)); return S.hist.some(h => h.ex.some(x => x.id === id && x.s.some(p => p[0] <= 0 && p[1] >= 1))) ? [f, f] : [Math.min(f * .95, Math.max(0, f - curW(id))), f] };
  s.pu = aid("assisted-pullup"); s.dp = aid("assisted-dip");
  let prs = 0; const bb = {}; S.hist.forEach(h => { if (h.deload) return; h.ex.forEach(x => { const ex = EX[x.id]; if (!ex || !x.s.length || ex.type === "cardio") return; const v = Math.max(...x.s.map(p => score(ex, p[0], p[1]))); if (bb[x.id] != null && v > bb[x.id]) prs++; if (bb[x.id] == null || v > bb[x.id]) bb[x.id] = v }) }); s.prs = prs;
  s.cyW = S.cycle0 ? Math.min(Math.max(0, Math.round((monday(now) - monday(S.cycle0)) / (7 * DAY))), Math.floor(S.hist.length / 3)) : 0;
  const dv = Object.values(S.days); s.prot = dv.filter(d => d.p).length; s.perfect = dv.some(d => d.p && d.s && d.e && d.z) ? 1 : 0;
  s.waistDown = S.waist.length ? Math.max(0, S.waist[0].cm - Math.min(...S.waist.map(w => w.cm))) : 0;
  s.picM = new Set(S.pics.map(p => dkey(p.d).slice(0, 7))).size;
  return s;
}
function checkBadges(quiet) { const st = bStats(), nw = []; BADGES.forEach(b => { const [v, t] = b[4](st); if (v >= t && !S.badges[b[0]]) { S.badges[b[0]] = Date.now(); nw.push(b); if (!quiet) addLog("Badge débloqué : " + b[1] + ".") } }); if (nw.length) save(); return nw }
function bump() { const nb = checkBadges(), up = lvlCheck(); if (up && !nb.length) { lvlToast(up); return } if (nb.length) { toast(`<span class="md on sm">${esc(nb[0][2])}</span><span><small>Nouveau badge</small><b>${esc(nb[0][1])}</b></span>`); cue("pr") } }
function toast(html) { const t = $("#toast"); t.innerHTML = html; t.hidden = false; clearTimeout(toast.tm); toast.tm = setTimeout(() => { t.hidden = true }, 3500) }
function badgesCard() {
  const st = bStats(), n = BADGES.filter(b => S.badges[b[0]]).length, pr = b => { const [v, t] = b[4](st); return S.badges[b[0]] ? 2 + S.badges[b[0]] / 1e15 : Math.min(.99, v / t) };
  const L = bAll ? BADGES : [...BADGES].sort((a, b) => pr(b) - pr(a)).slice(0, 6);
  return `<section class="cardc"><h2>Badges <span>${n}/${BADGES.length}</span></h2><div class="bdg">${L.map(b => { const on = !!S.badges[b[0]], [v, t] = b[4](st); return `<button data-bd="${b[0]}" class="${on ? "on" : ""}" aria-label="${esc(b[1])}${on ? ", débloqué" : ""}"><span class="md${on ? " on" : ""}">${esc(b[2])}</span><small>${esc(b[1])}</small>${on ? "" : `<span class="mt"><i style="width:${Math.min(100, v / t * 100).toFixed(0)}%"></i></span>`}</button>` }).join("")}</div><button class="next" data-ball>${bAll ? "Réduire" : `Voir les ${BADGES.length} badges`}</button></section>`;
}
function badgeInfo(id) { const b = BADGES.find(x => x[0] === id); if (!b) return; const st = bStats(), [v, t] = b[4](st), on = S.badges[id]; ask(`<div style="text-align:center"><span class="md big${on ? " on" : ""}">${esc(b[2])}</span><h2 style="margin:12px 0 4px">${esc(b[1])}</h2><p class="mute" style="margin:0">${esc(b[3])}</p><p style="margin:12px 0 0;font-weight:800">${on ? "Débloqué le " + fmtD(on) : b[5] ? b[5](st) : `${fmtN(Math.min(v, t))} / ${t}`}</p></div>`, [["OK", "pri", () => { }]]) }

/* ================= lancement ================= */
function launchToday(force) {
  if (!S.onb) return; if (S.cur) { view = "work"; return }
  const t = dkey(Date.now()), y = dkey(Date.now() - DAY);
  if (S.hist.some(h => dkey(h.d) === t)) return;
  const y2 = dkey(Date.now() - 2 * DAY);
  if (!force && S.hist.some(h => dkey(h.d) === y) && S.hist.some(h => dkey(h.d) === y2)) return;
  start(nextSid());
}

/* ================= sauvegarde complète (données + photos + musiques) ================= */
// ce qui n'est pas encore dans une sauvegarde
function unsaved() { const b = S.lastBackup || 0, ns = S.hist.filter(h => h.d > b).length, np = S.pics.filter(p => p.d > b).length, nm = S.bw.filter(x => x.d > b).length + S.waist.filter(x => x.d > b).length; const txt = [ns && `${ns} séance${ns > 1 ? "s" : ""}`, np && `${np} photo${np > 1 ? "s" : ""}`, nm && `${nm} mesure${nm > 1 ? "s" : ""}`].filter(Boolean).join(", "); return { n: ns + np + nm, ns, np, nm, txt: txt || "Rien" } }
const backupDue = () => { const u = unsaved(), g = ghGet(); if (g && g.last && !g.err && Date.now() - g.last < 7 * DAY) return false; return u.n > 0 && (S.hist.length >= 2 || S.pics.length) && Date.now() - (S.lastBackup || 0) > 7 * DAY };
function backupBanner() { if (!backupDue()) return ""; const u = unsaved(), ago = S.lastBackup ? Math.floor((Date.now() - S.lastBackup) / DAY) : null; return `<button class="bkb" data-export><span class="bki">${ICO.save}</span><span><b>Sauvegarde ta progression</b><small>${u.txt} pas encore à l’abri${ago != null ? ` · dernière il y a ${ago} j` : ""}</small></span><span class="gch">›</span></button>` }

const BK = "TRACEBK1";
async function idbKeys(dbo, store) { try { const db = await dbo.open(); return await new Promise(res => { const q = db.transaction(store).objectStore(store).getAllKeys(); q.onsuccess = () => res(q.result || []); q.onerror = () => res([]) }) } catch (e) { return [] } }
const fmtMo = n => n >= 1048576 ? fmtN(n / 1048576) + " Mo" : Math.max(1, Math.round(n / 1024)) + " Ko";
async function exportData() {
  toast(`<span><small>Sauvegarde</small><b>Préparation du fichier…</b></span>`);
  const files = [], parts = []; let off = 0, np = 0, na = 0;
  for (const [db, dbo, store] of [["p", IDB, "photos"], ["a", AUD, "files"]]) for (const k of await idbKeys(dbo, store)) { if (typeof k !== "string") continue; const b = await dbo.get(k); if (!(b instanceof Blob)) continue; files.push({ db, k, t: b.type || "", n: b.size, o: off }); parts.push(b); off += b.size; db === "p" ? np++ : na++ }
  const head = new TextEncoder().encode(JSON.stringify({ v: 1, d: Date.now(), state: S, files })), pre = BK + String(head.length).padStart(12, "0");
  const blob = new Blob([pre, head, ...parts], { type: "application/octet-stream" }), name = "trace-sauvegarde-" + dkey(Date.now()) + ".trace";
  toast(`<span><small>Sauvegarde prête · ${fmtMo(blob.size)}</small><b>${S.hist.length} séances, ${np} photo${np > 1 ? "s" : ""}, ${na} musique${na > 1 ? "s" : ""}</b></span>`);
  const ok = () => { S.lastBackup = Date.now(); save(); render(); toast(`<span><small>Sauvegarde faite</small><b>Tout est à l’abri</b></span>`) };
  try { const f = new File([blob], name, { type: "application/octet-stream" }); if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: "Sauvegarde TRACÉ" }).then(ok).catch(e => { if (!e || e.name !== "AbortError") ok() }); return } } catch (e) { }
  S.lastBackup = Date.now(); save();
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 4000); render();
}
async function importFile(f) {
  let st, files = [], base = 0;
  try {
    const pre = await f.slice(0, 20).text();
    if (pre.startsWith(BK)) { const hl = parseInt(pre.slice(8), 10); const h = JSON.parse(await f.slice(20, 20 + hl).text()); st = clean(h.state); files = (Array.isArray(h.files) ? h.files : []).filter(x => x && ["p", "a"].includes(x.db) && /^[\w:.-]{1,80}$/.test(String(x.k)) && num(x.n) >= 0 && num(x.o) >= 0); base = 20 + hl }
    else st = clean(JSON.parse(await f.text()));
    st.onb = true;
  } catch (err) { ask(`<h2>Fichier illisible</h2><p class="mute">Choisis un fichier de sauvegarde créé par TRACÉ (.trace, ou .json pour les anciennes).</p>`, [["OK", "pri", () => { }]]); return }
  const np = files.filter(x => x.db === "p").length, na = files.filter(x => x.db === "a").length;
  ask(`<h2>Restaurer cette sauvegarde ?</h2><p class="mute">${st.hist.length} séances${np ? `, ${np} photo${np > 1 ? "s" : ""}` : ""}${na ? `, ${na} musique${na > 1 ? "s" : ""}` : ""}. Tes données actuelles seront remplacées.</p>`, [["Restaurer", "pri", async () => {
    toast(`<span><small>Restauration</small><b>Un instant…</b></span>`);
    for (const x of files) { try { const b = new Blob([await f.slice(base + num(x.o), base + num(x.o) + num(x.n)).arrayBuffer()], { type: String(x.t || "") }); await (x.db === "p" ? IDB : AUD).set(String(x.k), b) } catch (e) { } }
    for (const k in PU) { URL.revokeObjectURL(PU[k]); delete PU[k] }
    S = st; if (!S.lvl) S.lvl = level(xpTotal()).L; save(); view = "home"; render(); toast(`<span><small>C’est bon</small><b>Sauvegarde restaurée</b></span>`)
  }], ["Annuler", "", () => { }]]);
}

/* ================= rappels dans le Calendrier ================= */
const WD = [["MO", "Lu"], ["TU", "Ma"], ["WE", "Me"], ["TH", "Je"], ["FR", "Ve"], ["SA", "Sa"], ["SU", "Di"]];
function icsBuild() {
  const r = S.set.rem, [hh, mm] = r.time.split(":").map(Number), now = new Date(), dur = estMin(sessEx(nextSid()).filter(id => EX[id].type !== "cardio")) + cdMin();
  const pad = n => String(n).padStart(2, "0"), fmt = d => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""), al = (tr, txt) => ["BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + txt, "TRIGGER:" + tr, "END:VALARM"];
  const ev = [];
  r.days.forEach(i => { const d = new Date(now); d.setHours(hh, mm, 0, 0); let add = (i - (d.getDay() + 6) % 7 + 7) % 7; if (add === 0 && d < now) add = 7; d.setDate(d.getDate() + add); const e = new Date(d.getTime() + dur * 60000);
    ev.push("BEGIN:VEVENT", `UID:trace-${WD[i][0]}-${stamp}@trace-muscu`, "DTSTAMP:" + stamp, "DTSTART:" + fmt(d), "DTEND:" + fmt(e), "RRULE:FREQ=WEEKLY;BYDAY=" + WD[i][0], "SUMMARY:Muscu · séance TRACÉ", "LOCATION:Basic-Fit", "DESCRIPTION:Ouvre TRACÉ : ta séance du jour est prête. Échauffement guidé\\, tes séries\\, puis le tapis incliné.", ...al("-PT60M", "Séance dans 1 h : prépare ton sac"), ...al("PT0M", "C’est l’heure de ta séance"), "END:VEVENT") });
  if (r.photo) { const d = new Date(now.getFullYear(), now.getMonth() + 1, 1, 9, 0); ev.push("BEGIN:VEVENT", `UID:trace-photo-${stamp}@trace-muscu`, "DTSTAMP:" + stamp, "DTSTART:" + fmt(d), "DTEND:" + fmt(new Date(d.getTime() + 600000)), "RRULE:FREQ=MONTHLY;BYMONTHDAY=1", "SUMMARY:Photo du mois + pesée · TRACÉ", "DESCRIPTION:À jeun\\, même endroit\\, même lumière. Ajoute-les dans TRACÉ → Progrès.", ...al("PT0M", "Photo du mois et pesée"), "END:VEVENT") }
  const fold = l => { const o = []; let s = l; while (s.length > 60) { o.push(s.slice(0, 60)); s = s.slice(60) } o.push(s); return o.join("\r\n ") };
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TRACE//muscu//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:TRACÉ", ...ev, "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
}
function icsOpen(share) {
  if (!S.set.rem.days.length && !S.set.rem.photo) { ask(`<h2>Aucun jour choisi</h2><p class="mute">Choisis au moins un jour de séance.</p>`, [["OK", "pri", () => { }]]); return }
  const txt = icsBuild(), blob = new Blob([txt], { type: "text/calendar;charset=utf-8" }), name = "trace-seances.ics";
  if (share) { try { const f = new File([blob], name, { type: "text/calendar" }); if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: "Séances TRACÉ" }).catch(() => { }); return } } catch (e) { } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); if (share) a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 4000);
}
function remCard() {
  const r = S.set.rem;
  return `<section class="cardc"><h2>Rappels de séance</h2><p class="mute" style="margin-top:0">Tes séances dans le Calendrier de ton iPhone, avec une alerte 1 h avant et une à l’heure pile.</p>
  <div class="d7">${WD.map(([c, l], i) => `<button data-rday="${i}" class="${r.days.includes(i) ? "on" : ""}" aria-pressed="${r.days.includes(i)}">${l}</button>`).join("")}</div>
  <div class="opt"><b>Heure de la séance</b><input type="time" id="rtime" class="fi" value="${r.time}" aria-label="Heure de la séance"></div>
  <button class="opt" data-rphoto><span><b>Photo du mois</b><br><small class="mute">Le 1er de chaque mois à 9 h : photo et pesée.</small></span><i class="sw${r.photo ? " on" : ""}"></i></button>
  <div class="inrow" style="margin-top:6px"><button class="btn" data-ics>Ajouter à mon Calendrier</button><button class="btn sec" data-icsshare>Partager le fichier</button></div>
  <p class="mute" style="margin:10px 0 0">${r.days.length} séance${r.days.length > 1 ? "s" : ""} par semaine${r.days.length !== PW ? ` (le programme est prévu pour ${PW})` : ""}. Si tu changes de jours plus tard, supprime d’abord les anciens événements « Muscu · séance TRACÉ » dans Calendrier.</p></section>`;
}

/* ================= niveaux et XP ================= */
const XPR = { set: 10, sess: 50, min: 1, pr: 25, badge: 100, hab: 5, pic: 20 };
const RANKS = ["Recrue", "Habitué", "Solide", "Athlète", "Machine", "Élite", "Légende", "Mythe"];
const sessXP = h => XPR.sess + h.ex.reduce((a, x) => a + x.s.length, 0) * XPR.set + (h.cardio && h.cardio.done ? h.cardio.min : 0) * XPR.min;
function xpTotal() { const st = bStats(); return S.hist.reduce((a, h) => a + sessXP(h), 0) + S.extra.reduce((a, x) => a + x.min, 0) * XPR.min + st.prs * XPR.pr + Object.keys(S.badges).length * XPR.badge + Object.values(S.days).reduce((a, d) => a + ["p", "s", "e", "z"].filter(k => d[k]).length, 0) * XPR.hab + S.pics.length * XPR.pic }
const lvCost = L => 200 + 100 * (L - 1);
const rankOf = L => RANKS[Math.min(RANKS.length - 1, Math.floor(L / 5))];
function level(xp) { let L = 1, base = 0; while (xp >= base + lvCost(L)) { base += lvCost(L); L++ } return { L, cur: xp - base, need: lvCost(L), rank: rankOf(L), xp } }
const fmtXP = n => Math.round(n).toLocaleString("fr-FR");
function lvlCheck() { const lv = level(xpTotal()); if (lv.L > S.lvl) { const up = lv.L, nr = rankOf(up) !== rankOf(S.lvl); S.lvl = up; save(); return { L: up, nr: nr ? lv.rank : "" } } if (lv.L < S.lvl) { S.lvl = lv.L; save() } return null }
function lvlToast(u) { toast(`<span class="md on sm">${u.L}</span><span><small>Niveau supérieur${u.nr ? " · nouveau rang" : ""}</small><b>Niveau ${u.L}${u.nr ? " · " + esc(u.nr) : ""}</b></span>`); cue("pr") }
function lvlCard() {
  const lv = level(xpTotal()), nxt = Math.ceil((lv.L + 1) / 5) * 5, nextR = lv.L < 35 ? `Prochain rang : <b>${rankOf(nxt)}</b> au niveau ${nxt}.` : "Rang maximum atteint.";
  return `<section class="cardc lvl"><div class="lvh"><span class="md big on">${lv.L}</span><div><p class="kick">Niveau ${lv.L}</p><h2 class="t">${lv.rank}</h2><p class="mute" style="margin:2px 0 0">${fmtXP(lv.xp)} XP au total</p></div></div>
  <div class="meter"><i style="width:${(lv.cur / lv.need * 100).toFixed(1)}%"></i></div><div class="ml"><span>${fmtXP(lv.cur)} / ${fmtXP(lv.need)} XP</span><span>encore ${fmtXP(lv.need - lv.cur)} XP</span></div>
  <p class="mute" style="margin:8px 0 0">${nextR}</p>
  <details class="xpd"><summary>Comment gagner de l’XP <span>›</span></summary><ul class="sum"><li><span>Chaque série validée</span><b>+${XPR.set}</b></li><li><span>Chaque séance terminée</span><b>+${XPR.sess}</b></li><li><span>Chaque minute de tapis incliné</span><b>+${XPR.min}</b></li><li><span>Chaque record battu</span><b>+${XPR.pr}</b></li><li><span>Chaque badge</span><b>+${XPR.badge}</b></li><li><span>Chaque habitude cochée</span><b>+${XPR.hab}</b></li><li><span>Chaque photo de progression</span><b>+${XPR.pic}</b></li></ul></details></section>`;
}

/* ================= rendu ================= */
let minis = [];
function applyTheme() { const t = S.set.theme; document.documentElement.dataset.theme = t; const light = t === "light" || (t === "auto" && matchMedia("(prefers-color-scheme: light)").matches); const mt = document.querySelector('meta[name="theme-color"]'); if (mt) mt.content = light ? "#f3f2ee" : "#0e1013" }
function render() {
  if (!S.onb) view = "onb"; else if (view === "onb") view = S.cur ? "work" : "home";
  if (view === "work" && !S.cur) view = "home";
  applyTheme(); minis.forEach(p => p.stop()); minis = [];
  for (const k in CH) if (k !== "chx") { delete CH[k]; delete CHD[k] }
  const oldF = holdFilms($("#app"));
  document.body.classList.toggle("inwork", view === "work");
  $("#app").innerHTML = view === "onb" ? onb() : view === "home" ? home() : view === "work" ? workout() : view === "done" ? doneV() : view === "prog" ? prog() : view === "coach" ? (pTab = "coach", view = "prog", prog()) : view === "music" ? musicV() : view === "mpl" ? mplV() : view === "club" ? clubV() : settings();
  backFilms($("#app"), oldF);
  document.querySelector("nav").hidden = view === "onb" || view === "work";
  const nv = view === "work" || view === "done" || view === "club" ? "home" : view === "mpl" ? "music" : view; document.querySelectorAll("nav button").forEach(b => b.classList.toggle("on", b.dataset.view === nv));
  const k = view === "work" ? S.cur.sid : view === "done" && lastDone && SESS[lastDone.ent.sid] ? lastDone.ent.sid : pick || (S.cur && S.cur.sid) || nextSid(); document.body.style.cssText = sv(k);
  document.querySelectorAll("svg[data-anim]").forEach(s => { const id = s.dataset.anim; minis.push(player(s, id, EX[id].mp, EX[id].ms)) });
  ro.disconnect(); document.querySelectorAll(".fig svg").forEach(s => ro.observe(s));
  wake((view === "work" && !!S.cur) || !!G.k); loadPics($("#app")); loadMyPh($("#app"));
  if ($("#snapl")) fillSnaps();
  const ps = $("#pstat"); if (ps) { const st = navigator.storage; (st && st.persisted ? st.persisted() : Promise.resolve(null)).then(v => { if (v === false && st.persist) return st.persist(); return v }).then(v => { ps.textContent = v ? "protégé" : v === false ? "non protégé : sauvegarde souvent" : "inconnu" }).catch(() => { ps.textContent = "inconnu" }) }
}
setTimeout(() => { snapSave(); ghBackup(false) }, 5000);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") ghBackup(false) });
setInterval(() => { if (view === "work" && S.cur) { const el = $("#elapsed"); if (el) el.textContent = mmss((Date.now() - S.cur.start) / 1000) } }, 1000);

/* ================= repos / chrono ================= */
const T = { end: 0, dur: 1, iv: null, lab: "Repos", next: "", beeped: false };
const PEP = ["Respire, relâche les épaules. La prochaine sera propre.", "Bois une gorgée d’eau.", "Visualise la prochaine série : descente lente, contrôle total.", "Chaque rep propre, c’est du muscle en plus.", "C’est maintenant que ton physique d’été se construit.", "Concentre-toi sur le muscle qui travaille, pas sur la charge.", "Les 2 dernières reps sont celles qui comptent le plus.", "Personne ne te regarde : donne tout, proprement."];
function coachLine() {
  const c = S.cur; if (!c) return "";
  const it = c.items[c.open] || c.items.find(x => !isDone(x) && !x.cardio); if (!it || it.cardio) return PEP[Math.floor(Math.random() * PEP.length)];
  const left = it.sets.filter(z => !z.done).length, ex = EX[it.id];
  if (!left) return "Exercice bouclé. Bien joué, on enchaîne.";
  if (left === 1) return PH.drop && !isComp(it.id) && ex.inc ? "Dernière série en dégressive : jusqu’à l’échec, −30 %, et tu continues." : "Dernière série : tout ce qu’il te reste, technique propre.";
  const r = recOf(it.id), nx = it.sets.find(z => !z.done);
  const cb = Math.max(r ? r.v : -1e9, ...it.sets.filter(z => z.done).map(z => score(ex, num(z.w), num(z.r))));
  if (r && nx && ex.inc && score(ex, num(nx.w), num(nx.r)) > cb + .01) return `Cette série peut être un record : ${setTxt(ex, [nx.w, nx.r])}. Vas-y.`;
  return PEP[Math.floor(Math.random() * PEP.length)];
}
function rest(sec, lab, next) { T.hold = null; T.go = null; T.card = null; T.coach = lab === "Repos" || lab === "Superset" ? coachLine() : ""; T.beeped = false; T.lastTick = null; T.half = false; T.dur = sec; T.lab = lab || "Repos"; T.next = next || ""; T.end = Date.now() + sec * 1000; clearInterval(T.iv); T.iv = setInterval(tick, 200); tick() }
function holdEnd(sec) { const h = T.hold, c = S.cur; T.hold = null; if (!h || !c) return stopT(); const [i, j] = ij(h).map(Number), x = c.items[i] && c.items[i].sets[j]; stopT(); if (!x) return; x.r = Math.max(1, Math.round(sec)); save(); render(); const b = document.querySelector(`.bar8 [data-done="${h}"]`); if (b) b.click() }
// cardio arrêté avant la fin : on garde les minutes vraiment faites
function cardEnd() { const c = S.cur, it = c && c.items[T.card], m = Math.floor((T.dur - Math.max(0, T.end - Date.now()) / 1000) / 60 + .02); T.card = null; stopT(); if (!it || !it.cardio || m < 1) return; it.cardio.min = Math.max(1, Math.min(it.cardio.min, m)); it.cardio.done = true; save(); render() }
function stopT() { T.end = 0; clearInterval(T.iv); $("#rest").hidden = true; document.body.classList.remove("resting") }
function tick() {
  if (!T.end) { stopT(); return } const left = Math.max(0, (T.end - Date.now()) / 1000), el = $("#rest"); el.hidden = false; document.body.classList.add("resting"); el.classList.toggle("zero", !left); el.classList.toggle("hold", !!T.hold); { const k = el.querySelector(".sk"), tx = T.hold ? "J’ai lâché" : T.card != null ? "J’ai fini" : T.go != null ? "Exercice suivant" : left ? "Passer" : "Fermer"; if (k.textContent !== tx) k.textContent = tx }
  $("#rtime").textContent = left ? mmss(Math.ceil(left)) : "Go"; $("#rlab").textContent = left ? T.lab : (T.lab === "Repos" ? "C’est reparti" : "Terminé, bravo"); $("#rnext").textContent = T.next; const rc = $("#rcoach"); if (rc) rc.textContent = left ? (T.coach || "") : "";
  $("#rring").style.strokeDashoffset = (175.9 * (1 - Math.min(1, left / T.dur))).toFixed(1);
  const sec = Math.ceil(left); if (sec >= 1 && sec <= 3 && T.lastTick !== sec) { T.lastTick = sec; cue("tick") }
  if ((T.lab === "Tapis incliné" || T.lab === "Escalier") && !T.half && left <= T.dur / 2 && left > 3) { T.half = true; cue("half") }
  if (!left && T.hold) { cue("finish"); holdEnd(T.dur); return }
  if (!left) { if (!T.beeped) { T.beeped = true; cue(T.lab === "Repos" ? "go" : "finish") } if (Date.now() - T.end > 15000) stopT() }
}
let wl = null; async function wake(on) { try { if (on && S.set.wake && "wakeLock" in navigator && !wl && document.visibilityState === "visible") { wl = await navigator.wakeLock.request("screen"); wl.addEventListener("release", () => { wl = null }) } else if ((!on || !S.set.wake) && wl) { const w = wl; wl = null; await w.release() } } catch (e) { wl = null } }
let AC = null, MG = null;
function unlockAudio() { try { if (navigator.audioSession && !P.state().cur && navigator.audioSession.type !== "ambient") navigator.audioSession.type = "ambient" } catch (e) { } try { if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (C) { AC = new C(); MG = AC.createGain(); MG.connect(AC.destination); const b = AC.createBuffer(1, 1, 22050), src = AC.createBufferSource(); src.buffer = b; src.connect(AC.destination); src.start(0) } } if (AC && AC.state === "suspended") AC.resume() } catch (e) { } }
const VOL = { low: .22, mid: .5, high: .95 };
const CUES = { rest: [[659, 0, .16], [523, .11, .26]], tick: [[1046, 0, .06, "triangle", .7]], go: [[523, 0, .11], [659, .08, .11], [784, .16, .12], [1046, .24, .34]], done: [[784, 0, .13], [988, .1, .13], [1175, .2, .32]], half: [[880, 0, .14], [880, .2, .18]], finish: [[523, 0, .15], [659, .13, .15], [784, .26, .15], [1046, .39, .55]], pr: [[1318, 0, .1, "triangle"], [1568, .08, .1, "triangle"], [2093, .16, .4, "triangle"]] };
const CUEMAP = { rest: "rest", tick: "tick", go: "go", half: "go", done: "done", finish: "done", pr: "done" };
function cue(k, force) { if (!AC || !MG || (!force && (!S.set.sound || !S.set.cues[CUEMAP[k]]))) return; P.duck(1100); try { MG.gain.value = VOL[S.set.vol] || .5; const t = AC.currentTime + .02; (CUES[k] || []).forEach(([f, dl, d, ty, g]) => { const o = AC.createOscillator(), gn = AC.createGain(); o.type = ty || "sine"; o.frequency.setValueAtTime(f, t + dl); o.connect(gn); gn.connect(MG); gn.gain.setValueAtTime(.0001, t + dl); gn.gain.exponentialRampToValueAtTime(g || 1, t + dl + .012); gn.gain.exponentialRampToValueAtTime(.0001, t + dl + d); o.start(t + dl); o.stop(t + dl + d + .03) }) } catch (e) { } }

/* ================= dialogues ================= */
function ask(html, acts) { $("#dlgb").innerHTML = html; const a = $("#dlga"); a.innerHTML = ""; acts.forEach(([l, c, fn]) => { const b = document.createElement("button"); b.textContent = l; if (c) b.className = c; b.onclick = () => { $("#dlg").hidden = true; fn() }; a.appendChild(b) }); $("#dlg").hidden = false; a.firstChild.focus() }
$("#dlg").addEventListener("click", e => { if (e.target.id === "dlg") $("#dlg").hidden = true });

function finish(force) {
  const c = S.cur, items = c.items.filter(it => !it.cardio && it.sets.some(s => s.done)), ci = c.items.findIndex(it => it.cardio), cit = c.items[ci];
  if (!items.length && !(cit && cit.cardio.done)) { ask(`<h2>Rien de validé</h2><p class="mute">Valide au moins une série avec « Série faite » pour enregistrer la séance.</p>`, [["OK", "pri", () => { }]]); return }
  if (cit && !cit.cardio.done && !force) { ask(`<h2>Et le cardio ?</h2><p class="mute">Il est obligatoire : c’est lui qui fait fondre le gras sur tes abdos et tes poignées d’amour. ${cit.cardio.mode === "esc" ? `Escalier : ${cit.cardio.min} min, niveau ${cit.cardio.niv}.` : `Tapis : ${cit.cardio.min} min, pente ${fmtN(cit.cardio.pente)} %.`}</p>`, [["Je le fais maintenant", "pri", () => { c.open = ci; save(); render(); const el = $(`[data-card="${ci}"]`); if (el) el.scrollIntoView({ block: "start" }) }], ["Enregistrer sans cardio", "", () => finish(true)]]); return }
  const mn = Math.max(1, Math.round((Date.now() - c.start) / 60000)), res = items.filter(it => !it.light).map(it => [EX[it.id], nextFor(EX[it.id], it)]), nc = cit && !(cit.cardio.short && cit.cardio.done) ? nextCardio(cit.cardio, cit.feel) : null;
  const prs = c.deload ? [] : items.filter(it => { if (it.light) return false; const ex = EX[it.id], ser = exSeries(it.id); if (!ser.length) return false; const prev = Math.max(...ser.map(p => p.v)); return Math.max(...it.sets.filter(s => s.done).map(s => score(ex, num(s.w), num(s.r)))) > prev }).map(it => EX[it.id].n);
  const ent = { d: c.start, sid: c.sid, dur: Math.min(mn, 240), deload: !!c.deload, ex: items.map(it => ({ id: it.id, s: it.sets.filter(s => s.done).map(s => [num(s.w), num(s.r)]), f: it.feel, ...(it.light ? { r: 1 } : {}) })), cardio: cit ? { ...cleanC(cit.cardio), done: !!cit.cardio.done } : null };
  const next = [], xp0 = xpTotal();
  // volume : deux séances faciles de suite sur un exercice = une série de plus ; deux trop dures = une de moins
  if (!c.deload && !(c.forme < 0)) items.forEach(it => { const id = it.id, e = EX[id], dn = it.sets.filter(z => z.done); if (it.light || !dn.length) return; const all = dn.length === it.sets.length, low = dn.reduce((a, z) => a + num(z.r), 0) / dn.length < e.min; let k = S.volc[id] || 0; k = it.feel === "easy" && all ? Math.max(0, k) + 1 : it.feel === "hard" && low ? Math.min(0, k) - 1 : 0;
    if (k >= 2 && (S.vol[id] || 0) < 2) { S.vol[id] = (S.vol[id] || 0) + 1; k = 0; addLog(`${e.n} : une série de plus la prochaine fois, tu en as sous le pied.`); next.push([e.n, "une série de plus", true]) } else if (k <= -2 && (S.vol[id] || 0) > -1) { S.vol[id] = (S.vol[id] || 0) - 1; k = 0; addLog(`${e.n} : une série de moins pour mieux récupérer.`) }
    if (!S.vol[id]) delete S.vol[id]; if (k) S.volc[id] = k; else delete S.volc[id] });
  if (!c.deload) res.forEach(([ex, n]) => { const old = S.ex[ex.id]; S.ex[ex.id] = n; const up = ex.assist ? n.w < n.lw : n.w > n.lw; next.push([ex.n, !ex.inc ? n.tgt[0] + " " + unitL(ex) : n.w !== n.lw ? `${fmtN(n.lw)} → ${fmtN(n.w)} kg${ex.assist ? " d’aide" : ""}` : `${fmtN(n.w)} kg · vise ${n.tgt.join("/")}`, up]); if (old && n.w !== n.lw) addLog(`${ex.n} : ${fmtN(n.lw)} → ${fmtN(n.w)} kg${ex.assist ? " d’aide" : ""}. ${n.msg}`); else if (n.msg.startsWith("Bloqué")) addLog(`${ex.n} : ${n.msg}`) });
  else res.forEach(([ex]) => next.push([ex.n, "charge normale reprise", false]));
  if (nc && cit.cardio.mode === "esc") { if (nc.ce.min !== S.ce.min || nc.ce.niv !== S.ce.niv) addLog(`Escalier : ${nc.msg} Prochain : ${nc.ce.min} min, niveau ${nc.ce.niv}.`); next.push(["Escalier", `${nc.ce.min} min · niveau ${nc.ce.niv}`, nc.ce.min > S.ce.min || nc.ce.niv > S.ce.niv]); S.ce = nc.ce; S.cdMsg = nc.msg }
  else if (nc) { if (nc.cd.min !== S.cd.min || nc.cd.pente !== S.cd.pente || nc.cd.vit !== S.cd.vit) addLog(`Tapis incliné : ${nc.msg} Prochaine : ${nc.cd.min} min, pente ${fmtN(nc.cd.pente)} %, ${fmtN(nc.cd.vit)} km/h.`); next.push(["Tapis incliné", `${nc.cd.min} min · ${fmtN(nc.cd.pente)} %`, nc.cd.min > S.cd.min || nc.cd.pente > S.cd.pente]); S.cd = nc.cd; S.cdMsg = nc.msg }
  { const ng = items.find(it => it.id === "neg-pullup"), pu = items.find(it => it.id === "pullup"), rr = x => x.sets.filter(z => z.done).map(z => num(z.r));
    if (ng && !c.deload && rr(ng).length >= Math.min(3, ng.sets.length) && rr(ng).every(r => r >= 5)) { S.pull = 1; next.push(["Tractions", "tente ta première vraie", true]); addLog("Négatives validées : la prochaine fois, tente de vraies tractions.") }
    else if (pu && Math.max(...rr(pu)) < 1) { S.pull = 0; next.push(["Tractions", "on repasse aux négatives", false]) } }
  if (prs.length) addLog("Record battu : " + prs.join(", ") + ".");
  if (!S.cycle0) S.cycle0 = c.start;
  S.hist.push(ent); if (S.hist.length > 400) S.hist = S.hist.slice(-400);
  setTimeout(() => { snapSave(); ghBackup(false, true) }, 1200);
  S.cur = null; pick = null; stopT(); autoAdapt(); const nb = checkBadges(), xp1 = xpTotal(), l0 = level(xp0), l1 = level(xp1); S.lvl = Math.max(S.lvl, l1.L); save(); cue("finish"); if (prs.length || nb.length || l1.L > l0.L) setTimeout(() => cue("pr"), 900); lastDone = { ent, prs, next, nb, xp: [xp0, xp1] }; view = "done"; render(); scrollTo(0, 0);
}
function start(sid) { const dl = cycle().deload && S.hist.length > 0; const pl = dayPlan(sid), cid = SESS[sid].ex.find(id => EX[id].type === "cardio"), cit = mkItem(cid, dl); if (pl.cardio < cit.cardio.min) { cit.cardio.min = pl.cardio; cit.cardio.short = 1 } S.cur = { sid, start: Date.now(), open: 0, deload: dl, forme: formeNow(), items: [...pl.L.map(x => mkItem(x.id, dl, x)), cit] }; save(); view = "work"; render(); scrollTo(0, 0) }
function nextInfo(c, i, j) { const it = c.items[i], ex = EX[it.id], s = it.sets[j + 1]; if (s && !s.done) return `Série ${j + 2} : ${ex.inc ? fmtN(s.w) + " kg × " : ""}${s.r} ${unitL(ex)}`; const n = c.items.findIndex((x, k) => k > i && !isDone(x)); return n >= 0 ? `Ensuite : ${EX[c.items[n].id].n}` : "Dernière série faite !" }

$("#imp").addEventListener("change", e => { const f = e.target.files && e.target.files[0]; e.target.value = ""; if (f) importFile(f) });

/* ================= événements ================= */
const ij = s => s.split(":");
const cdStep = { min: 1, pente: .5, vit: .1, niv: 1 };
document.addEventListener("click", e => {
  unlockAudio(); const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.onb) { const n = +d.onb; if (n === 2) { const v = ($("#pfn") || {}).value; if (v) S.prof.name = v.trim().slice(0, 30) || "Mathys" } if (n === 3) { S.onb = true; if (!S.cycle0) S.cycle0 = Date.now(); save(); view = "home"; render(); scrollTo(0, 0); return } onbStep = n; save(); render(); scrollTo(0, 0); return }
  if (d.pf) { const [k, s] = ij(d.pf); S.prof[k] = Math.max(0, Math.round((num(S.prof[k]) + Number(s)) * 10) / 10); save(); render(); return }
  if (d.lw) { const [id, s] = ij(d.lw), ex = EX[id]; setW(id, curW(id) + Number(s) * (ex.inc || 2.5)); save(); render(); return }
  if (d.sw) { const [id, s] = ij(d.sw); setW(id, curW(id) + Number(s) * stepOf(id)); save(); renderSheet(); return }
  if (d.step) { const [id, v] = ij(d.step), k = Number(v); if (!EX[id]) return; if (k === EX[id].inc) delete S.step[id]; else S.step[id] = k; setW(id, onStep(id, curW(id))); save(); view === "work" && !exOpen ? render() : renderSheet(); return }
  if (d.guide) { guideOpen(d.guide); return }
  if ("gclose" in d) { gClose(); return }
  if ("gtog" in d) { gToggle(); return }
  if (d.gstep) { if (G.k) gStep(G.i + Number(d.gstep)); return }
  if ("gstart" in d) { gClose(); if (S.cur) { view = "work"; render() } else start(pick || nextSid()); return }
  if (d.bd) { badgeInfo(d.bd); return }
  if ("ball" in d) { bAll = !bAll; render(); return }
  if (d.pk) { picK = d.pk; picA = picB = null; render(); return }
  if (d.ptab) { pTab = d.ptab; render(); window.scrollTo({ top: 0 }); return }
  if (d.calm) { calM = mShift(calM == null ? mStart(Date.now()) : calM, +d.calm); calSel = null; render(); return }
  if (d.cday) { calSel = d.cday; render(); const el = document.querySelector(".dd8"); if (el && el.getBoundingClientRect().top > innerHeight - 120) el.scrollIntoView({ behavior: "smooth", block: "nearest" }); return }
  if ("bwadd" in d) { measureDlg("bw"); return }
  if ("wadd" in d) { measureDlg("w"); return }
  if ("armadd" in d) { measureDlg("arm"); return }
  if (d.mst2) { const i = $("#mval"); if (i) { const v = parseFloat((i.value || "0").replace(",", ".")) || 0; i.value = fmtN(Math.round((v + parseFloat(d.mst2)) * 10) / 10) } return }
  if (d.mdel) { const [k, t] = d.mdel.split(":"), l = k === "bw" ? S.bw : k === "arm" ? S.arm : S.waist, i = l.findIndex(x => String(x.d) === t); if (i >= 0) { l.splice(i, 1); save(); render() } return }
  if (d.padd) { picNew = d.padd; $("#pphoto").click(); return }
  if (d.pv) { const p = S.pics.find(x => x.id === d.pv); if (!p) return; ask(`<img class="pbig" data-pic="${p.id}" alt="Photo du ${fmtD(p.d)}"><p class="mute" style="margin:10px 0 0;text-align:center">${p.k === "face" ? "De face" : "De profil"} · ${fmtD(p.d)}</p>`, [["Fermer", "pri", () => { }], ["Supprimer", "red", () => ask(`<h2>Supprimer cette photo ?</h2><p class="mute">Elle sera effacée de l’appli.</p>`, [["Annuler", "pri", () => { }], ["Supprimer", "red", () => { S.pics = S.pics.filter(x => x.id !== p.id); IDB.set("p:" + p.id, null); if (PU[p.id]) { URL.revokeObjectURL(PU[p.id]); delete PU[p.id] } save(); render() }]])]]); loadPics($("#dlg")); return }
  if (d.launch) { S.set.launch = d.launch; save(); render(); return }
  if (d.rday) { const i = +d.rday, a = S.set.rem.days; S.set.rem.days = a.includes(i) ? a.filter(x => x !== i) : [...a, i].sort(); save(); render(); return }
  if ("rphoto" in d) { S.set.rem.photo = !S.set.rem.photo; save(); render(); return }
  if ("ics" in d) { icsOpen(false); return }
  if ("icsshare" in d) { icsOpen(true); return }
  if (d.ex) { openEx(d.ex, d.ctx || ""); return }
  if ("slow" in d) { spSlow = !spSlow; if (sp) sp.setSpeed(spSlow ? .45 : 1); { const f = document.querySelector("#stage .film"), v = f && f.querySelector("video"); if (f) { if (spSlow) f.dataset.slow = 1; else delete f.dataset.slow } if (v) v.playbackRate = spSlow ? .5 : 1 } b.classList.toggle("on", spSlow); b.textContent = spSlow ? "Vitesse normale" : "Ralenti"; return }
  if (d.shm) { spTab = d.shm; document.querySelectorAll("[data-shm]").forEach(x => x.classList.toggle("on", x === b)); const m = $("#st6mine"), st = $("#stage"); if (m) m.hidden = spTab !== "mine"; if (st) { st.classList.toggle("mine", spTab === "mine"); st.classList.toggle("three", spTab === "3d") } if (spTab === "3d") open3D(exOpen); const sl = $("#st6slow"); if (sl) sl.hidden = spTab === "mine"; return }
  if ("wmenu" in d) { wMenu(); return }
  if ("mclose" in d) $("#dlg").hidden = true;
  if ("musq" in d) { musDlg(); return }
  if (d.chg != null) { chgDlg(+d.chg); return }
  if (d.nocl) { const [id, w] = ij(d.nocl); $("#dlg").hidden = true; if (exOpen) closeEx(); noClub(id, w); return }
  if (d.today) { const [i, id] = ij(d.today), c = S.cur; if (c && c.items[+i] && EX[id]) { c.items[+i] = mkItem(id, c.deload); $("#dlg").hidden = true; save(); render(); scrollTo(0, 0) } return }
  if (d.clubt) { const id = d.clubt; if (S.club[id]) { delete S.club[id]; save(); render() } else { S.club[id] = "no"; save(); render(); const a = sessEx, inn = SIDS.some(k => SESS[k].ex.includes(id)); if (inn) { const x = altFor(id, new Set()); toast(`<span><small>${EX[id].n}</small><b>${x ? "Remplacée dans tes séances" : "Pas d’équivalent : passe-la"}</b></span>`) } } return }
  if (d.forme != null) { S.forme = { d: dkey(Date.now()), v: +d.forme }; save(); render(); return }
  if (d.temps) { S.temps = +d.temps; save(); render(); return }
  if ("mgo" in d) { goMusic(); return }
  if (d.mlong) { goLong(d.mlong); return }
  if (d.hold) { const c = S.cur, [i, j] = ij(d.hold).map(Number); if (c && c.items[i]) { rest(num(c.items[i].sets[j].r), "Tiens", EX[c.items[i].id].cue || ""); T.hold = d.hold } return }
  if (d.vid != null) { const box = $("#vid8"); if (box) { box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(d.vid)}?playsinline=1&rel=0" title="Vidéo de la machine" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe><button class="lnk" data-out="https://www.youtube.com/watch?v=${esc(d.vid)}">Elle ne se lance pas ? L’ouvrir dans Brave</button>` } return }
  if (d.out && /^https:\/\/(www|m)\.youtube\.com\//.test(d.out)) { openOut(d.out); return }
  if ("plan" in d) { pTab = "coach"; view = "prog"; render(); scrollTo(0, 0); setTimeout(() => { const el = document.querySelector(".plan7, .plan"); if (el) el.scrollIntoView({ block: "start" }) }, 60); return }
  if ("close" in d) { closeEx(); return }
  if (d.mode) { spMode = d.mode; renderSheet(); return }
  if ("play" in d) { if (sp) { const on = sp.toggle(); $("#playic").innerHTML = on ? `<path d="M7 5h3v14H7zM14 5h3v14h-3z"/>` : `<path d="M7 4l13 8-13 8z"/>`; b.setAttribute("aria-label", on ? "Pause" : "Lecture") } return }
  if (d.v3v) { const c = exOpen ? sp : G.pl; if (c && c.view) { c.view(d.v3v); document.querySelectorAll("[data-v3a]").forEach(x => x.classList.remove("on")) } return }
  if ("v3a" in d) { const c = exOpen ? sp : G.pl; if (c && c.auto) b.classList.toggle("on", c.auto()); return }
  if (d.speed) { if (sp) sp.setSpeed(+d.speed); document.querySelectorAll("[data-speed]").forEach(x => x.classList.toggle("on", x === b)); return }
  if (d.swap) { const [sid, ix, id] = ij(d.swap), i = +ix; if (!SESS[sid] || !EX[id]) return; const was = sessEx(sid)[i]; S.swap[sid] = S.swap[sid] || {}; if (SESS[sid].ex[i] === id) delete S.swap[sid][i]; else S.swap[sid][i] = id; if (S.cur && S.cur.sid === sid) { const k = S.cur.items.findIndex(x => x.id === was && !x.cardio); if (k >= 0 && !S.cur.items[k].sets.some(s => s.done)) S.cur.items[k] = mkItem(id, S.cur.deload) } addLog(`${sNm(sid)} : ${EX[id].n} en exercice ${i + 1}.`); save(); exOpen = id; exCtx = `${sid}:${i}`; renderSheet(); render(); return }
  if (d.mph) { mphFor = d.mph; $("#mphoto").click(); return }
  if (d.mphdel) { const id = d.mphdel; IDB.set("m:" + id, null).then(() => { if (MPU[id]) URL.revokeObjectURL(MPU[id]); delete MPU[id]; spTab = "mv"; renderSheet() }); return }
  if (d.view) { if (d.view === "home" && S.cur && view === "work") pick = null; view = d.view === "home" && S.cur && view !== "work" ? "work" : d.view; render(); scrollTo(0, 0); return }
  if (d.pick) { pick = d.pick; render(); return }
  if (d.hab) { const k = dkey(Date.now()), o = S.days[k] || { p: false, s: false, e: false, z: false }; o[d.hab] = !o[d.hab]; S.days[k] = o; const ks = Object.keys(S.days).sort(); if (ks.length > 400) ks.slice(0, ks.length - 400).forEach(x => delete S.days[x]); save(); bump(); render(); return }
  if (d.start) { const k = d.start; if (S.cur && S.cur.sid !== k) { ask(`<h2>${esc(sNm(S.cur.sid))} en cours</h2><p class="mute">Tu veux l’abandonner pour commencer ${esc(sNm(k))} ?</p>`, [["Reprendre ma séance", "pri", () => { view = "work"; render() }], ["Abandonner et commencer " + sNm(k), "red", () => start(k)]]); return } if (S.cur) { view = "work"; render(); scrollTo(0, 0) } else start(k); return }
  if (d.t) { if (d.t === "skip") { if (T.hold) holdEnd(T.dur - (T.end - Date.now()) / 1000); else if (T.card != null) cardEnd(); else if (T.go != null && S.cur) { S.cur.open = T.go; T.go = null; stopT(); save(); render(); scrollTo(0, 0) } else stopT() } else { T.end = Math.max(Date.now(), T.end + (d.t === "plus" ? 15000 : -15000)); T.dur = Math.max(T.dur, (T.end - Date.now()) / 1000); T.beeped = false; tick() } return }
  if ("bw" in d) { const v = parseFloat(($("#bwv").value || "").replace(",", ".")); if (v > 30 && v < 250) { S.bw.push({ d: Date.now(), kg: Math.round(v * 10) / 10 }); S.prof.kg = Math.round(v * 10) / 10; S.bw = S.bw.slice(-300); autoAdapt(); save(); render() } else $("#bwv").focus(); return }
  if ("bwdel" in d) { S.bw.pop(); save(); render(); return }
  if ("waist" in d) { const v = parseFloat(($("#wv").value || "").replace(",", ".")); if (v > 40 && v < 200) { S.waist.push({ d: Date.now(), cm: Math.round(v * 10) / 10 }); S.waist = S.waist.slice(-300); save(); bump(); render() } else $("#wv").focus(); return }
  if ("wdel" in d) { S.waist.pop(); save(); render(); return }
  if ("extra" in d) { const m = parseInt($("#xm").value, 10), p = parseFloat(($("#xp").value || "").replace(",", ".")); if (m > 0 && m < 300) { S.extra.push({ d: Date.now(), ...cleanCd({ min: m, pente: isFinite(p) ? p : S.cd.pente, vit: S.cd.vit }) }); S.extra = S.extra.slice(-400); save(); bump(); render() } return }
  if ("fimp" in d) { $("#aimp").click(); return }
  if (d.plo) { const x = S.music.pl.find(z => z.id === d.plo); if (x) openOut(x.u); return }
  if (d.pldel) { const x = S.music.pl.find(z => z.id === d.pldel); if (x) ask(`<h2>Retirer cette playlist ?</h2><p class="mute">${esc(x.n)}</p>`, [["Retirer", "red", () => { S.music.pl = S.music.pl.filter(z => z.id !== x.id); save(); render() }], ["Annuler", "", () => { }]]); return }
  if ("pladd" in d) { const u0 = ($("#plu").value || "").trim(), m = u0.match(/https:\/\/[^\s"'<>]+/), nm = ($("#pln").value || "").trim(); if (!m) { plMsg = "Colle un lien qui commence par https://"; render(); return } S.music.pl.push({ id: Math.random().toString(36).slice(2, 10), n: (nm || (/list=/.test(m[0]) ? "Ma playlist" : hostOf(m[0]) || "Playlist")).slice(0, 40), u: m[0].slice(0, 600) }); plMsg = "Ajoutée. Touche-la pour la lancer."; save(); render(); return }
  if (d.yts) { openOut(ytS(d.yts)); return }
  if (d.mopen) { const [k, id] = d.mopen.split(":"); if (!listOf(k, id)) return; mRef = { k, id }; mAdd = false; mQ = ""; mF = ""; view = "mpl"; render(); scrollTo(0, 0); return }
  if (d.mplay) { const [k, id] = d.mplay.split(":"); mPlay(k, id); return }
  if (d.mtr) { const [k, id, i] = d.mtr.split(":"); mPlay(k, id, +i); return }
  if ("mnew" in d) { newPl(); return }
  if (d.mtog) { b.classList.toggle("on"); return }
  if (d.mdur) { b.parentNode.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); return }
  if ("mshuf" in d) { S.music.shuf = !S.music.shuf; save(); render(); return }
  if ("mremix" in d) { if (mRef && mRef.k === "mix") { delete MIXC[mRef.id]; render(); toast("Nouveau mélange prêt.") } return }
  if ("msave" in d) { const L = mRef && listOf(mRef.k, mRef.id); if (!L) return; const id = Math.random().toString(36).slice(2, 10); S.music.mp.unshift({ id, n: L.n, at: Date.now(), tr: L.tr.map(t => ({ ...t })) }); S.music.mp = S.music.mp.slice(0, 30); save(); mRef = { k: "pl", id }; render(); toast("Enregistrée dans tes playlists : tu peux la modifier."); return }
  if ("madd" in d) { mAdd = !mAdd; render(); if (mAdd) { const el = document.querySelector(".m8add"); if (el) el.scrollIntoView({ block: "start", behavior: "smooth" }) } return }
  if ("mf" in d) { mF = d.mf; document.querySelectorAll(".m8add .m8chip").forEach(x => x.classList.toggle("on", x === b)); mFilter(); return }
  if (d.mput) { const p = mRef && S.music.mp.find(x => x.id === mRef.id), c = K.byV(d.mput); if (!p || !c) return; const i = p.tr.findIndex(t => t.v === c.v); if (i >= 0) p.tr.splice(i, 1); else { if (p.tr.length >= 50) { toast("50 titres maximum par playlist."); return } p.tr.push({ v: c.v, t: c.t, a: c.a, s: c.s, d: c.d }) } save(); const on = i < 0; b.classList.toggle("on", on); b.textContent = on ? "✓" : "+"; const ol = document.querySelector(".m8list:not(.m8cat)"), y = scrollY; render(); scrollTo(0, y); return }
  if ("mlink" in d) { addLink(); return }
  if ("mysearch" in d) { openOut("https://m.youtube.com/results?search_query=" + encodeURIComponent(((($("#msq") || {}).value) || "").trim() || "musique muscu")); return }
  if (d.mrm) { const p = mRef && S.music.mp.find(x => x.id === mRef.id); if (!p) return; p.tr.splice(+d.mrm, 1); save(); const y = scrollY; render(); scrollTo(0, y); return }
  if ("mmenu" in d) { plMenu(); return }
  if ("mbr" in d) { S.music.br = S.music.br === false; save(); render(); return }
  if ("mus" in d) { const l = S.music.last, ps = P.state(); if (S.music.src === "live" && M.liveById(S.music.st)) { if (ps.cur && ps.playing) toast("La musique tourne déjà."); else { playLive(S.music.st); toast(`<b>${esc(M.liveById(S.music.st).n)}</b> : c’est parti.`) } } else if (l && listOf(l.k, l.id) && listOf(l.k, l.id).tr.length) mPlay(l.k, l.id); else { view = "music"; render(); scrollTo(0, 0) } return }
  if (d.st) { playStation(d.st); return }
  if ("favall" in d) { const l = S.music.lib; if (l.length) { P.unlock(); P.playQueue(l, Math.floor(Math.random() * l.length), { shuffle: true, label: "Mes favoris" }) } return }
  if ("msearch" in d) { doSearch(); return }
  if (d.rplay != null) { const i = +d.rplay, q = mq; if (mres[i]) P.playQueue(mres, i, { label: "Recherche : " + q, refill: pg => M.search(q, pg) }); return }
  if (d.rfav != null) { favToggle(mres[+d.rfav]); return }
  if ("fav" in d) { favToggle(P.state().cur); return }
  if (d.lplay) { const l = S.music.lib.map(x => x.k === "live" ? (M.liveById(x.v) ? { ...M.liveItem(M.liveById(x.v)), id: x.id } : null) : x).filter(Boolean), i = l.findIndex(x => x.id === d.lplay); if (i >= 0) { P.unlock(); P.playQueue(l, i, { label: "Mes favoris" }) } return }
  if (d.ldel) { const i = S.music.lib.findIndex(x => x.id === d.ldel); if (i >= 0) { const it = S.music.lib[i]; ask(`<h2>Retirer ce son ?</h2><p class="mute">${esc(it.t)}</p>`, [["Retirer", "red", () => { S.music.lib = S.music.lib.filter(x => x.id !== it.id); if (it.k === "file") AUD.set(it.v, null); save(); render() }], ["Annuler", "", () => { }]]) } return }
  if ("mauto" in d) { S.music.auto = !S.music.auto; save(); render(); return }
  if (d.mst) { S.music.st = d.mst; save(); render(); return }
  if ("pprev" in d) { P.prev(); return }
  if ("pnext" in d) { P.next(); return }
  if ("ptog" in d) { P.toggle(); return }
  if ("pclose" in d) { P.stop(); return }
  if (d.vol) { S.set.vol = d.vol; save(); render(); cue("go", true); return }
  if (d.cuet) { S.set.cues[d.cuet] = !S.set.cues[d.cuet]; save(); render(); return }
  if (d.cue) { cue(d.cue, true); return }
  if ("cuetest" in d) { rest(5, "Repos", "Test des sons"); cue("rest", true); return }
  if ("export" in d) { exportData(); return }
  if ("ghon" in d) { ghConnect(); return }
  if ("ghnow" in d) { ghBackup(true); return }
  if ("ghoff" in d) { ask(`<h2>Déconnecter GitHub ?</h2><p class="mute">Les sauvegardes déjà faites restent sur ton compte. Ce téléphone arrête d’en envoyer.</p>`, [["Annuler", "pri", () => { }], ["Déconnecter", "red", () => { ghSet(null); render() }]]); return }
  if ("ghrest" in d) { const g = ghGet(); if (!g || !g.id) { toast(`<span><small>GitHub</small><b>Aucune sauvegarde en ligne pour l’instant</b></span>`); return } ghRead(g).then(o => { if (!o) { toast(`<span><small>GitHub</small><b>Sauvegarde introuvable</b></span>`); return } const n = Array.isArray(o.state.hist) ? o.state.hist.length : 0; ask(`<h2>Récupérer la sauvegarde en ligne ?</h2><p class="mute">Du ${fmtD(o.d)} : ${n} séance${n > 1 ? "s" : ""}. Elle remplace ce qu’il y a sur ce téléphone (un point de retour est gardé).</p>`, [["Annuler", "pri", () => { }], ["Récupérer", "red", () => restoreState(o.state, "GitHub")]]) }).catch(e => toast(`<span><small>GitHub</small><b>${esc(ghErr(e))}</b></span>`)); return }
  if (d.snapr) { const k = d.snapr; snapGet(k).then(o => { if (!o) return; ask(`<h2>Revenir au ${esc(k === "avant-restauration" ? "point d’avant restauration" : fmtD(o.t))} ?</h2><p class="mute">${o.n} séance${o.n > 1 ? "s" : ""} à ce moment-là. Ce que tu as fait depuis sera remplacé (un point de retour est gardé).</p>`, [["Annuler", "pri", () => { }], ["Revenir à ce jour", "red", () => { try { restoreState(JSON.parse(o.j), "un point de sauvegarde") } catch (e) { } }]]) }); return }
  if ("import" in d) { $("#imp").click(); return }
  if (d.theme) { S.set.theme = d.theme; save(); render(); return }
  if (d.opt) { S.set[d.opt] = !S.set[d.opt]; save(); render(); return }
  if (d.cdset) { S.cd = cleanCd({ ...S.cd, min: S.cd.min + Number(d.cdset) }); save(); render(); return }
  if ("replay" in d) { S.onb = false; onbStep = 0; save(); render(); scrollTo(0, 0); return }
  if ("resetprog" in d) { ask(`<h2>Programme d’origine ?</h2><p class="mute">Les exercices remplacés reviennent à ceux de départ. Tes charges sont gardées.</p>`, [["Remettre l’origine", "pri", () => { S.swap = {}; S.prog.sets = {}; save(); render() }], ["Annuler", "", () => { }]]); return }
  if ("reset" in d) { ask(`<h2>Tout réinitialiser ?</h2><p class="mute">Charges, historique et mesures seront effacés. Fais une sauvegarde avant si tu veux les garder.</p>`, [["Annuler", "pri", () => { }], ["Tout effacer", "red", () => { S = clean(null); stopT(); save(); onbStep = 0; render() }]]); return }
  if (!S.cur) return; const c = S.cur;
  if (d.open != null) { const i = +d.open; c.open = c.open === i ? -1 : i; save(); render(); const el = $(`[data-card="${i}"]`); if (el && c.open === i) el.scrollIntoView({ block: "start", behavior: "smooth" }); return }
  if (d.w) { const [i, j, s] = ij(d.w).map(Number), ex = EX[c.items[i].id], it = c.items[i], nw = Math.max(0, Math.round((num(it.sets[j].w) + s * stepOf(it.id)) * 100) / 100); it.sets.forEach((x, k) => { if (k === j || (k > j && !x.done)) x.w = nw }); save(); render(); return }
  if (d.qw) { const [i, dv] = ij(d.qw).map(Number), it = c.items[i]; it.sets.forEach(x => { if (!x.done) x.w = Math.max(0, Math.round((num(x.w) + dv) * 10) / 10) }); save(); render(); return }
  if (d.r) { const [i, j, s] = ij(d.r).map(Number), ex = EX[c.items[i].id], x = c.items[i].sets[j]; x.r = Math.max(0, num(x.r) + s * (ex.unit === "s" ? 5 : 1)); save(); render(); return }
  if (d.done) { const [i, j] = ij(d.done).map(Number), it0 = c.items[i], x = it0.sets[j]; x.done = !x.done;
    if (x.done) { const exd = EX[it0.id], rr = recOf(it0.id); if (rr && exd.inc && !it0.pr && score(exd, num(x.w), num(x.r)) > rr.v + .01) { it0.pr = 1; setTimeout(() => { toast(`<span class="md on sm">PR</span><span><small>Record en direct !</small><b>${esc(exd.n)} : ${setTxt(exd, [num(x.w), num(x.r)])}</b></span>`); cue("pr") }, 350) }
      liveAdjust(it0, j);
      cue(it0.sets.every(z => z.done) ? "done" : "rest"); const pr = ssOf(c.sid, it0.id), k = pr ? c.items.findIndex(z => z.id === pr.o && !z.cardio) : -1, o = k >= 0 ? c.items[k] : null;
      if (o && pr.first && o.sets[j] && !o.sets[j].done) { c.open = k; rest(10, "Superset", `Enchaîne : ${EX[o.id].n} · série ${j + 1}`) }
      else if (o && !pr.first && o.sets[j + 1] && !o.sets[j + 1].done) { c.open = k; rest(Math.max(EX[o.id].rest, EX[it0.id].rest), "Repos", `Ensuite : ${EX[o.id].n} · série ${j + 2}`) }
      else { rest(EX[it0.id].rest, "Repos", nextInfo(c, i, j)); if (it0.sets.every(z => z.done)) { const f = c.items.findIndex((z, q) => q > i && !isDone(z)), g = f >= 0 ? f : c.items.findIndex(z => !isDone(z)); if (g >= 0) { T.go = g; tick() } } } }
    save(); render(); return }
  if (d.chr) { const it = c.items[+d.chr]; rest(num(it.sets.find(s => !s.done)?.r || it.sets[0].r), "Gainage", "Tiens bon, respire"); return }
  if (d.cd) { const [i, f, s] = ij(d.cd), k = c.items[+i].cardio; k[f] = Math.round((num(k[f]) + Number(s) * cdStep[f]) * 10) / 10; Object.assign(k, cleanC(k)); save(); render(); return }
  if (d.cmode) { const [i, m] = ij(d.cmode), k = c.items[+i].cardio; if (!k || k.done || k.mode === m) return; k.mode = m === "esc" ? "esc" : "tapis"; if (k.mode === "esc") { k.min = S.ce.min; k.niv = S.ce.niv } else Object.assign(k, S.cd); S.cmode = k.mode; save(); render(); return }
  if (d.cdgo) { const k = c.items[+d.cdgo].cardio, z = +d.cdgo; setTimeout(() => { T.card = z; tick() }, 0); if (k.mode === "esc") rest(k.min * 60, "Escalier", `Niveau ${k.niv} · mains posées, sans t’y pendre`); else rest(k.min * 60, "Tapis incliné", `Pente ${fmtN(k.pente)} % · ${fmtN(k.vit)} km/h · sans les mains`); return }
  if (d.cddone) { const k = c.items[+d.cddone].cardio; k.done = !k.done; if (k.done && T.lab !== "Repos") stopT(); save(); render(); return }
  if (d.feel) { const [i, k] = ij(d.feel); c.items[+i].feel = k; save(); render(); return }
  if (d.go != null) { const k = +d.go; if (k >= 0 && k < c.items.length) { c.open = k; save(); $("#dlg").hidden = true; render(); scrollTo(0, 0) } return }
  if (d.later != null) { $("#dlg").hidden = true; const i = +d.later, it = c.items[i]; if (!it || it.cardio || it.sets.some(s => s.done)) return; c.items.splice(i, 1); const at = c.items.findIndex(x => x.cardio); c.items.splice(at < 0 ? c.items.length : at, 0, it); c.open = i; save(); render(); scrollTo(0, 0); toast(`<span><small>Machine prise</small><b>${esc(EX[it.id].n)} : tu la feras juste avant le tapis.</b></span>`); return }
  if (d.next != null) { const i = +d.next; let n = c.items.findIndex((it, k) => k > i && !isDone(it)); if (n < 0) n = c.items.findIndex(it => !isDone(it)); c.open = n; save(); render(); const el = n >= 0 ? $(`[data-card="${n}"]`) : $("[data-finish]"); if (el) el.scrollIntoView({ block: "start", behavior: "smooth" }); return }
  if ("finish" in d) { finish(false); return }
  if ("abandon" in d) { ask(`<h2>Abandonner la séance ?</h2><p class="mute">Les séries de cette séance ne seront pas enregistrées.</p>`, [["Continuer la séance", "pri", () => { }], ["Abandonner", "red", () => { S.cur = null; stopT(); save(); view = "home"; render() }]]); return }
});
document.addEventListener("input", e => { const t = e.target; if (t.id === "scrub" && sp) sp.seek(t.value / 1000); if (t.classList && t.classList.contains("cmr")) t.parentElement.style.setProperty("--p", t.value + "%") });
document.addEventListener("change", e => {
  const t = e.target;
  if (t.id === "cx") { chartEx = t.value; render(); return }
  if (t.id === "goald") { const v = Date.parse(t.value + "T12:00:00"); if (v && v > Date.now()) { S.goal = v; save(); render() } return }
  if (t.id === "rtime") { if (/^\d\d:\d\d$/.test(t.value)) { S.set.rem.time = t.value; save() } return }
  if (t.id === "pa") { picA = t.value; picB = picB || ($("#pb") || {}).value; render(); return }
  if (t.id === "pb") { picB = t.value; picA = picA || ($("#pa") || {}).value; render(); return }
  if (t.id === "pfn") { S.prof.name = (t.value || "").trim().slice(0, 30) || "Mathys"; save(); return }
  if (t.dataset.pfi) { const v = parseFloat(t.value.replace(",", ".")); if (v > 0) S.prof[t.dataset.pfi] = Math.round(v * 10) / 10; save(); render(); return }
  if (t.dataset.lwi) { const v = parseFloat(t.value.replace(",", ".")); if (v >= 0) setW(t.dataset.lwi, v); save(); render(); return }
  if (!S.cur || !t.dataset) return;
  if (t.dataset.wi) { const [i, j] = ij(t.dataset.wi).map(Number), v = parseFloat(t.value.replace(",", ".")); if (v >= 0) S.cur.items[i].sets.forEach((x, k) => { if (k === j || (k > j && !x.done)) x.w = Math.round(v * 10) / 10 }); save(); render() }
  if (t.dataset.ri) { const [i, j] = ij(t.dataset.ri).map(Number), v = parseInt(t.value, 10); if (v >= 0) S.cur.items[i].sets[j].r = v; save(); render() }
  if (t.dataset.cdi) { const [i, f] = ij(t.dataset.cdi), k = S.cur.items[+i].cardio, v = parseFloat(t.value.replace(",", ".")); if (isFinite(v)) { k[f] = v; Object.assign(k, cleanC(k)) } save(); render() }
});
document.addEventListener("focusin", e => { if (e.target.matches && e.target.matches(".stp input")) e.target.select() });
document.addEventListener("keydown", e => { if (e.key === "Escape") { if (G.k) gClose(); else if (exOpen) closeEx() } });
$("#pphoto").addEventListener("change", async e => { const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f) return; try { const blob = await shrink(f, 1400); if (!blob) return; const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); await IDB.set("p:" + id, blob); S.pics.push({ id, d: Date.now(), k: picNew }); picK = picNew; picB = null; save(); bump(); render() } catch (err) { ask(`<h2>Photo illisible</h2><p class="mute">Réessaie avec une autre photo.</p>`, [["OK", "pri", () => { }]]) } });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { if (phase().k !== S.phase) phaseCheck(); if (T.end) tick(); if (G.k) gTick(); if (view === "home" && !exOpen && !G.k) render(); wake((view === "work" && !!S.cur) || !!G.k) } });

/* ================= lecteur ================= */
P.init({ onChange: refreshNP, getFile: k => AUD.get(k), onTime });
$("#aimp").addEventListener("change", async e => { const fs = [...(e.target.files || [])]; e.target.value = ""; let n = 0; for (const f of fs.slice(0, 100)) { if (!/^audio\//.test(f.type) && !/\.(mp3|m4a|aac|wav|ogg)$/i.test(f.name)) continue; const id = "f" + Math.random().toString(36).slice(2, 12); await AUD.set(id, f); S.music.lib.unshift({ id: Math.random().toString(36).slice(2, 10), k: "file", v: id, t: f.name.replace(/\.[^.]+$/, "").slice(0, 120), a: "", art: "", dur: 0 }); n++ } fMsg = n ? `${n} fichier${n > 1 ? "s" : ""} importé${n > 1 ? "s" : ""}.` : "Aucun fichier audio reconnu."; save(); render() });
document.addEventListener("input", e => { if (e.target.id === "msq") { mQ = e.target.value.trim(); mFilter() } if (e.target.id === "mq") mq = e.target.value; if (e.target.id === "npseek") P.seek(+e.target.value / 1000) });
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target && e.target.id === "mq") { e.preventDefault(); e.target.blur(); doSearch() } });

/* ================= démarrage ================= */
$("#mk0").innerHTML = MARK;
view = S.cur ? "work" : "home";
checkBadges(true); if (!S.lvl) { S.lvl = level(xpTotal()).L; save() }
const newPhase = phaseCheck();
let newProg = false;
if (S.progV !== PROG_V) {
  // les machines que tu avais remplacées restent remplacées si l'exercice est toujours au programme
  const OLD = S.progV === 8 ? SESS8 : S.progV === 7 ? SESS7 : S.progV === 6 ? SESS6 : S.progV === 5 ? SESS5 : null, sw = {};
  if (OLD) for (const ok in OLD) { const o = S.swap[ok] || {}; for (const i in o) { const orig = OLD[ok][i]; if (!EX[o[i]]) continue; for (const k of SIDS) { const j = SESS[k].ex.indexOf(orig); if (j >= 0 && !(sw[k] && sw[k][j])) (sw[k] = sw[k] || {})[j] = o[i] } } }
  S.swap = sw; S.progV = PROG_V; if (S.cd.min > 25) S.cd.min = 25; newProg = S.onb;
  // le Smith t'a fait peur : il n'est plus jamais proposé tout seul ; et une vraie aide aux tractions assistées
  S.club["incline-press"] = S.club["incline-press"] || "fear"; S.club["smith-squat"] = S.club["smith-squat"] || "fear";
  { const a = S.ex["assisted-pullup"]; if (a && a.w < 25 && !(a.last && a.last.length && a.last.reduce((x, y) => x + y, 0) / a.last.length >= 8)) { a.w = 30; a.tgt = []; a.msg = "Aide remontée à 30 kg pour faire des reps propres." } }
  if (newProg) addLog("Séances adaptatives : forme du jour, temps dispo, et rappels pour travailler chaque muscle prioritaire 2 fois par semaine.");
  save();
}
const HS = location.hash.slice(1);
if (HS === "go") launchToday(true); else if (!HS && S.set.launch === "today") launchToday(false);
render();
if (HS === "warm" || HS === "stretch") guideOpen(HS);
if (newProg) ask(`<h2>Le nouveau TRACÉ</h2><ul class="new8"><li><b>Séances adaptatives</b>Dis ta forme et ton temps du jour : la séance se règle toute seule.</li><li><b>Deux fois par semaine</b>Pecs, dos, biceps et triceps reviennent en « rappel » dans une autre séance.</li><li><b>Films réalistes</b>Le muscle qui travaille s’allume, dans une vraie salle.</li><li><b>Musique en un appui</b>Le bouton ♪ relance toujours ta dernière musique.</li></ul>`, [["C’est parti", "pri", () => { }], ["Vérifier mes machines", "", () => { view = "club"; render(); scrollTo(0, 0) }]])
else if (newPhase) ask(`<h2>Nouvelle phase : ${newPhase.n}</h2><p class="mute" style="margin-top:0">${newPhase.d}</p><p class="mute">Tes charges ont été ajustées automatiquement. J-${daysLeft()} avant l’été.</p>`, [["Go", "pri", () => { }]]);
addEventListener("hashchange", () => { const h = location.hash.slice(1); if (h === "go") { launchToday(true); render() } else if (h === "warm" || h === "stretch") guideOpen(h); if (h) try { history.replaceState(null, "", location.pathname + location.search) } catch (e) { } });
if (HS) try { history.replaceState(null, "", location.pathname + location.search) } catch (e) { }
setTimeout(() => { $("#splash").classList.add("out"); setTimeout(() => $("#splash").remove(), 500) }, 750);
const VER = "trace-v13-2";
if ("serviceWorker" in navigator && (location.protocol === "https:" || window.__sw)) {
  const w = navigator.serviceWorker, had = !!w.controller; let fresh = false;
  // nouvelle version installée : on recharge tout de suite si tu ne fais rien, sinon dès que tu quittes l'appli
  const calmNow = () => (view === "home" || view === "set") && !S.cur && !exOpen && !G.k && $("#dlg").hidden && !P.state().cur;
  w.addEventListener("controllerchange", async () => { if (!had || fresh) return; try { for (let i = 0; i < 24 && (await caches.keys()).filter(k => /^trace-v/.test(k)).length > 1; i++) await new Promise(r => setTimeout(r, 250)); if (await caches.has(VER)) return } catch (e) { } fresh = true; if (calmNow()) location.reload() });
  document.addEventListener("visibilitychange", () => { if (fresh && document.visibilityState === "hidden" && calmNow()) location.reload() });
  w.register("sw.js").then(r => document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && navigator.onLine) r.update().catch(() => { }) })).catch(() => { });
}
// les films de tes séances se gardent sur le téléphone : ils marchent sans réseau à la salle
async function keepFilms() {
  if (calm() || !("caches" in window)) return; try { if (navigator.connection && navigator.connection.saveData) return; if (navigator.serviceWorker && location.protocol === "https:") await navigator.serviceWorker.ready } catch (e) { }
  const nx = nextSid(), L = new Set([SESS[nx].hero, ...dayPlan(nx).L.map(x => x.id), "cardio", "stairs", ...SIDS.flatMap(k => [SESS[k].hero, ...sessEx(k)]), "cable-curl", "triceps-rope", "pullup", "assisted-pullup"]);
  try { const c = await caches.open(MEDIA); for (const q of await c.keys()) { const u = new URL(q.url), m = u.pathname.match(/\/img\/[vsa]\/([\w-]+)\./); if (m && u.search !== fv(m[1])) await c.delete(q) } for (const id of L) for (const u of [STL(id), lowPow ? AN(id) : VID(id)]) if (!(await c.match(u))) await c.add(u) } catch (e) { }
}
setTimeout(keepFilms, 4500);
