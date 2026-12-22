// Personnage animé : vue de profil (ou de face/dos) qui réalise le mouvement en continu.
// Les muscles qui travaillent s'allument en rouge (principal) et orange (secondaire).
const L = { torso: 50, ua: 28, fa: 25, th: 38, sh: 36, foot: 12 };
const rad = d => d * Math.PI / 180;
const dn = a => [Math.sin(rad(a)), Math.cos(rad(a))];          // angle "vers le bas" : 0 = bas, 90 = avant, 180 = haut
const up = t => [Math.sin(rad(t)), -Math.cos(rad(t))];          // torse : 0 = vertical, + = penché en avant
const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
const f = n => Math.round(n * 10) / 10;

const P = {};      // poses par exercice : [départ, arrivée]
const SIT = { hip: [92, 124], t: -6, th: 88, sh: -4, ft: 0 };
const STAND = { anc: "ankle", ax: 112, ay: 182, th: 0, sh: 0, t: 2, ft: 0 };

P["leg-press"] = { props: { recline: 1, floor: 1, sled: 1, grips: 1 }, a: { hip: [96, 128], t: -24, th: 70, sh: 150, ft: 90, ua: 12, fa: 60 }, b: { hip: [96, 128], t: -24, th: 84, sh: 96, ft: 90, ua: 12, fa: 60 } };
P["chest-press"] = { props: { seat: 1, back: 1, handle: 1, floor: 1 }, a: { ...SIT, ua: -50, fa: 88 }, b: { ...SIT, ua: 84, fa: 88 } };
P["shoulder-press"] = { props: { seat: 1, back: 1, handle: 1, floor: 1 }, a: { ...SIT, t: -4, ua: 25, fa: 172 }, b: { ...SIT, t: -4, ua: 170, fa: 174 } };
P["leg-ext"] = { props: { seat: 1, back: 1, roller: 1, floor: 1 }, a: { ...SIT, t: -12, sh: 4, ua: 8, fa: 30 }, b: { ...SIT, t: -12, sh: 86, ft: 80, ua: 8, fa: 30 } };
P["leg-curl"] = { props: { prone: 1, rollerBack: 1, floor: 1 }, a: { hip: [100, 130], t: 98, th: -80, sh: -85, ft: -85, ua: 10, fa: 92 }, b: { hip: [100, 130], t: 98, th: -80, sh: -196, ft: -196, ua: 10, fa: 92 } };
P["triceps-dip"] = { props: { seat: 1, back: 1, handle: 1, floor: 1 }, a: { ...SIT, ua: -62, fa: 40 }, b: { ...SIT, ua: -6, fa: -2 } };
P["assisted-dip"] = { props: { dipbars: 1, kneepad: 1 }, a: { anc: "hand", hx: 120, hy: 104, t: 12, ua: -98, fa: 30, th: 8, sh: -92, ft: 0 }, b: { anc: "hand", hx: 120, hy: 104, t: 4, ua: -4, fa: -2, th: 8, sh: -92, ft: 0 } };
P["assisted-pullup"] = { props: { pullbar: 1, kneepad: 1 }, a: { anc: "hand", hx: 118, hy: 46, t: -2, ua: 178, fa: 179, th: 6, sh: -92, ft: 0 }, b: { anc: "hand", hx: 118, hy: 46, t: -8, ua: -28, fa: 172, th: 10, sh: -92, ft: 0 } };
P["lat-pulldown"] = { props: { seat: 1, thighpad: 1, cableTop: 1, bar: 1, floor: 1 }, a: { ...SIT, t: -12, ua: 172, fa: 176 }, b: { ...SIT, t: -16, ua: -22, fa: 152 } };
P["pulldown-close"] = { props: { seat: 1, thighpad: 1, cableTop: 1, handle: 1, floor: 1 }, a: { ...SIT, t: -14, ua: 170, fa: 174 }, b: { ...SIT, t: -18, ua: -28, fa: 140 } };
P["seated-row"] = { props: { seat: 1, chestpad: 1, handle: 1, floor: 1 }, a: { ...SIT, t: 4, ua: 86, fa: 88 }, b: { ...SIT, t: 4, ua: -58, fa: 84 } };
P["biceps-machine"] = { props: { seat: 1, preacher: 1, handle: 1, floor: 1 }, a: { ...SIT, t: 14, ua: 52, fa: 62 }, b: { ...SIT, t: 14, ua: 52, fa: 186 } };
P["triceps-ext"] = { props: { seat: 1, back: 1, preacher: 1, handle: 1, floor: 1 }, a: { ...SIT, t: 0, ua: 58, fa: 178 }, b: { ...SIT, t: 0, ua: 58, fa: 64 } };
P["hammer-rope"] = { props: { floor: 1, cableLow: 1, rope: 1 }, a: { ...STAND, ua: -4, fa: 4 }, b: { ...STAND, ua: -8, fa: 134 } };
P["triceps-rope"] = { props: { floor: 1, cableHigh: 1, rope: 1 }, a: { ...STAND, t: 10, ua: -6, fa: 112 }, b: { ...STAND, t: 10, ua: -6, fa: 6 } };
P["crunch-machine"] = { props: { seat: 1, handle: 1, crunchpad: 1, floor: 1 }, a: { ...SIT, t: -6, pt: -6, rel: 1, ua: 32, fa: 160 }, b: { ...SIT, t: 36, pt: -2, rel: 1, ua: 32, fa: 160 } };
P["rope-crunch"] = { props: { floor: 1, cableHigh: 1, rope: 1 }, a: { hip: [104, 142], t: 10, pt: 10, th: 0, sh: -92, ft: -160, rel: 1, ua: 150, fa: 20 }, b: { hip: [104, 142], t: 66, pt: 18, th: 0, sh: -92, ft: -160, rel: 1, ua: 150, fa: 20 } };
P["leg-raise"] = { props: { captain: 1 }, a: { hip: [104, 112], t: 0, pt: 0, ua: 2, fa: 90, th: 4, sh: 0, ft: -60 }, b: { hip: [104, 112], t: 0, pt: -16, ua: 2, fa: 90, th: 100, sh: 14, ft: 6 } };
P["hack-squat"] = { flip: 1, props: { floor: 1, hackpad: 1 }, a: { ...STAND, t: -32, th: 36, sh: 26, ft: 32, ua: -12, fa: 168 }, b: { ...STAND, t: -32, th: 36, sh: 26, ft: 32, ua: -12, fa: 168 } };
P["smith-squat"] = { flip: 1, props: { floor: 1, smith: 1 }, a: { ...STAND, t: 4, th: -2, sh: -2, ua: -40, fa: 150 }, b: { ...STAND, t: 30, th: 84, sh: -34, ua: -40, fa: 150 } };
P["incline-press"] = { props: { bench: 1, smithBar: 1, floor: 1 }, a: { hip: [96, 132], t: -58, th: 80, sh: -2, ft: 0, ua: -10, fa: 150 }, b: { hip: [96, 132], t: -58, th: 80, sh: -2, ft: 0, ua: 140, fa: 142 } };
P["calf-raise"] = { props: { floor: 1, step: 1, shoulderpad: 1 }, a: { anc: "toe", tx: 120, ty: 170, th: 0, sh: 0, t: 0, ft: 24, ua: -12, fa: 170 }, b: { anc: "toe", tx: 120, ty: 170, th: 0, sh: 0, t: 0, ft: -40, ua: -12, fa: 170 } };
P["plank"] = { props: { floor: 1, mat: 1 }, iso: 1, a: { hip: [112, 153], t: 89, ua: 0, fa: 89, th: -81.4, sh: -81.4, ft: -72, toe: 66 }, b: { hip: [112, 150], t: 88.4, ua: 0, fa: 89, th: -81, sh: -81, ft: -72, toe: 66 } };
P["side-plank"] = { props: { floor: 1, mat: 1 }, iso: 1, a: { hip: [112, 160], t: 72, ua: 2, fa: 92, th: -108, sh: -108, ft: -110 }, b: { hip: [112, 157], t: 72, ua: 2, fa: 92, th: -106, sh: -106, ft: -110 } };
P["cardio"] = { props: { treadmill: 1 }, walk: 1, a: { hip: [116, 98], t: 4, th: 24, sh: 4, ft: 12, th2: -22, sh2: -36, ft2: -20, ua: -22, fa: 4, ua2: 24, fa2: 50 }, b: { hip: [116, 98], t: 4, th: -22, sh: -36, ft: -20, th2: 24, sh2: 4, ft2: 12, ua: 24, fa: 50, ua2: -22, fa2: 4 } };
{ const q = P["assisted-pullup"], pr = { pullbar: 1 }; P["neg-pullup"] = { props: pr, neg: 1, a: q.a, b: q.b }; P["pullup"] = { props: pr, a: q.a, b: q.b }; P["dead-hang"] = { props: pr, iso: 1, a: q.a, b: q.a } }
P["leg-curl-seated"] = { props: { seat: 1, back: 1, roller: 1, floor: 1 }, a: { ...SIT, t: -14, sh: 78, ft: 70, ua: 8, fa: 30 }, b: { ...SIT, t: -14, sh: -18, ft: -30, ua: 8, fa: 30 } };
P["calf-press"] = { props: { recline: 1, floor: 1, sled: 1, grips: 1 }, a: { hip: [96, 128], t: -24, th: 84, sh: 92, ft: 70, ua: 12, fa: 60 }, b: { hip: [96, 128], t: -24, th: 84, sh: 92, ft: 118, ua: 12, fa: 60 } };
P["stairs"] = { props: { floor: 1 }, walk: 1, a: P["cardio"].a, b: P["cardio"].b };
// vue de face / de dos
P["lat-raise"] = { view: "front", props: { floor: 1, cableSide: 1 }, a: { stand: 1, aR: 12, aL: 8, hzR: 22, hzL: 10, dropR: 10, fsR: 1, fsL: 1, one: 1 }, b: { stand: 1, aR: 86, aL: 8, hzR: 22, hzL: 10, dropR: 14, fsR: 1, fsL: 1, one: 1 } };
P["pec-deck"] = { view: "front", props: { seatF: 1, fly: 1 }, a: { stand: 0, aR: 84, aL: 84, hzR: -10, hzL: -10, bendR: 16, bendL: 16, fsR: 1, fsL: 1 }, b: { stand: 0, aR: 84, aL: 84, hzR: 97, hzL: 97, bendR: 16, bendL: 16, fsR: 1, fsL: 1 } };
P["rear-delt"] = { view: "back", props: { seatF: 1, fly: 1 }, a: { stand: 0, aR: 86, aL: 86, hzR: 95, hzL: 95, bendR: 8, bendL: 8, fsR: 1, fsL: 1 }, b: { stand: 0, aR: 86, aL: 86, hzR: -6, hzL: -6, bendR: 8, bendL: 8, fsR: 1, fsL: 1 } };

