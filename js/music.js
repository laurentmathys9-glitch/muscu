// Musique intégrée, sans pub :
// - radios en direct de service public / associatives (Radio France, SomaFM, Radio Paradise) : les vrais titres connus, sans coupure pub ;
// - catalogue ouvert Audius (les artistes y publient eux-mêmes leurs sons) : radios sans fin et recherche.
// Lecture directe dans TRACÉ, sans compte, sans redirection.
const APP = "TRACE-muscu";
const HOSTS = ["https://api.audius.co/v1", "https://discoveryprovider.audius.co/v1"];
let host = 0;

export const STATIONS = [
  { id: "beast", n: "Muscu à fond", d: "Rap, trap, phonk : pour les grosses séries", c: "#ff4a24", src: [{ g: "Hip-Hop/Rap" }, { q: "phonk" }, { g: "Trap" }, { q: "workout" }] },
  { id: "rapfr", n: "Rap FR indé", d: "Rap et drill en français", c: "#2f80ff", src: [{ q: "rap fr" }, { q: "rap français" }, { q: "drill fr" }, { q: "rap francais" }] },
  { id: "cardio", n: "Marche & cardio", d: "Électro et house, rythme régulier", c: "#2ed47a", src: [{ g: "Electronic" }, { g: "House" }, { g: "Drum & Bass" }] },
  { id: "vibes", n: "Good vibes", d: "R&B, pop, afro : bonne humeur", c: "#ffbf1a", src: [{ g: "R&B/Soul" }, { g: "Pop" }, { q: "afro" }] },
  { id: "xmas", n: "Noël", d: "Chants de Noël, reprises, Noël lo-fi", c: "#e23b3b", season: 1, src: [{ q: "christmas" }, { q: "noel" }, { q: "christmas lofi" }, { q: "jingle bells" }] },
  { id: "sax", n: "Saxo", d: "Saxophone : smooth, house, jazz", c: "#d9a441", src: [{ q: "saxophone" }, { q: "sax" }, { q: "sax house" }] },
  { id: "piano", n: "Piano", d: "Piano doux, lo-fi et classique", c: "#8fa7c7", src: [{ q: "piano" }, { q: "piano lofi" }, { g: "Classical" }] },
  { id: "jazz", n: "Jazz", d: "Jazz, jazz-hop, smooth jazz", c: "#c27c4a", src: [{ g: "Jazz" }, { q: "jazz hop" }, { q: "smooth jazz" }] },
  { id: "rock", n: "Rock & metal", d: "Guitares saturées pour les grosses charges", c: "#9aa0a8", src: [{ g: "Rock" }, { g: "Metal" }, { g: "Alternative" }] },
  { id: "latino", n: "Latino", d: "Reggaeton, latin pop", c: "#ff7a3d", src: [{ g: "Latin" }, { q: "reggaeton" }] },
  { id: "afro", n: "Afro & dancehall", d: "Afrobeats, amapiano, dancehall", c: "#3ccf91", src: [{ q: "afrobeats" }, { q: "amapiano" }, { g: "Dancehall" }] },
  { id: "funk", n: "Funk & disco", d: "Groove qui donne la pêche", c: "#ff5fa2", src: [{ g: "Funk" }, { g: "Disco" }] },
  { id: "chill", n: "Récup chill", d: "Lo-fi pour les étirements", c: "#a05cff", src: [{ g: "Lo-Fi" }] }
];

