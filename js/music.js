// Musique intégrée, sans pub : catalogue ouvert Audius (les artistes y publient eux-mêmes leurs sons).
// Lecture directe dans TRACÉ, sans compte, sans redirection.
const APP = "TRACE-muscu";
const HOSTS = ["https://api.audius.co/v1", "https://discoveryprovider.audius.co/v1"];
let host = 0;

export const STATIONS = [
  { id: "beast", n: "Muscu à fond", d: "Rap, trap, phonk : pour les grosses séries", c: "#ff4a24", src: [{ g: "Hip-Hop/Rap" }, { q: "phonk" }, { g: "Trap" }, { q: "workout" }] },
  { id: "rapfr", n: "Rap FR", d: "Rap et drill en français", c: "#2f80ff", src: [{ q: "rap fr" }, { q: "rap français" }, { q: "drill fr" }, { q: "rap francais" }] },
  { id: "cardio", n: "Marche & cardio", d: "Électro et house, rythme régulier", c: "#2ed47a", src: [{ g: "Electronic" }, { g: "House" }, { g: "Drum & Bass" }] },
  { id: "vibes", n: "Good vibes", d: "R&B, pop, afro : bonne humeur", c: "#ffbf1a", src: [{ g: "R&B/Soul" }, { g: "Pop" }, { q: "afro" }] },
  { id: "chill", n: "Récup chill", d: "Lo-fi pour les étirements", c: "#a05cff", src: [{ g: "Lo-Fi" }] }
];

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