// nouveaux exercices bras / abdos
P["larry-scott"] = { props: { seat: 1, preacher: 1, bar: 1, ez: 1, floor: 1 }, a: { ...SIT, t: 14, ua: 52, fa: 62 }, b: { ...SIT, t: 14, ua: 52, fa: 186 } };
P["hip-add"] = { props: { seat: 1, back: 1, hipad: "in", floor: 1 }, a: { ...SIT, t: -10, ua: 6, fa: 34, ab: 36 }, b: { ...SIT, t: -10, ua: 6, fa: 34, ab: 3 } };
P["hip-abd"] = { props: { seat: 1, back: 1, hipad: "out", floor: 1 }, a: { ...SIT, t: -10, ua: 6, fa: 34, ab: 3 }, b: { ...SIT, t: -10, ua: 6, fa: 34, ab: 36 } };
P["cable-curl"] = { props: { floor: 1, cableLow: 1, bar: 1 }, a: { ...STAND, ua: -4, fa: 6 }, b: { ...STAND, ua: -10, fa: 132 } };
P["overhead-tri"] = { props: { floor: 1, cableBack: 1, rope: 1 }, a: { ...STAND, t: 18, ua: 150, fa: 290 }, b: { ...STAND, t: 18, ua: 154, fa: 158 } };
P["reverse-crunch"] = { props: { floor: 1, mat: 1 }, a: { hip: [130, 166], t: -90, pt: -90, th: 178, sh: 88, ft: 90, ua: 92, fa: 92 }, b: { hip: [130, 166], t: -90, pt: -122, th: 222, sh: 132, ft: 132, ua: 92, fa: 92 } };