// ---------- radios en direct : les titres connus, diffusés par des radios sans coupure publicitaire ----------
const RF = n => [`https://icecast.radiofrance.fr/${n}-midfi.mp3?id=radiofrance`, `https://icecast.radiofrance.fr/${n}-hifi.aac?id=radiofrance`, `https://stream.radiofrance.fr/${n}/${n}_hifi.m3u8?id=radiofrance`];
const SOMA = n => [`https://ice1.somafm.com/${n}-128-mp3`, `https://ice2.somafm.com/${n}-128-mp3`, `https://ice4.somafm.com/${n}-128-aac`];
export const LIVE = [
  { id: "hits", n: "Rap & R'n'B", items: [
    { id: "l-rapfr", n: "Rap FR", d: "Les sons rap français du moment", c: "#2f80ff", u: RF("mouvrapfr") },
    { id: "l-mouv", n: "Mouv'", d: "Rap, R'n'B, afro : les hits", c: "#ff3b6b", u: RF("mouv") },
    { id: "l-rapus", n: "Rap US", d: "Les classiques et nouveautés US", c: "#7b61ff", u: RF("mouvrapus") },
    { id: "l-classics", n: "Classiques du rap", d: "Les sons cultes FR et US", c: "#ffb020", u: RF("mouvclassics") },
    { id: "l-rnb", n: "R'n'B & soul", d: "R'n'B d'hier et d'aujourd'hui", c: "#ff6fb5", u: RF("mouvrnb") },
    { id: "l-mix", n: "100 % Mix", d: "Les mix des DJ, sans blabla", c: "#22c7d6", u: RF("mouv100p100mix") },
    { id: "l-fiphh", n: "FIP Hip-Hop", d: "Hip-hop du monde entier", c: "#5ad06b", u: RF("fiphiphop") }] },
  { id: "pop", n: "Pop, rock & électro", items: [
    { id: "l-pop", n: "FIP Pop", d: "Pop connue et pépites", c: "#ff8a3d", u: RF("fippop") },
    { id: "l-rock", n: "FIP Rock", d: "Rock, des légendes à aujourd'hui", c: "#c9ccd2", u: RF("fiprock") },
    { id: "l-electro", n: "FIP Électro", d: "Électro, house, techno", c: "#3dd6c8", u: RF("fipelectro") },
    { id: "l-groove", n: "FIP Groove", d: "Funk, soul, disco", c: "#ff5fa2", u: RF("fipgroove") },
    { id: "l-new", n: "FIP Nouveautés", d: "Les sorties du moment", c: "#ffd23d", u: RF("fipnouveautes") },
    { id: "l-reggae", n: "FIP Reggae", d: "Reggae, dub, dancehall", c: "#3ccf6e", u: RF("fipreggae") },
    { id: "l-metal", n: "FIP Metal", d: "Pour les séries les plus lourdes", c: "#8a8f98", u: RF("fipmetal") },
    { id: "l-rp", n: "Radio Paradise", d: "Rock et pop cultes, sans pub", c: "#4aa3ff", u: ["https://stream.radioparadise.com/mp3-192", "https://stream.radioparadise.com/aac-128"], np: "rp" }] },
  { id: "jazz", n: "Jazz, saxo & piano", items: [
    { id: "l-fipjazz", n: "FIP Jazz", d: "Jazz, saxo, trompette, grands noms", c: "#d9a441", u: RF("fipjazz") },
    { id: "l-lajazz", n: "La Jazz", d: "France Musique : jazz classique et moderne", c: "#c27c4a", u: RF("francemusiquelajazz") },
    { id: "l-piano", n: "Piano Zen", d: "Piano : classique, jazz, musiques de film", c: "#8fa7c7", u: RF("francemusiquepianozen") },
    { id: "l-bo", n: "Musiques de films", d: "Les B.O. les plus connues", c: "#b18cff", u: RF("francemusiquelabo") },
    { id: "l-classic", n: "Classique facile", d: "Les grands airs connus", c: "#e7d3a1", u: RF("francemusiqueeasyclassique") },
    { id: "l-soma-jazz", n: "Sonic Universe", d: "Jazz moderne, sans pub", c: "#a5743f", u: SOMA("sonicuniverse"), np: "soma:sonicuniverse" }] },
  { id: "xmas", n: "Noël", season: 1, items: [
    { id: "l-xsoul", n: "Noël soul", d: "Les classiques soul de Noël", c: "#e23b3b", u: SOMA("jollysoul"), np: "soma:jollysoul" },
    { id: "l-xlounge", n: "Noël lounge", d: "Crooners et Noël tout doux", c: "#2fa36b", u: SOMA("christmas"), np: "soma:christmas" },
    { id: "l-xrock", n: "Noël rock", d: "Chansons de Noël version rock", c: "#ff7a3d", u: SOMA("xmasrocks"), np: "soma:xmasrocks" },
    { id: "l-xfrisko", n: "Noël décalé", d: "Reprises de Noël inattendues", c: "#ffd23d", u: SOMA("xmasinfrisko"), np: "soma:xmasinfrisko" }] }
];
export const liveAll = () => LIVE.flatMap(g => g.items.map(x => ({ ...x, g: g.id })));
export const liveById = id => liveAll().find(x => x.id === id) || null;
export const liveItem = x => ({ k: "live", v: x.id, t: x.n, a: "En direct", art: "", u: x.u, np: x.np || "", c: x.c });
// Noël : affiché de mi-novembre à mi-janvier
export const xmasSeason = (d = new Date()) => { const m = d.getMonth(), j = d.getDate(); return (m === 10 && j >= 15) || m === 11 || (m === 0 && j <= 10) };
// Titre en cours (quand la radio le publie) : best effort, silencieux en cas d'échec
export async function nowPlaying(np) {
  if (!np) return null;
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 6000);
  try {
    if (np === "rp") { const j = await (await fetch("https://api.radioparadise.com/api/now_playing?chan=0", { signal: ctl.signal })).json(); return j && j.title ? { t: j.title, a: j.artist || "", art: j.cover || "" } : null }
    if (np.startsWith("soma:")) { const j = await (await fetch(`https://somafm.com/songs/${np.slice(5)}.json`, { signal: ctl.signal })).json(); const s = j && j.songs && j.songs[0]; return s && s.title ? { t: s.title, a: s.artist || "", art: s.albumart || "" } : null }
  } catch (e) { } finally { clearTimeout(tm) }
  return null;
}

