// Lecteur intégré : YouTube (lecteur officiel intégré, visible) + fichiers audio importés.
const $ = q => document.querySelector(q);
let ytApi = null, yt = null, ytReady = false, pendingYT = null;
let queue = [], idx = -1, playing = false, cur = null, shuffle = false, onChange = () => { }, getFile = async () => null, onTitle = () => { };
let fileUrl = null;
const aud = () => $("#aud");

export function parseYT(u) {
  u = String(u || "").trim(); if (!u) return null;
  if (/^[\w-]{11}$/.test(u)) return { k: "yt", v: u };
  let m = u.match(/[?&]list=([\w-]{10,})/); const v = u.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/);
  if (v) return { k: "yt", v: v[1], list: m ? m[1] : null };
  if (m) return { k: "list", v: m[1] };
  return null;
}
export const thumb = it => it.k === "yt" ? `https://i.ytimg.com/vi/${it.v}/mqdefault.jpg` : null;

function loadApi() {
  if (ytApi) return ytApi;
  ytApi = new Promise(res => {
    window.onYouTubeIframeAPIReady = () => res(window.YT);
    const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.onerror = () => res(null); document.head.appendChild(s);
  });
  return ytApi;
}
async function ensureYT() {
  if (yt) return yt; const Y = await loadApi(); if (!Y) return null;
  return new Promise(res => {
    yt = new Y.Player("ytp", {
      width: 200, height: 200, playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
      events: {
        onReady: () => { ytReady = true; res(yt) },
        onStateChange: e => {
          if (e.data === 1) { playing = true; const d = yt.getVideoData && yt.getVideoData(); if (d && d.title && cur) onTitle(cur, d.title); }
          if (e.data === 2) playing = false;
          if (e.data === 0) { playing = false; if (cur && cur.k === "list") { return } next() }
          onChange();
        },
        onError: () => { setTimeout(next, 800) }
      }
    });
  });
}
function show(kind) { const p = $("#player"); p.hidden = false; p.dataset.kind = kind; }
async function playItem(it) {
  cur = it; onChange();
  if (it.k === "file") {
    try { if (yt && ytReady) yt.pauseVideo() } catch (e) { }
    const blob = await getFile(it.v); if (!blob) { next(); return }
    if (fileUrl) URL.revokeObjectURL(fileUrl); fileUrl = URL.createObjectURL(blob);
    const a = aud(); a.src = fileUrl; show("file"); try { await a.play(); playing = true } catch (e) { playing = false }
    meta(it); onChange(); return;
  }
  aud().pause(); show("yt");
  const p = await ensureYT(); if (!p) { playing = false; onChange(); return }
  if (it.k === "yt") p.loadVideoById(it.v); else p.loadPlaylist({ list: it.v, listType: "playlist", index: 0 });
  meta(it); onChange();
}
function meta(it) { try { if ("mediaSession" in navigator) { navigator.mediaSession.metadata = new MediaMetadata({ title: it.t || "TRACÉ", artist: it.a || "Ta musique", artwork: [{ src: "icon-512.png", sizes: "512x512", type: "image/png" }] }); navigator.mediaSession.setActionHandler("nexttrack", () => next()); navigator.mediaSession.setActionHandler("previoustrack", () => prev()); navigator.mediaSession.setActionHandler("play", () => toggle()); navigator.mediaSession.setActionHandler("pause", () => toggle()) } } catch (e) { } }

export function init(o) {
  onChange = o.onChange || onChange; getFile = o.getFile || getFile; onTitle = o.onTitle || onTitle;
  const a = aud(); a.addEventListener("ended", () => next()); a.addEventListener("play", () => { playing = true; onChange() }); a.addEventListener("pause", () => { playing = false; onChange() });
  // déplacement du lecteur flottant
  const p = $("#player"), h = $("#pgrip"); let sx, sy, ox, oy, drag = false;
  const pos = JSON.parse(localStorage.getItem("trace-ppos") || "null"); if (pos) { p.style.left = pos.x + "px"; p.style.top = pos.y + "px"; p.style.right = "auto"; p.style.bottom = "auto" }
  h.addEventListener("pointerdown", e => { drag = true; const r = p.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top; h.setPointerCapture(e.pointerId) });
  h.addEventListener("pointermove", e => { if (!drag) return; const x = Math.max(4, Math.min(innerWidth - p.offsetWidth - 4, ox + e.clientX - sx)), y = Math.max(4, Math.min(innerHeight - p.offsetHeight - 4, oy + e.clientY - sy)); p.style.left = x + "px"; p.style.top = y + "px"; p.style.right = "auto"; p.style.bottom = "auto" });
  h.addEventListener("pointerup", () => { if (!drag) return; drag = false; const r = p.getBoundingClientRect(); try { localStorage.setItem("trace-ppos", JSON.stringify({ x: r.left, y: r.top })) } catch (e) { } });
}
export function playQueue(items, start = 0, shuf = false) {
  if (!items.length) return; shuffle = shuf; queue = items.slice();
  if (shuffle) { const first = queue.splice(start, 1)[0]; for (let i = queue.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[queue[i], queue[j]] = [queue[j], queue[i]] } queue.unshift(first); start = 0 }
  idx = start; playItem(queue[idx]);
}
export function next() { if (cur && cur.k === "list" && yt && ytReady) { const pl = yt.getPlaylist && yt.getPlaylist(), pi = yt.getPlaylistIndex && yt.getPlaylistIndex(); if (pl && pi < pl.length - 1) { yt.nextVideo(); return } } if (!queue.length) return; idx = (idx + 1) % queue.length; playItem(queue[idx]) }
export function prev() { if (cur && cur.k === "list" && yt && ytReady && yt.getPlaylistIndex && yt.getPlaylistIndex() > 0) { yt.previousVideo(); return } if (!queue.length) return; idx = (idx - 1 + queue.length) % queue.length; playItem(queue[idx]) }
export function toggle() {
  if (!cur) return;
  if (cur.k === "file") { const a = aud(); if (a.paused) a.play().catch(() => { }); else a.pause(); return }
  if (yt && ytReady) { if (playing) yt.pauseVideo(); else yt.playVideo() }
}
export function stop() { try { if (yt && ytReady) yt.stopVideo() } catch (e) { } aud().pause(); playing = false; cur = null; queue = []; idx = -1; $("#player").hidden = true; onChange() }
export function duck(ms = 900) { try { if (yt && ytReady && playing && cur && cur.k !== "file") { const v = yt.getVolume(); yt.setVolume(Math.round(v * .35)); setTimeout(() => { try { yt.setVolume(v) } catch (e) { } }, ms) } } catch (e) { } }
export const state = () => ({ cur, playing, shuffle, left: queue.length - idx - 1 });