// échauffement et étirements
P["armcircle"] = { view: "front", props: { floor: 1 }, a: { stand: 1, aR: 8, aL: 8, fsR: 1, fsL: 1 }, b: { stand: 1, aR: 175, aL: 175, fsR: 1, fsL: 1 } };
P["jacks"] = { view: "front", props: { floor: 1 }, walk: 1, a: { stand: 1, aR: 12, aL: 12, fsR: 1, fsL: 1, spread: 0 }, b: { stand: 1, aR: 165, aL: 165, fsR: 1, fsL: 1, spread: 1 } };
P["bw-squat"] = { flip: 1, props: { floor: 1 }, a: { ...STAND, t: 2, th: -2, sh: -2, ua: 10, fa: 20 }, b: { ...STAND, t: 28, th: 82, sh: -34, ua: 85, fa: 88 } };
P["st-quad"] = { props: { floor: 1 }, iso: 1, a: { hip: [112, 104], t: 4, th: -18, sh: -168, ft: 175, th2: 0, sh2: 0, ft2: 0, ua: -21, fa: -24, ua2: 8, fa2: 12 }, b: { hip: [112, 104], t: 6, th: -24, sh: -172, ft: 178, th2: 0, sh2: 0, ft2: 0, ua: -26, fa: -30, ua2: 8, fa2: 12 } };
P["st-ham"] = { props: { floor: 1 }, iso: 1, a: { ...STAND, t: 68, ua: 2, fa: 2 }, b: { ...STAND, t: 78, ua: 4, fa: 4 } };
P["st-chest"] = { props: { floor: 1 }, iso: 1, a: { ...STAND, t: -4, ua: -58, fa: -70 }, b: { ...STAND, t: -6, ua: -66, fa: -78 } };
P["st-tri"] = { view: "back", props: { floor: 1 }, iso: 1, a: { stand: 1, aR: 172, aL: 150, fsR: 1, fsL: 1, bend: 150 }, b: { stand: 1, aR: 176, aL: 152, fsR: 1, fsL: 1, bend: 156 } };
P["st-child"] = { props: { floor: 1, mat: 1 }, iso: 1, a: { hip: [80, 156], t: 118.5, pt: 76, th: 67, sh: -92, ft: -165, ua: 73, fa: 82 }, b: { hip: [79, 157], t: 119.5, pt: 76, th: 67.5, sh: -92, ft: -165, ua: 74, fa: 83 } };
P["st-cobra"] = { props: { floor: 1, mat: 1 }, iso: 1, a: { hip: [100, 174], t: 26, pt: 90, th: -85.5, sh: -90, ft: -160, ua: 8, fa: 90 }, b: { hip: [100, 174], t: 24, pt: 90, th: -85.5, sh: -90, ft: -160, ua: 7, fa: 90 } };

// rythme d'une répétition : [montée (effort), contraction tenue, descente contrôlée, pause en bas sans rebond] en secondes
const TEMPO = { comp: [1.0, 0.3, 2.5, 0.4], iso: [1.0, 0.8, 2.2, 0.35], abs: [1.0, 1.0, 2.0, 0.35], calf: [0.8, 1.0, 1.6, 0.8], walk: [0.525, 0, 0.525, 0], hold: [1.6, 0.2, 1.6, 0.2], climb: [0.85, 0, 0.85, 0], warm: [0.45, 0.05, 0.45, 0.05], neg: [0.8, 0.5, 4.2, 0.5] };
const KIND = { comp: ["chest-press", "incline-press", "shoulder-press", "seated-row", "lat-pulldown", "pulldown-close", "assisted-pullup", "assisted-dip", "triceps-dip", "hack-squat", "leg-press", "smith-squat", "bw-squat"], abs: ["crunch-machine", "rope-crunch", "leg-raise", "reverse-crunch"], calf: ["calf-raise", "calf-press"], climb: ["stairs"], neg: ["neg-pullup"], hold: ["dead-hang"], warm: ["armcircle", "jacks"] };

function lerp(a, b, k) { const o = {}; for (const key in a) { const x = a[key], y = b[key]; o[key] = Array.isArray(x) ? [x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k] : (typeof x === "number" && typeof y === "number" ? x + (y - x) * k : x) } return o }
// montée : profil « minimum jerk » (accélère puis freine comme un geste humain) ; descente : vitesse régulière, départ et arrivée en douceur
const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * k * (10 - 15 * k + 6 * k * k);
const easeR = (k, a = .2, d = .3) => { if (k <= 0) return 0; if (k >= 1) return 1; const tot = 1 - a / 2 - d / 2; if (k < a) return (k / 2 - a / (2 * Math.PI) * Math.sin(Math.PI * k / a)) / tot; if (k <= 1 - d) return (a / 2 + k - a) / tot; const y = 1 - k; return (tot - (y / 2 - d / (2 * Math.PI) * Math.sin(Math.PI * y / d))) / tot };

function solve(p) {
  const ua = (p.rel ? p.t : 0) + p.ua, fa = (p.rel ? p.t : 0) + p.fa;
  const ua2 = p.ua2 != null ? p.ua2 : ua, fa2 = p.fa2 != null ? p.fa2 : fa;
  const th2 = p.th2 != null ? p.th2 : p.th, sh2 = p.sh2 != null ? p.sh2 : p.sh, ft2 = p.ft2 != null ? p.ft2 : p.ft;
  let hip, sho;
  if (p.anc === "hand") { sho = add(add([p.hx, p.hy], dn(fa), -L.fa), dn(ua), -L.ua); hip = add(sho, up(p.t), -L.torso) }
  else if (p.anc === "ankle") { hip = add(add([p.ax, p.ay - 4], dn(p.sh), -L.sh), dn(p.th), -L.th) }
  else if (p.anc === "toe") { const fv = [Math.cos(rad(p.ft)), -Math.sin(rad(p.ft))]; const ank = add([p.tx, p.ty], fv, -L.foot); hip = add(add(ank, dn(p.sh), -L.sh), dn(p.th), -L.th) }
  else hip = p.hip;
  sho = sho || add(hip, up(p.t), L.torso);
  const leg = (th, sh, ft) => { const k = add(hip, dn(th), L.th), a = add(k, dn(sh), L.sh), t = add(a, [Math.cos(rad(ft)), -Math.sin(rad(ft))], L.foot); return { k, a, t } };
  const arm = (u, fo) => { const e = add(sho, dn(u), L.ua), w = add(e, dn(fo), L.fa); return { e, w } };
  return { hip, sho, t: p.t, head: add(add(sho, up(p.t), 19), [Math.cos(rad(p.t)), Math.sin(rad(p.t))], 2), neck: add(sho, up(p.t), 7), A: arm(ua, fa), A2: arm(ua2, fa2), G: leg(p.th, p.sh, p.ft), G2: leg(th2, sh2, ft2) };
}