async function get(path) {
  let err;
  for (let k = 0; k < HOSTS.length; k++) {
    const h = (host + k) % HOSTS.length, ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 9000);
    try {
      const r = await fetch(HOSTS[h] + path + (path.includes("?") ? "&" : "?") + "app_name=" + APP, { signal: ctl.signal });
      clearTimeout(tm);
      if (!r.ok) throw new Error("HTTP " + r.status);
      host = h; const j = await r.json(); return Array.isArray(j.data) ? j.data : [];
    } catch (e) { clearTimeout(tm); err = e }
  }
  throw err || new Error("réseau");
}
const ok = t => t && t.id && t.title && t.is_streamable !== false && !(t.access && t.access.stream === false) && !t.stream_conditions && (t.duration || 0) >= 75 && (t.duration || 0) <= 480;
export const toItem = t => ({ k: "au", v: String(t.id), t: String(t.title).slice(0, 120), a: String((t.user && t.user.name) || "").slice(0, 80), art: (t.artwork && (t.artwork["480x480"] || t.artwork["150x150"])) || "", dur: t.duration || 0 });
const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a };
const one = (s, page) => s.g ? get(`/tracks/trending?genre=${encodeURIComponent(s.g)}&time=${page % 2 ? "month" : "week"}&limit=40&offset=${Math.floor(page / 2) * 40}`) : get(`/tracks/search?query=${encodeURIComponent(s.q)}&sort_method=popular&limit=30&offset=${page * 30}`);

// Une "page" de radio : mélange de toutes ses sources, sans doublons.
export async function stationBatch(id, page = 0) {
  const st = STATIONS.find(s => s.id === id) || STATIONS[0];
  const res = await Promise.allSettled(st.src.map(s => one(s, page)));
  const lists = res.filter(r => r.status === "fulfilled").map(r => shuf(r.value.filter(ok).map(toItem)));
  if (!lists.length && res.length) throw res[0].reason;
  const out = [], seen = new Set(); let i = 0;
  while (lists.some(l => i < l.length)) { for (const l of lists) { const x = l[i]; if (x && !seen.has(x.v)) { seen.add(x.v); out.push(x) } } i++ }
  return out;
}
export async function search(q, page = 0) { q = String(q || "").trim(); if (!q) return []; return (await get(`/tracks/search?query=${encodeURIComponent(q)}&limit=30&offset=${page * 30}`)).filter(ok).map(toItem) }
export const streamUrl = (id, h = host) => `${HOSTS[h % HOSTS.length]}/tracks/${encodeURIComponent(id)}/stream?app_name=${APP}`;
export const hostCount = HOSTS.length;
