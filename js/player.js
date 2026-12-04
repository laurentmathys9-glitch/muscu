// Lecteur audio de TRACÉ : sons Audius en streaming + fichiers importés. Aucune pub, aucune redirection.
import { streamUrl, hostCount } from "./music.js";
const $ = q => document.querySelector(q);
const aud = () => $("#aud");
const SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
let queue = [], idx = -1, cur = null, playing = false, loading = false, label = "", refill = null, refilling = false, page = 0, fails = 0, hostTry = 0, err = "";
let onChange = () => { }, getFile = async () => null, onTime = () => { }, fileUrl = null, unlocked = false;

function session(type) { try { if (navigator.audioSession && navigator.audioSession.type !== type) navigator.audioSession.type = type } catch (e) { } }
// À appeler pendant un appui : débloque la lecture audio sur iPhone.
export function unlock() { const a = aud(); if (unlocked || !a || cur) return; session("playback"); try { a.src = SILENT; const p = a.play(); if (p) p.then(() => { unlocked = true }).catch(() => { }) } catch (e) { } }

async function playItem(it) {
  cur = it; loading = true; err = ""; hostTry = 0; onChange();
  const a = aud(); session("playback");
  if (it.k === "file") { const blob = await getFile(it.v); if (!blob) { loading = false; skip(); return } if (fileUrl) URL.revokeObjectURL(fileUrl); fileUrl = URL.createObjectURL(blob); a.src = fileUrl }
  else a.src = streamUrl(it.v);
  meta(it);
  try { await a.play(); playing = true; fails = 0 } catch (e) { playing = false; if (e && e.name === "NotAllowedError") { loading = false; err = "Touche ▶ pour lancer la musique."; onChange(); return } }
  loading = false; onChange(); maybeRefill();
}
function skip() { fails++; if (fails >= 6) { playing = false; loading = false; err = "Pas de réseau pour la musique. Réessaie dans un instant."; onChange(); return } setTimeout(next, 500) }
function meta(it) {
  try {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: it.t || "TRACÉ", artist: it.a || "TRACÉ", album: label || "TRACÉ", artwork: it.art ? [{ src: it.art, sizes: "480x480", type: "image/jpeg" }] : [{ src: "icon-512.png", sizes: "512x512", type: "image/png" }] });
    navigator.mediaSession.setActionHandler("nexttrack", () => next()); navigator.mediaSession.setActionHandler("previoustrack", () => prev());
    navigator.mediaSession.setActionHandler("play", () => toggle()); navigator.mediaSession.setActionHandler("pause", () => toggle());
  } catch (e) { }
}
async function maybeRefill() {
  if (!refill || refilling || queue.length - idx > 4) return; refilling = true;
  try { page++; const more = await refill(page); const seen = new Set(queue.map(x => x.k + x.v)); queue.push(...more.filter(x => !seen.has(x.k + x.v))); if (queue.length > 400) { const cut = Math.min(idx - 5, queue.length - 400); if (cut > 0) { queue.splice(0, cut); idx -= cut } } } catch (e) { }
  refilling = false; onChange();
}

export function init(o) {
  onChange = o.onChange || onChange; getFile = o.getFile || getFile; onTime = o.onTime || onTime;
  const a = aud();
  a.addEventListener("ended", () => { if (cur) next() });
  a.addEventListener("play", () => { if (!cur) return; playing = true; onChange() });
  a.addEventListener("pause", () => { if (!cur) return; playing = false; onChange() });
  a.addEventListener("timeupdate", () => { if (cur) onTime(a.currentTime, a.duration || (cur && cur.dur) || 0) });
  a.addEventListener("error", () => { if (!cur || a.src === SILENT) return; if (cur.k === "au" && hostTry < hostCount - 1) { hostTry++; a.src = streamUrl(cur.v, hostTry); a.play().catch(() => { }); return } skip() });
}
// items : liste de sons ; opts.refill(page) : renvoie d'autres sons quand la file se vide (radio sans fin).
export function playQueue(items, start = 0, opts = {}) {
  if (!items.length) return; queue = items.slice(); label = opts.label || ""; refill = opts.refill || null; page = opts.page || 0; fails = 0;
  if (opts.shuffle) { const first = queue.splice(start, 1)[0]; for (let i = queue.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[queue[i], queue[j]] = [queue[j], queue[i]] } queue.unshift(first); start = 0 }
  idx = start; playItem(queue[idx]);
}
export function setLoading(l, lab) { loading = l; if (lab != null) label = lab; err = ""; onChange() }
export function setError(m) { loading = false; err = m; onChange() }
export function next() { if (!queue.length) return; if (idx + 1 >= queue.length) { if (refill) { maybeRefill().then(() => { if (idx + 1 < queue.length) { idx++; playItem(queue[idx]) } }); return } idx = -1 } idx++; playItem(queue[idx]) }
export function prev() { const a = aud(); if (a.currentTime > 4) { a.currentTime = 0; return } if (!queue.length) return; idx = Math.max(0, idx - 1); playItem(queue[idx]) }
export function toggle() { const a = aud(); if (!cur) return; session("playback"); if (a.paused) { a.play().then(() => { err = ""; onChange() }).catch(() => { }) } else a.pause() }
export function seek(f) { const a = aud(); if (a.duration) a.currentTime = Math.max(0, Math.min(.999, f)) * a.duration }
export function stop() { const a = aud(); a.pause(); a.removeAttribute("src"); try { a.load() } catch (e) { } playing = false; cur = null; queue = []; idx = -1; refill = null; label = ""; err = ""; loading = false; session("ambient"); onChange() }
export function duck(ms = 900) { const a = aud(); if (!cur || a.paused) return; const v = a.volume; try { a.volume = Math.max(.25, v * .4); setTimeout(() => { a.volume = v }, ms) } catch (e) { } }
export const state = () => ({ cur, playing, loading, label, err, up: queue.slice(idx + 1, idx + 4) });