// --------- dessin ---------
const C = { base: "url(#gBody)", far: "url(#gFar)", p: "#ff4d2e", s: "#ffa53a", prop: "#3b4452", prop2: "#556070", line: "#0b0d11" };
function seg(a, b, w, col, cls = "") { return `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" class="${cls}"/>` }
const OUT = "rgba(4,6,9,.6)";
function limb(a, b, w, col) { return seg(a, b, w + 3, OUT) + seg(a, b, w, col) }
function half(a, b, w, col, side) { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1, n = [d[1] / l * side, -d[0] / l * side], o = w / 4; return seg(add(a, n, o), add(b, n, o), w / 2, col, "glow") }
// membre musclé : fuseau effilé avec renflement avant (bf) et arrière (bb)
const PT = q => f(q[0]) + " " + f(q[1]);
function axes(a, b) { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1, u = [d[0] / l, d[1] / l]; return { l, u, n: [u[1], -u[0]] } }
function mus(a, b, w0, w1, bf, bb, col, cls = "") {
  const { l, u, n } = axes(a, b), m = add(a, u, l * .42), wm = (w0 + w1) / 2;
  const p1 = add(a, n, w0 / 2), p2 = add(b, n, w1 / 2), p3 = add(b, n, -w1 / 2), p4 = add(a, n, -w0 / 2), c1 = add(m, n, wm / 2 + bf), c2 = add(m, n, -(wm / 2 + bb));
  return `<path d="M${PT(p1)}Q${PT(c1)} ${PT(p2)}A${f(w1 / 2)} ${f(w1 / 2)} 0 0 1 ${PT(p3)}Q${PT(c2)} ${PT(p4)}A${f(w0 / 2)} ${f(w0 / 2)} 0 0 1 ${PT(p1)}Z" fill="${col}" stroke="${OUT}" stroke-width="1.3"${cls ? ` class="${cls}"` : ""}/>`;
}
// moitié de muscle qui s'allume (side = 1 avant, -1 arrière)
function musHalf(a, b, w0, w1, bulge, side, col) {
  const { l, u, n } = axes(a, b), m = add(a, u, l * .45), wm = (w0 + w1) / 2, s1 = [n[0] * side, n[1] * side];
  const a0 = add(add(a, u, l * .1), s1, .5), b0 = add(add(b, u, -l * .12), s1, .5), e1 = add(add(a, u, l * .1), s1, w0 / 2 - 1.2), e2 = add(add(b, u, -l * .12), s1, w1 / 2 - 1.2), c = add(m, s1, (wm / 2 + bulge) * .98);
  return `<path class="glow" d="M${PT(a0)}L${PT(e1)}Q${PT(c)} ${PT(e2)}L${PT(b0)}Z" fill="${col}"/>`;
}
function zone(mp, ms, ...keys) { return keys.some(k => mp.includes(k)) ? C.p : keys.some(k => ms.includes(k)) ? C.s : null }

