// TRACÉ — catalogue musique : sons connus, lus sur YouTube dans Brave (sans pub, écran verrouillé).
// v = identifiant de la vidéo YouTube (vérifié), d = durée approximative en secondes.
export const STY = {
  good: { n: "Good vibes", c: "#ffb21f", c2: "#ff5a1f", t: "#111", d: "Funk, pop, soleil" },
  rapus: { n: "Rap US", c: "#2f7bff", c2: "#0b2a6b", t: "#fff", d: "Eminem, Kanye, Kendrick…" },
  rapfr: { n: "Rap FR", c: "#ff3b4a", c2: "#5a0b1c", t: "#fff", d: "PNL, Ninho, Booba…" },
  power: { n: "Énergie", c: "#ff6a1a", c2: "#3a1200", t: "#fff", d: "Rock et sons épiques" },
  jazz: { n: "Jazz", c: "#d9a85c", c2: "#3b2508", t: "#111", d: "Swing, cool, soul" },
  piano: { n: "Piano & ciné", c: "#6fd3ff", c2: "#0b2c3b", t: "#111", d: "Einaudi, Zimmer, Tiersen" },
  goggins: { n: "Goggins", c: "#e8e8e8", c2: "#1a1a1a", t: "#111", d: "Discours de motivation" },
};
const T = (s, v, t, a, d) => ({ s, v, t, a, d });
export const CAT = [
  // Good vibes
  T("good", "ZbZSe6N_BXs", "Happy", "Pharrell Williams", 233), T("good", "5NV6Rdv1a3I", "Get Lucky", "Daft Punk ft. Pharrell", 369),
  T("good", "OPf0YbXqDm0", "Uptown Funk", "Mark Ronson ft. Bruno Mars", 271), T("good", "ru0K8uYEZWw", "Can't Stop the Feeling!", "Justin Timberlake", 285),
  T("good", "UqyT8IEBkvY", "24K Magic", "Bruno Mars", 227), T("good", "4NRXx6U8ABQ", "Blinding Lights", "The Weeknd", 263),
  T("good", "TUVcZfQe-Kw", "Levitating", "Dua Lipa ft. DaBaby", 230), T("good", "Gs069dndIYk", "September", "Earth, Wind & Fire", 215),
  T("good", "HgzGwKwLmgM", "Don't Stop Me Now", "Queen", 210), T("good", "bEeaS6fuUoA", "Lovely Day", "Bill Withers", 255),
  T("good", "IcrbM1l_BoI", "Wake Me Up", "Avicii", 272), T("good", "UtF6Jej8yb4", "The Nights", "Avicii", 190),
  T("good", "yURRmWtbTbo", "Don't Stop 'Til You Get Enough", "Michael Jackson", 365), T("good", "Zi_XLOBDo_Y", "Billie Jean", "Michael Jackson", 294),
  T("good", "H5v3kku4y6Q", "As It Was", "Harry Styles", 167), T("good", "PWgvGjAhvIw", "Hey Ya!", "Outkast", 235),
  T("good", "ebXbLfLACGM", "Summer", "Calvin Harris", 224), T("good", "oiKj0Z_Xnjc", "Papaoutai", "Stromae", 232), T("good", "_ovdm2yX4MA", "Levels", "Avicii", 200),
  // Rap US
  T("rapus", "_Yhyp-_hX2s", "Lose Yourself", "Eminem", 326), T("rapus", "Obim8BYGnOE", "Till I Collapse", "Eminem ft. Nate Dogg", 298),
  T("rapus", "YVkUvmDQ3HY", "Without Me", "Eminem", 298), T("rapus", "j5-yKhDd64s", "Not Afraid", "Eminem", 259),
  T("rapus", "PsO6ZnUZI0g", "Stronger", "Kanye West", 312), T("rapus", "L53gjP-TtGE", "POWER", "Kanye West", 292),
  T("rapus", "tvTRZJ-4EyI", "HUMBLE.", "Kendrick Lamar", 177), T("rapus", "NLZRYQMLDW4", "DNA.", "Kendrick Lamar", 282),
  T("rapus", "xpVfcZ0ZcFM", "God's Plan", "Drake", 359), T("rapus", "RubBzkZzpUA", "Started From the Bottom", "Drake", 233),
  T("rapus", "6ONRf7h3Mdk", "SICKO MODE", "Travis Scott", 325), T("rapus", "Dst9gZkq1a8", "goosebumps", "Travis Scott", 244),
  T("rapus", "5qm8PH4xAss", "In Da Club", "50 Cent", 247), T("rapus", "_CL6n0FJZpk", "Still D.R.E.", "Dr. Dre ft. Snoop Dogg", 291),
  T("rapus", "fPO76Jlnz6c", "Gangsta's Paradise", "Coolio", 243), T("rapus", "2zNSgSzhBfM", "Can't Hold Us", "Macklemore & Ryan Lewis", 418),
  T("rapus", "MNx5VyB87g8", "X Gon' Give It To Ya", "DMX", 219), T("rapus", "_JZom_gVfuw", "Juicy", "The Notorious B.I.G.", 305),
  // Rap FR
  T("rapfr", "BtyHYIpykN0", "Au DD", "PNL", 247), T("rapfr", "pxjsZK_fkO4", "Jefe", "Ninho", 190), T("rapfr", "2bjk26RwjyU", "Basique", "Orelsan", 163),
  T("rapfr", "GGhKPm18E48", "Macarena", "Damso", 216), T("rapfr", "Stet_4bnclk", "DKR", "Booba", 290), T("rapfr", "tul6zYBp9tA", "Réseaux", "Niska", 216),
  T("rapfr", "WcX37NouKxw", "Bolide allemand", "SDM", 200), T("rapfr", "AHAcwzQJS4M", "DIE", "Gazo", 180), T("rapfr", "YltjliK0ZeA", "On verra", "Nekfeu", 206),
  T("rapfr", "xX4Pxiwti4E", "Zoo", "Kaaris", 288), T("rapfr", "-CVn3-3g_BI", "Bande organisée", "13'Organisé", 300),
  // Énergie
  T("power", "btPJPFnesV4", "Eye of the Tiger", "Survivor", 245), T("power", "AxWejrVYcCg", "Gonna Fly Now (Rocky)", "Bill Conti", 170),
  T("power", "VDvr08sCPOc", "Remember the Name", "Fort Minor", 230), T("power", "v2AC41dglnM", "Thunderstruck", "AC/DC", 292),
  T("power", "pAgnJDJN4VA", "Back in Black", "AC/DC", 255), T("power", "-tJYN-eG1zk", "We Will Rock You", "Queen", 122),
  T("power", "9jK-NcRmVcw", "The Final Countdown", "Europe", 310), T("power", "7wtfhZwyrcc", "Believer", "Imagine Dragons", 217),
  T("power", "fKopy74weus", "Thunder", "Imagine Dragons", 204), T("power", "kXYiU_JCYtU", "Numb", "Linkin Park", 187), T("power", "eVTXPUF4Oz4", "In the End", "Linkin Park", 218),
  // Jazz
  T("jazz", "ryA6eHZNnXY", "Take Five", "Dave Brubeck Quartet", 324), T("jazz", "zqNTltOGh5c", "So What", "Miles Davis", 547),
  T("jazz", "JYuyWrkwpok", "Fly Me to the Moon", "Frank Sinatra", 150), T("jazz", "D5Y11hwjMNs", "Feeling Good", "Nina Simone", 175),
  T("jazz", "rBrd_3VMC3c", "What a Wonderful World", "Louis Armstrong", 139), T("jazz", "otFVFLtRF_s", "Cantaloupe Island", "Herbie Hancock", 330),
  T("jazz", "u_E0UVNtJ9Y", "Sing, Sing, Sing", "Benny Goodman", 520), T("jazz", "uSiHqxgE2d0", "Hit the Road Jack", "Ray Charles", 123),
  T("jazz", "XnFOucmKlXA", "Aruarian Dance", "Nujabes", 246),
  // Piano & ciné
  T("piano", "sR2W2scFS4Y", "Nuvole Bianche", "Ludovico Einaudi", 357), T("piano", "1e9B31FLT-s", "Experience", "Ludovico Einaudi", 315),
  T("piano", "znfYwABeSZ0", "Comptine d'un autre été", "Yann Tiersen", 140), T("piano", "fiBvOKmuWKg", "River Flows in You", "Yiruma", 190),
  T("piano", "-Bxpm0EmOMU", "Clair de lune", "Debussy", 300), T("piano", "7GlsxNI4LVI", "Cornfield Chase (Interstellar)", "Hans Zimmer", 127),
  T("piano", "c56t7upa8Bk", "Time (Inception)", "Hans Zimmer", 275),
  // Goggins
  T("goggins", "4QxiCvOi3UU", "Can't Hurt Me", "David Goggins", 600), T("goggins", "p8AnJnsEPfU", "Les 10 minutes les plus motivantes", "David Goggins", 600),
  T("goggins", "VcZwpUUKd_0", "Stay Hard", "David Goggins", 600), T("goggins", "uktXw6XsD1A", "Focus on You Every Day", "David Goggins", 540),
  T("goggins", "MjEMszlvvYU", "Become a Savage", "David Goggins", 480),
];
export const byV = v => CAT.find(x => x.v === v);
export const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a };
// Mélange plusieurs styles : chacun son tour, jamais deux fois le même artiste d'affilée,
// discours de Goggins au début puis toutes les ~30 min s'il est choisi avec de la musique.
export function mix(styles, minutes, bad = []) {
  const ok = x => !bad.includes(x.v), mus = styles.filter(s => s !== "goggins"), gg = styles.includes("goggins");
  const target = minutes * 60, out = []; let tot = 0;
  const speeches = shuf(CAT.filter(x => x.s === "goggins" && ok(x)));
  if (!mus.length) { for (const x of speeches) { if (tot >= target) break; out.push(x); tot += x.d } return out }
  const pools = mus.map(s => shuf(CAT.filter(x => x.s === s && ok(x)))), idx = pools.map(() => 0);
  if (gg && speeches.length) { out.push(speeches.shift()); tot += out[0].d }
  let sinceSpeech = 0, k = 0, guard = 0;
  while (tot < target && out.length < 50 && guard++ < 400) {
    if (gg && speeches.length && sinceSpeech >= 1800) { const sp = speeches.shift(); out.push(sp); tot += sp.d; sinceSpeech = 0; continue }
    const p = k % pools.length; k++;
    let pool = pools[p]; if (idx[p] >= pool.length) { if (pools.every((q, i) => idx[i] >= q.length)) break; continue }
    let x = pool[idx[p]]; const last = out[out.length - 1];
    if (last && last.a === x.a && idx[p] + 1 < pool.length) { [pool[idx[p]], pool[idx[p] + 1]] = [pool[idx[p] + 1], pool[idx[p]]]; x = pool[idx[p]] }
    idx[p]++; out.push(x); tot += x.d; sinceSpeech += x.d;
  }
  return out;
}
// Mixes prêts (comme « Made for you »)
export const MIXES = [
  { id: "muscu", n: "Mix muscu", d: "Rap, énergie et good vibes, un discours de Goggins pour lancer", st: ["rapus", "rapfr", "power", "good", "goggins"], min: 75 },
  { id: "good", n: "Good vibes", d: "Que des sons qui donnent le sourire", st: ["good"], min: 60 },
  { id: "rapus", n: "Rap US", d: "Les classiques pour pousser lourd", st: ["rapus"], min: 75 },
  { id: "rapfr", n: "Rap FR", d: "Les gros sons du rap français", st: ["rapfr"], min: 50 },
  { id: "power", n: "Énergie", d: "Rock et sons épiques, pour le dernier effort", st: ["power"], min: 45 },
  { id: "goggins", n: "Goggins", d: "Discours de motivation, Stay Hard", st: ["goggins"], min: 45 },
  { id: "jazz", n: "Jazz", d: "Swing et cool jazz, pour le tapis ou la route", st: ["jazz"], min: 45 },
  { id: "calme", n: "Retour au calme", d: "Piano et jazz doux pour les étirements", st: ["piano", "jazz"], min: 40 },
];
// Lien unique qui enchaîne tous les titres (playlist YouTube anonyme, 50 titres max)
export const ytList = ids => `https://www.youtube.com/watch_videos?video_ids=${ids.slice(0, 50).join(",")}`;
export const thumb = v => `https://i.ytimg.com/vi/${v}/mqdefault.jpg`;
export const ytId = u => { const m = String(u || "").match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})(?![\w-])/); return m ? m[1] : (/^[\w-]{11}$/.test(String(u || "").trim()) ? String(u).trim() : null) };
