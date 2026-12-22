// TRACÉ — séance du jour : le socle ne bouge pas, le reste s'adapte (récupération, volume de la semaine, forme, temps)
const H = 36e5;
// groupes musculaires suivis ; cap = séries par semaine (directes + moitié des indirectes) au-delà desquelles on n'ajoute plus rien
export const GRP = {
  pecs: { n: "Pecs", m: ["chest"], cap: 16, p: 1.1, ex: ["pec-deck", "chest-press", "assisted-dip"] },
  dos: { n: "Dos", m: ["lats", "midback"], cap: 18, p: 1, ex: ["lat-pulldown", "seated-row", "assisted-pullup"] },
  biceps: { n: "Biceps", m: ["biceps"], cap: 18, p: 1.2, ex: ["cable-curl", "larry-scott", "biceps-machine"] },
  triceps: { n: "Triceps", m: ["triceps"], cap: 17, p: 1.2, ex: ["triceps-rope", "triceps-ext", "triceps-dip"] },
  epaules: { n: "Épaules", m: ["delt-side", "delt-front"], cap: 14, p: .8, ex: ["shoulder-press", "lat-raise"] },
  quadris: { n: "Quadriceps", m: ["quads"], cap: 14, p: .4, ex: ["leg-ext", "leg-press"] },
  abdos: { n: "Abdos", m: ["abs"], cap: 16, p: .9, ex: ["crunch-machine", "leg-raise"] }
};
export const RAP = { PD: ["biceps", "triceps", "epaules"], BE: ["pecs", "dos", "quadris", "epaules"], JA: ["biceps", "triceps", "pecs", "epaules"] };
const hit = (ex, g) => ex.mp.some(m => g.m.includes(m)) ? 1 : (ex.ms || []).some(m => g.m.includes(m)) ? .5 : 0;
export function groupLoad(hist, EX, now, days = 7) {
  const o = {}; for (const k in GRP) o[k] = { sets: 0, last: 0 };
  hist.forEach(h => { (h.ex || []).forEach(x => { const e = EX[x.id]; if (!e || !e.mp || !x.s || !x.s.length) return; for (const k in GRP) { const v = hit(e, GRP[k]); if (!v) continue; if (h.d >= now - days * 24 * H) o[k].sets += v * x.s.length; if (v === 1 && h.d > o[k].last) o[k].last = h.d } }) });
  return o;
}
export const secs = (e, n) => n * (e.rest + (e.unit === "s" ? e.max : 40) * (e.uni ? 2 : 1));
/* c = { sid, core:[ids], EX, hist, now, sets:id=>n, club, vol, forme:-1|0|1, temps:60|75|90, cardio:min, deload, coreAll:Set }
   renvoie { L:[{id, n, rap, light, g}], cardio, min, why:[...] } */