function drawSide(j, mp, ms, far) {
  let s = "";
  const limbCol = far ? C.far : C.base;
  // jambe lointaine / bras lointain
  const legSvg = (G, isFar) => {
    const col = isFar ? C.far : C.base; let o = limb(G.a, G.t, 6, col) + mus(G.k, G.a, 12.5, 7, .6, 3.6, col) + mus(j.hip, G.k, 18, 11.5, 3.4, 2.4, col) + `<circle cx="${f(G.k[0])}" cy="${f(G.k[1])}" r="5.6" fill="${col}"/>`;
    const q = zone(mp, ms, "quads"), h = zone(mp, ms, "hamstrings"), c = zone(mp, ms, "calves");
    if (q) o += musHalf(j.hip, G.k, 18, 11.5, 3.4, 1, q); if (h) o += musHalf(j.hip, G.k, 18, 11.5, 2.4, -1, h); if (c) o += musHalf(G.k, G.a, 12.5, 7, 3.6, -1, c);
    return o
  };
  const armSvg = (A, isFar) => {
    const col = isFar ? C.far : C.base; let o = mus(A.e, A.w, 10, 6.4, 1.6, 1, col) + mus(j.sho, A.e, 12.5, 8.6, 2.6, 2.2, col) + `<circle cx="${f(A.e[0])}" cy="${f(A.e[1])}" r="4.4" fill="${col}"/>` + `<circle cx="${f(A.w[0])}" cy="${f(A.w[1])}" r="4.6" fill="${col}" stroke="${OUT}" stroke-width="1.5"/>`;
    const b = zone(mp, ms, "biceps"), tr = zone(mp, ms, "triceps"), fo = zone(mp, ms, "forearms");
    if (b) o += musHalf(j.sho, A.e, 12.5, 8.6, 2.6, 1, b); if (tr) o += musHalf(j.sho, A.e, 12.5, 8.6, 2.2, -1, tr); if (fo) o += musHalf(A.e, A.w, 10, 6.4, 1.6, 1, fo);
    return o
  };
  s += `<g opacity=".78">${legSvg(j.G2, true)}${armSvg(j.A2, true)}</g>`;
  // fessiers
  const n = [Math.cos(rad(j.t)), Math.sin(rad(j.t))], u = up(j.t);
  const gl = zone(mp, ms, "glutes");
  s += `<circle cx="${f(j.hip[0] - n[0] * 7)}" cy="${f(j.hip[1] - n[1] * 7)}" r="10.5" fill="${C.base}"/>`;
  if (gl) s += `<circle class="glow" cx="${f(j.hip[0] - n[0] * 8)}" cy="${f(j.hip[1] - n[1] * 8)}" r="7.5" fill="${gl}"/>`;
  // torse en 4 zones
  const M = add(j.hip, u, L.torso * .5), S = j.sho, H = j.hip;
  const poly = (pts, col) => `<path d="M${pts.map(p => f(p[0]) + " " + f(p[1])).join("L")}Z" fill="${col}" stroke="${OUT}" stroke-width="8" stroke-linejoin="round"/><path d="M${pts.map(p => f(p[0]) + " " + f(p[1])).join("L")}Z" fill="${col}" stroke="${col}" stroke-width="5" stroke-linejoin="round"/>`;
  { const T = L.torso, a1 = add(S, n, 13.5), a2 = add(M, n, 10.5), a3 = add(H, n, 10), b3 = add(H, n, -11.5), b2 = add(M, n, -10.5), b1 = add(S, n, -13), cp = add(add(S, u, -T * .2), n, 16.5), ca = add(add(M, u, -T * .26), n, 10), cl = add(add(M, u, -T * .26), n, -11.5), ct = add(add(S, u, -T * .2), n, -15);
    s += `<path d="M${PT(a1)}Q${PT(cp)} ${PT(a2)}Q${PT(ca)} ${PT(a3)}L${PT(b3)}Q${PT(cl)} ${PT(b2)}Q${PT(ct)} ${PT(b1)}Q${PT(add(S, u, 6))} ${PT(a1)}Z" fill="${C.base}" stroke="${OUT}" stroke-width="1.4"/>`;
    s += `<path d="M${PT(add(add(S, u, -T * .36), n, 13.2))}Q${PT(add(add(S, u, -T * .38), n, 7))} ${PT(add(add(S, u, -T * .34), n, 2))}" stroke="rgba(40,48,60,.35)" stroke-width="1.2" fill="none"/>`;
    [.24, .42, .6].forEach(k => { const y = add(H, u, T * k); s += `<line x1="${f(add(y, n, 9.6)[0])}" y1="${f(add(y, n, 9.6)[1])}" x2="${f(add(y, n, 6)[0])}" y2="${f(add(y, n, 6)[1])}" stroke="rgba(40,48,60,.32)" stroke-width="1.1" stroke-linecap="round"/>` }) }
  const zc = zone(mp, ms, "chest"), za = zone(mp, ms, "abs"), zo = zone(mp, ms, "obliques"), zb = zone(mp, ms, "lats", "midback", "traps"), zl = zone(mp, ms, "lowerback");
  const zpoly = (pts, col) => `<path class="glow" d="M${pts.map(p => f(p[0]) + " " + f(p[1])).join("L")}Z" fill="${col}" stroke="${col}" stroke-width="2.5" stroke-linejoin="round"/>`;
  if (zc) s += zpoly([add(add(S, n, 11), u, -3), add(add(M, n, 9.5), u, 6), add(add(M, [0, 0]), u, 6), add(S, u, -3)], zc);
  if (za) s += zpoly([add(add(M, n, 9.5), u, 3), add(add(H, n, 9), u, 3), add(add(H, n, 2), u, 3), add(add(M, n, 2), u, 3)], za);
  if (zo) s += zpoly([add(add(M, n, 1.5), u, 2), add(add(H, n, 1.5), u, 4), add(add(H, n, -4), u, 4), add(add(M, n, -4), u, 2)], zo);
  if (zb) s += zpoly([add(add(S, n, -10), u, -3), add(add(M, n, -9.5), u, 2), add(add(M, n, -2), u, 2), add(add(S, n, -2), u, -3)], zb);
  if (zl) s += zpoly([add(add(M, n, -9.5), u, 1), add(add(H, n, -10), u, 5), add(add(H, n, -3), u, 5), add(add(M, n, -3), u, 1)], zl);
  // tête
  s += limb(j.sho, j.neck, 8.5, C.base) + `<circle cx="${f(j.head[0])}" cy="${f(j.head[1])}" r="10" fill="${C.base}" stroke="${OUT}" stroke-width="1.5"/>`;
  { const hc = j.head, hp = add(add(hc, n, 10 * .5), u, 10 * .86), hb = add(add(hc, n, -10 * .93), u, 10 * .1); s += `<path d="M${PT(hp)}A10 10 0 0 0 ${PT(hb)}Q${PT(add(hc, u, 3))} ${PT(hp)}Z" fill="#2b313b"/>` }
  // jambe proche
  s += legSvg(j.G, false);
  // épaule + bras proche
  const dl = zone(mp, ms, "delt-front", "delt-side", "delt-rear");
  s += `<circle cx="${f(S[0])}" cy="${f(S[1] + 1)}" r="8.2" fill="${C.base}" stroke="${OUT}" stroke-width="1.5"/>`;
  if (dl) s += `<circle class="glow" cx="${f(S[0])}" cy="${f(S[1] + 1)}" r="6.4" fill="${dl}"/>`;
  s += armSvg(j.A, false);
  return s;
}

function drawFront(p, mp, ms, back) {
  const cx = 120, sy = p.stand ? 62 : 84, hy = sy + 48;
  let s = "";
  const col = C.base;
  // jambes
  if (p.stand) { const sp = (p.spread || 0) * 16, lg = sd => { const t = [cx + sd * 9, hy], an = [cx + sd * (11 + sp), hy + 72 - sp * .3], k = [(t[0] + an[0]) / 2 + sd * 1.5, (t[1] + an[1]) / 2]; return mus(k, an, 12, 7.5, 1.6, 1.6, col) + mus(t, k, 17, 11.5, 2, 2, col) }; s += lg(-1) + lg(1); const q = zone(mp, ms, back ? "hamstrings" : "quads"); if (q) s += seg([cx - 9, hy + 4], [cx - 10, hy + 34], 9, q, "glow") + seg([cx + 9, hy + 4], [cx + 10, hy + 34], 9, q, "glow") }
  else { s += seg([cx - 11, hy + 2], [cx - 14, hy + 26], 15, col) + seg([cx + 11, hy + 2], [cx + 14, hy + 26], 15, col) + seg([cx - 14, hy + 26], [cx - 15, hy + 60], 11, col) + seg([cx + 14, hy + 26], [cx + 15, hy + 60], 11, col) }
  // bras (derrière le torse si raccourcis vers l'avant)
  const arm = (side, a, fs) => {
    const sh = [cx + side * 17, sy + 3], d = [Math.sin(rad(a)) * side, Math.cos(rad(a))];
    const e = add(sh, d, L.ua * fs), b = rad(p.bend || 0), d2 = [Math.sin(rad(a) - b * Math.sign(1)) * side, Math.cos(rad(a) - b)];
    const w = add(e, d2, L.fa * fs);
    let o = mus(e, w, 9.5, 6.4, 1.2, 1.2, col) + mus(sh, e, 12.5, 8.6, 2, 2, col) + `<circle cx="${f(w[0])}" cy="${f(w[1])}" r="4.8" fill="${col}"/>`;
    const bz = zone(mp, ms, back ? "triceps" : "biceps"); if (bz && fs > .5) o += seg(sh, e, 6, bz, "glow");
    return { o, w };
  };
  const R = arm(1, p.aR, p.fsR), Lf = arm(-1, p.aL, p.fsL);
  const behind = p.fsR < .6;
  if (behind) s += R.o + Lf.o;
  // torse
  s += `<path d="M${cx - 21} ${sy}Q${cx} ${sy - 7} ${cx + 21} ${sy}L${cx + 15} ${hy - 6}Q${cx} ${hy + 4} ${cx - 15} ${hy - 6}Z" fill="${col}"/>`;
  if (!back) {
    s += `<path d="M${cx - 16} ${sy + 18}Q${cx - 8} ${sy + 22} ${cx} ${sy + 17}Q${cx + 8} ${sy + 22} ${cx + 16} ${sy + 18}" stroke="rgba(40,48,60,.35)" stroke-width="1.3" fill="none"/><line x1="${cx}" y1="${sy + 20}" x2="${cx}" y2="${hy - 6}" stroke="rgba(40,48,60,.3)" stroke-width="1.1"/>` + [.45, .62, .79].map(k => `<line x1="${cx - 6}" y1="${f(sy + (hy - sy) * k)}" x2="${cx + 6}" y2="${f(sy + (hy - sy) * k)}" stroke="rgba(40,48,60,.28)" stroke-width="1.1"/>`).join("");
    const zc = zone(mp, ms, "chest"); if (zc) s += `<path class="glow" d="M${cx - 2} ${sy + 3}L${cx - 17} ${sy + 3}Q${cx - 19} ${sy + 16} ${cx - 2} ${sy + 19}Z M${cx + 2} ${sy + 3}L${cx + 17} ${sy + 3}Q${cx + 19} ${sy + 16} ${cx + 2} ${sy + 19}Z" fill="${zc}"/>`;
    const za = zone(mp, ms, "abs"); if (za) s += `<rect class="glow" x="${cx - 6}" y="${sy + 22}" width="12" height="${hy - sy - 28}" rx="3" fill="${za}"/>`;
  } else {
    const zt = zone(mp, ms, "traps"); if (zt) s += `<path class="glow" d="M${cx - 14} ${sy - 1}L${cx} ${sy - 6}L${cx + 14} ${sy - 1}L${cx} ${sy + 14}Z" fill="${zt}"/>`;
    const zb = zone(mp, ms, "midback", "lats"); if (zb) s += `<path class="glow" d="M${cx - 13} ${sy + 6}L${cx + 13} ${sy + 6}L${cx + 9} ${sy + 26}L${cx - 9} ${sy + 26}Z" fill="${zb}"/>`;
  }
  s += seg([cx, sy - 4], [cx, sy - 11], 9, col) + `<circle cx="${cx}" cy="${sy - 20}" r="10.5" fill="${col}"/>`;
  const dl = zone(mp, ms, "delt-side", back ? "delt-rear" : "delt-front", "delt-rear");
  s += `<circle cx="${cx - 18}" cy="${sy + 3}" r="8" fill="${col}"/><circle cx="${cx + 18}" cy="${sy + 3}" r="8" fill="${col}"/>`;
  if (dl) s += `<circle class="glow" cx="${cx - 18}" cy="${sy + 3}" r="6.2" fill="${dl}"/><circle class="glow" cx="${cx + 18}" cy="${sy + 3}" r="6.2" fill="${dl}"/>`;
  if (!behind) s += R.o + Lf.o;
  return { s, R: R.w, Lw: Lf.w, cx, sy, hy };
}