export function planFor(c) {
  const { EX } = c, why = [], load = groupLoad(c.hist, EX, c.now), T = c.temps || 75, f = c.deload ? 0 : c.forme || 0;
  const cid = c.core.find(id => EX[id].type === "cardio"), main = c.core.filter(id => EX[id].type !== "cardio");
  let L = main.map(id => { let n = c.sets(id); return { id, n } }), cardio = c.cardio;
  // séries en moins selon tes dernières séances (les séries en plus s'ajoutent à la fin, une fois le temps calé)
  const vol = id => c.deload || f < 0 ? 0 : (c.vol && c.vol[id]) || 0; L.forEach(x => { if (vol(x.id) < 0) x.n = Math.max(2, x.n + vol(x.id)) });
  // forme du jour
  if (f < 0) { L.forEach(x => { if (x.n > 2) x.n-- }); cardio = Math.max(10, cardio - 5); why.push(["down", "Séance allégée", "Une série de moins partout, pas de rappel. Garde 2 ou 3 reps en réserve : tu récupères et tu reviens plus fort."]) }
  if (f > 0) why.push(["up", "Jour en feu", "Une série de plus sur les deux premiers exercices, et la dernière série à fond."]);
  if (T <= 60) cardio = Math.min(cardio, 12);
  // rappel : muscles prioritaires récupérés et pas encore saturés
  const slots = c.deload || f < 0 || T <= 60 ? 0 : T >= 90 ? 3 : 2, used = new Set(c.core), rap = [];
  if (slots) {
    const today = {}; for (const k in GRP) today[k] = L.reduce((a, x) => a + hit(EX[x.id], GRP[k]) * x.n, 0);
    const cand = (RAP[c.sid] || []).map((k, i) => { const g = GRP[k], h = load[k].last ? (c.now - load[k].last) / H : 1e4; return { k, g, h, i, ok: h >= 40 && load[k].sets + today[k] < g.cap, sc: g.p * Math.min(h, 100) / 72 * (1 - i * .18) } }).filter(x => x.ok).sort((a, b) => b.sc - a.sc);
    for (const x of cand) {
      if (rap.length >= slots) break; const id = x.g.ex.find(e => EX[e] && !(c.club && c.club[e]) && !used.has(e)); if (!id) continue; used.add(id);
      const room = x.g.cap - load[x.k].sets - today[x.k], n = Math.max(2, Math.min(3 + (f > 0 ? 1 : 0), Math.round(room))); rap.push({ id, n: T >= 90 || f > 0 ? n : Math.min(3, n), rap: 1, g: x.k, light: c.coreAll && c.coreAll.has(id) ? 1 : 0, h: x.h });
    }
    if (rap.length) { const j = Math.round(Math.max(...rap.map(x => Math.min(x.h, 999))) / 24); why.unshift(["rap", `Rappel ${rap.map(x => GRP[x.g].n.toLowerCase()).join(" et ").replace(/ et (?=.* et )/, ", ")}`, rap.some(x => x.h > 900) ? "Travaillés 2 fois par semaine au lieu d’une : ils poussent plus vite." : `${j > 1 ? j + " jours" : "Récupérés"} depuis la dernière fois : c’est le bon moment pour les relancer.`]) }
  }
  // le rappel se place avant les abdos et la suspension
  const tail = x => ["dead-hang", "plank"].includes(x.id) || EX[x.id].mp.includes("abs"), a = L.findIndex(tail), at = a < 0 ? L.length : a; L.splice(at, 0, ...rap);
  // tient dans le temps prévu : on coupe d'abord ce qui compte le moins
  const est = () => Math.round((300 + L.reduce((s, x) => s + secs(EX[x.id], x.n) + 30, 0)) / 60) + cardio; let cut = 0;
  const lim = T + 6;
  while (est() > lim) {
    const r = L.filter(x => x.rap && x.n > 2)[0]; if (r) { r.n--; continue }
    const l = [...L].reverse().find(x => x.n > 3 && !x.rap); if (l) { l.n--; cut++; continue }
    if (T <= 60) { const y = [...L].reverse().find(x => x.n > 2 && !EX[x.id].mp.includes("abs")); if (y && L.filter(x => x.n > 2).length > 3) { y.n--; cut++; continue } const abs = L.filter(x => EX[x.id].mp.includes("abs")); const z = L.length > 5 ? (abs.length > 1 ? abs[abs.length - 1] : L.find(x => x.id === "dead-hang") || [...L].reverse().find(x => !EX[x.id].mp.includes("abs"))) : null; if (z) { L = L.filter(x => x !== z); cut++; continue } }
    const q = L.filter(x => x.rap).pop(); if (q) { L = L.filter(x => x !== q); if (!L.some(x => x.rap)) { const i = why.findIndex(w => w[0] === "rap"); if (i >= 0) why.splice(i, 1) } else { const i = why.findIndex(w => w[0] === "rap"); if (i >= 0) why[i][1] = `Rappel ${L.filter(x => x.rap).map(x => GRP[x.g].n.toLowerCase()).join(" et ")}` } continue }
    break;
  }
  // séries en plus : celles que tu as gagnées (exercice trop facile 2 fois) et celles d'un jour en feu
  const more = []; if (T > 60) L.forEach(x => { const v = x.rap ? 0 : vol(x.id); if (v > 0 && x.n < 5) { x.n = Math.min(5, x.n + v); more.push(EX[x.id].n) } });
  if (f > 0) L.filter(x => !x.rap).slice(0, 2).forEach(x => { x.n = Math.min(5, x.n + 1) });
  if (more.length) why.push(["up", `Une série de plus : ${more.slice(0, 2).join(", ")}`, "Tu les trouvais faciles, on augmente le travail."]);
  const soft = lim + (f > 0 ? 6 : 2), c0 = cardio; while (est() > soft) { const h = L.find(x => x.id === "dead-hang" && x.n > 2); if (h) { h.n--; continue } if (cardio > c0 - 4 && cardio > 12) { cardio--; continue } break }
  if (T <= 60 && cut) why.push(["time", "Version courte", "L’essentiel d’abord : les exercices qui comptent le plus sont gardés."]);
  return { L, cardio, min: est(), why };
}