let KK = 0;
function stackSvg(x, lift) {
  let o = `<line x1="${x + 2}" y1="66" x2="${x + 2}" y2="184" stroke="#2c333d" stroke-width="2"/><line x1="${x + 22}" y1="66" x2="${x + 22}" y2="184" stroke="#2c333d" stroke-width="2"/><rect x="${x - 2}" y="60" width="28" height="6" rx="2" fill="${C.prop}"/><circle cx="${x + 12}" cy="63" r="4" fill="${C.prop2}"/>`;
  for (let i = 0; i < 10; i++) { const y = 136 + i * 4.8, up = i < 4 ? lift : 0; o += `<rect x="${x + 3}" y="${f(y - up)}" width="18" height="4" rx="1" fill="${i < 4 ? "#6b7685" : "#454e5b"}"/>` }
  o += `<line x1="${x + 12}" y1="67" x2="${x + 12}" y2="${f(136 - lift)}" stroke="#9aa3ae" stroke-width="1.3"/><rect x="${x + 9}" y="${f(150.5 - lift)}" width="6" height="2.6" rx="1" fill="#ff6a3d"/>`;
  return o;
}
function props(def, j, fr) {
  const pr = def.props || {}; let s = "", top = "";
  const P1 = C.prop, P2 = C.prop2;
  { const machine = pr.handle || pr.roller || pr.rollerTop || pr.cableLow || pr.cableHigh || pr.cableSide || pr.cableTop || pr.shoulderpad || pr.seatF || pr.cableBack, assist = pr.pullbar || pr.dipbars;
    if (machine || assist) { const x = pr.cableBack ? 4 : pr.cableSide ? 212 : 206, lift = (assist ? 1 - KK : KK) * 30; s += stackSvg(x, lift); if (pr.handle && j) s += `<line x1="${f(j.A.w[0])}" y1="${f(j.A.w[1])}" x2="${x + 12}" y2="63" stroke="#9aa3ae" stroke-width="1.4"/>` } }
  if (pr.floor && !fr && j) { const cx = (j.G.a[0] + j.hip[0]) / 2; s += `<ellipse cx="${f(cx)}" cy="185" rx="38" ry="3.6" fill="#000" opacity=".35"/>` }
  if (pr.floor && fr) s += `<ellipse cx="120" cy="185" rx="34" ry="3.6" fill="#000" opacity=".35"/>`;
  if (pr.floor) s += `<rect x="0" y="184" width="240" height="16" fill="${P1}" opacity=".55"/>`;
  if (pr.mat) s += `<rect x="40" y="181" width="160" height="5" rx="2" fill="${P2}"/>`;
  if (fr) {
    if (pr.seatF) s += `<rect x="${fr.cx - 30}" y="${fr.hy + 2}" width="60" height="9" rx="4" fill="${P2}"/><rect x="${fr.cx - 4}" y="${fr.hy + 10}" width="8" height="64" fill="${P1}"/>`;
    if (pr.cableSide) { s += `<rect x="196" y="20" width="12" height="166" rx="3" fill="${P1}"/><circle cx="196" cy="176" r="5" fill="${P2}"/>`; top += `<line x1="196" y1="176" x2="${f(fr.R[0])}" y2="${f(fr.R[1])}" stroke="#9aa3ae" stroke-width="1.4"/>` }
    return { s, top };
  }
  const H = j.hip, w = j.A.w;
  if (pr.seat) s += `<rect x="${H[0] - 20}" y="${H[1] + 8}" width="44" height="8" rx="4" fill="${P2}"/><rect x="${H[0] - 2}" y="${H[1] + 16}" width="8" height="${180 - H[1] - 16}" fill="${P1}"/>`;
  if (pr.back) { const n = [Math.cos(rad(j.t)), Math.sin(rad(j.t))], b0 = add(H, n, -16), b1 = add(add(H, up(j.t), 54), n, -16); s += seg(b0, b1, 8, P2) }
  if (pr.recline) { const [x, y, t] = pr.recline, n = [Math.cos(rad(t)), Math.sin(rad(t))]; s += seg(add([x, y], n, -15), add(add([x, y], up(t), 62), n, -15), 9, P2) + `<rect x="${x - 26}" y="${y + 8}" width="40" height="8" rx="4" fill="${P2}"/><rect x="${x - 10}" y="${y + 16}" width="8" height="${178 - y - 16}" fill="${P1}"/>` }
  if (pr.sled) { const a = j.G.a, t = j.G.t, d = [Math.cos(rad(-35)), -Math.sin(rad(-35))]; s += `<line x1="120" y1="190" x2="236" y2="30" stroke="${P1}" stroke-width="6"/>`; const m = [(a[0] + t[0]) / 2, (a[1] + t[1]) / 2], pd = [0.57, 0.82]; top += seg(add(m, pd, -18), add(m, pd, 18), 7, P2) + seg(add(m, [0.82, -0.57], 6), add(add(m, [0.82, -0.57], 6), [0.82, -0.57], 26), 10, P1) }
  if (pr.handle) top += `<rect x="${f(w[0] - 5)}" y="${f(w[1] - 3)}" width="10" height="6" rx="3" fill="${P2}" stroke="#7d8896" stroke-width="1"/>`;
  if (pr.roller) { const a = j.G.a; top += `<circle cx="${f(a[0] + 3)}" cy="${f(a[1] - 3)}" r="5.5" fill="${P2}" stroke="#7d8896"/>` }
  if (pr.rollerTop) { const a = j.G.a; top += `<circle cx="${f(a[0] - 4)}" cy="${f(a[1] - 6)}" r="5.5" fill="${P2}" stroke="#7d8896"/>` }
  if (pr.thighpad) { const k = j.G.k; top += `<circle cx="${f(k[0] - 8)}" cy="${f(k[1] - 10)}" r="5.5" fill="${P2}" stroke="#7d8896"/>` }
  if (pr.chestpad) { const n = [Math.cos(rad(j.t)), Math.sin(rad(j.t))]; s += seg(add(add(H, n, 18), up(j.t), 18), add(add(H, n, 18), up(j.t), 46), 8, P2) + seg(add(add(H, n, 22), up(j.t), 26), [H[0] + 22, 184], 6, P1) }
  if (pr.preacher) { const sh = j.sho, e = j.A.e, d = [e[0] - sh[0], e[1] - sh[1]], l = Math.hypot(...d), n = [d[1] / l, -d[0] / l]; s += seg(add(sh, n, -7), add(e, n, -7), 7, P2) + seg(add(e, n, -10), [e[0] - 4, 184], 6, P1) }
  if (pr.cableTop) { s += `<rect x="${f(w[0] - 4)}" y="0" width="8" height="10" fill="${P1}"/><circle cx="${f(w[0])}" cy="10" r="4" fill="${P2}"/>`; top += `<line x1="${f(w[0])}" y1="10" x2="${f(w[0])}" y2="${f(w[1])}" stroke="#9aa3ae" stroke-width="1.4"/>` }
  if (pr.bar) top += seg([w[0] - 3, w[1]], [w[0] + 3, w[1]], 5, "#9aa3ae") + `<circle cx="${f(w[0])}" cy="${f(w[1])}" r="3" fill="${P2}"/>`;
  if (pr.cableLow) { s += `<rect x="186" y="40" width="12" height="146" rx="3" fill="${P1}"/><circle cx="186" cy="176" r="5" fill="${P2}"/>`; top += `<line x1="186" y1="176" x2="${f(w[0])}" y2="${f(w[1])}" stroke="#9aa3ae" stroke-width="1.4"/>` }
  if (pr.cableHigh) { s += `<rect x="186" y="6" width="12" height="178" rx="3" fill="${P1}"/><circle cx="186" cy="16" r="5" fill="${P2}"/>`; top += `<line x1="186" y1="16" x2="${f(w[0])}" y2="${f(w[1])}" stroke="#9aa3ae" stroke-width="1.4"/>` }
  if (pr.cableBack) { s += `<rect x="30" y="40" width="12" height="146" rx="3" fill="${P1}"/><circle cx="42" cy="176" r="5" fill="${P2}"/>`; top += `<line x1="42" y1="176" x2="${f(w[0])}" y2="${f(w[1])}" stroke="#9aa3ae" stroke-width="1.4"/>` }
  if (pr.rope) top += `<circle cx="${f(w[0])}" cy="${f(w[1])}" r="3.2" fill="#c9a36b"/>`;
  if (pr.pullbar || pr.dipbars) { const hx = def.a.hx, hy = def.a.hy; s += `<rect x="${hx + 22}" y="6" width="12" height="180" rx="3" fill="${P1}"/>` + seg([hx - 6, hy], [hx + 28, hy], 7, P2) }
  if (pr.kneepad) { const k = j.G.k; s += seg([k[0] - 26, k[1] + 7], [k[0] + 8, k[1] + 7], 8, P2) + `<line x1="${f(k[0] - 6)}" y1="${f(k[1] + 11)}" x2="${f(k[0] - 6)}" y2="184" stroke="${P1}" stroke-width="6"/>` }
  if (pr.captain) { const n = [Math.cos(rad(j.t)), Math.sin(rad(j.t))]; s += seg(add(H, n, -15), add(add(H, up(j.t), 58), n, -15), 9, P2) + `<rect x="${f(H[0] - 22)}" y="20" width="9" height="166" fill="${P1}"/>`; top += seg([j.A.e[0] - 4, j.A.e[1] + 7], [j.A.w[0] + 6, j.A.w[1] + 7], 7, P2) }
  if (pr.hackpad) { const n = [Math.cos(rad(j.t)), Math.sin(rad(j.t))]; s += seg(add(H, n, -14), add(add(H, up(j.t), 52), n, -14), 9, P2) }
  if (pr.smith) { s += `<rect x="70" y="4" width="6" height="182" fill="${P1}"/><rect x="164" y="4" width="6" height="182" fill="${P1}"/>`; const sh = j.sho; top += seg([sh[0] - 14, sh[1] - 3], [sh[0] + 6, sh[1] - 3], 5, "#9aa3ae") + `<circle cx="${f(sh[0] - 4)}" cy="${f(sh[1] - 3)}" r="10" fill="none" stroke="${P2}" stroke-width="4"/>` }
  if (pr.bench) { const t = -58, n = [Math.cos(rad(t)), Math.sin(rad(t))]; s += seg(add(H, n, -14), add(add(H, up(t), 60), n, -14), 9, P2) + `<rect x="${H[0] - 30}" y="${H[1] + 8}" width="44" height="8" rx="4" fill="${P2}"/><rect x="${H[0] - 14}" y="${H[1] + 16}" width="8" height="${168 - H[1]}" fill="${P1}"/>` }
  if (pr.smithBar) { s += `<rect x="150" y="4" width="6" height="182" fill="${P1}"/>`; top += `<circle cx="${f(w[0])}" cy="${f(w[1])}" r="11" fill="none" stroke="${P2}" stroke-width="4"/><circle cx="${f(w[0])}" cy="${f(w[1])}" r="2.6" fill="#9aa3ae"/>` }
  if (pr.step) s += `<rect x="96" y="170" width="36" height="14" rx="2" fill="${P2}"/>`;
  if (pr.shoulderpad) { const sh = j.sho; top += `<rect x="${f(sh[0] - 12)}" y="${f(sh[1] - 9)}" width="22" height="7" rx="3" fill="${P2}"/>`; s += `<rect x="${f(sh[0] - 40)}" y="${f(sh[1] - 8)}" width="6" height="${f(190 - sh[1])}" fill="${P1}"/>` }
  if (pr.treadmill) { s += `<path d="M40 178L210 165L212 175L42 188Z" fill="${P1}"/><line x1="200" y1="166" x2="214" y2="60" stroke="${P1}" stroke-width="6"/><rect x="196" y="52" width="26" height="12" rx="3" fill="${P2}"/>` }
  return { s, top };
}

const DEFS = `<defs><linearGradient id="gBody" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="200" y2="200"><stop offset="0" stop-color="#dfe5ec"/><stop offset="1" stop-color="#97a2b0"/></linearGradient><linearGradient id="gFar" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="200" y2="200"><stop offset="0" stop-color="#8a95a3"/><stop offset="1" stop-color="#5c6674"/></linearGradient><filter id="gl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><style>.glow{filter:url(#gl)}</style>`;

export function frame(id, k, mp, ms, o = {}) {
  const def = P[id]; if (!def) return "";
  const p = lerp(def.a, def.b, k); KK = k;
  const gop = def.iso || def.walk ? .9 : (.45 + .55 * k).toFixed(2), glow = x => x.replace(/class="glow"/g, `class="glow" opacity="${gop}"`);
  let ghost = "";
  if (o.ghost && !def.iso && !def.walk && k < .97) ghost = `<g opacity="${f(.2 * (1 - k))}">${def.view ? drawFront(def.b, [], [], def.view === "back").s : drawSide(solve(def.b), [], [])}</g>`;
  if (def.view) { const fr = drawFront(p, mp, ms, def.view === "back"); const pr = props(def, null, fr); return DEFS + pr.s + ghost + glow(fr.s) + pr.top }
  const j = solve(p), pr = props(def, j, null);
  return DEFS + pr.s + ghost + glow(drawSide(j, mp, ms)) + pr.top;
}
export const hasAnim = id => !!P[id];
export const poseDef = id => P[id];
export { solve, lerp, ease, easeR };
export function tempoOf(id) { const d = P[id]; if (!d) return TEMPO.iso; for (const k in KIND) if (KIND[k].includes(id)) return TEMPO[k]; return d.walk ? TEMPO.walk : d.iso ? TEMPO.hold : TEMPO.iso }

// Lecteur : vitesse 0,5× / 1× / 2×, pause, curseur.
export function player(svg, id, mp, ms, onPhase) {
  const tp = tempoOf(id), tot = tp.reduce((a, b) => a + b, 0);
  let speed = 1, playing = true, t = 0, last = performance.now(), raf = 0, lastPh = "";
  const kAt = tt => { let x = tt % tot; if (x < tp[0]) return { k: ease(x / tp[0]), ph: P[id].walk ? "" : "effort" }; x -= tp[0]; if (x < tp[1]) return { k: 1, ph: P[id].walk ? "" : "tiens" }; x -= tp[1]; if (x < tp[2]) return { k: 1 - (P[id].walk ? ease : easeR)(x / tp[2]), ph: P[id].walk ? "" : "retour" }; return { k: 0, ph: P[id].walk ? "" : "départ" } };
  const draw = () => { const r = kAt(t); svg.innerHTML = frame(id, P[id].flip ? 1 - r.k : r.k, mp, ms, { ghost: true }); if (onPhase && r.ph !== lastPh) { lastPh = r.ph; onPhase(r.ph, t % tot / tot) } else if (onPhase) onPhase(null, t % tot / tot) };
  const loop = now => { const dt = Math.min(.1, (now - last) / 1000); last = now; if (playing) t += dt * speed; draw(); raf = requestAnimationFrame(loop) };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches; if (reduce) playing = false;
  raf = requestAnimationFrame(loop);
  return { setSpeed(v) { speed = v }, toggle() { playing = !playing; return playing }, get playing() { return playing }, seek(fr) { t = fr * tot; playing = false; draw() }, stop() { cancelAnimationFrame(raf) } };
}
