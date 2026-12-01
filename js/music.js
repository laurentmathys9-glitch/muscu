// Musique : l'appli ne diffuse pas de musique elle-même. Elle ouvre tes sons dans l'appli de ton choix
// (Brave pour YouTube sans pub, Spotify, Apple Music, Deezer…) et ses propres petits sons se mélangent par-dessus.
export const APPS = {
  brave: { n: "Brave", d: "YouTube sans pub", tip: "Les sons s’ouvrent sur YouTube dans Brave : pas de pub, et la musique continue quand tu reviens sur TRACÉ. Dans Brave, active Réglages → Média → Lecture en arrière-plan." },
  youtube: { n: "YouTube", d: "appli ou Safari", tip: "Avec YouTube gratuit, il y a des pubs et la musique s’arrête en arrière-plan. Brave ou un abonnement règle ça." },
  spotify: { n: "Spotify", d: "appli Spotify", tip: "Les sons s’ouvrent dans l’appli Spotify. En gratuit, il y a quelques pubs." },
  apple: { n: "Apple Music", d: "appli Musique", tip: "Les sons s’ouvrent dans Apple Music (abonnement nécessaire)." },
  deezer: { n: "Deezer", d: "appli Deezer", tip: "Les sons s’ouvrent dans Deezer. En gratuit, il y a quelques pubs." }
};
const q = s => encodeURIComponent(s);
const yt = (s, pl) => `https://m.youtube.com/results?search_query=${q(s)}${pl ? "&sp=EgIQAw%253D%253D" : ""}`;
const viaBrave = u => `brave://open-url?url=${encodeURIComponent(u)}`;
export function trackUrl(app, s) {
  if (app === "brave") return viaBrave(yt(s));
  if (app === "spotify") return `https://open.spotify.com/search/${q(s)}`;
  if (app === "apple") return `https://music.apple.com/fr/search?term=${q(s)}`;
  if (app === "deezer") return `https://www.deezer.com/search/${q(s)}`;
  return yt(s);
}
export function listUrl(app, s) {
  if (app === "brave") return viaBrave(yt(s, 1));
  if (app === "spotify") return `https://open.spotify.com/search/${q(s)}/playlists`;
  if (app === "apple") return `https://music.apple.com/fr/search?term=${q(s)}`;
  if (app === "deezer") return `https://www.deezer.com/search/${q(s)}/playlist`;
  return yt(s, 1);
}
export function openLink(app, u) { return app === "brave" && /^https:\/\/(www\.|m\.|music\.)?youtu(be\.com|\.be)\//.test(u) ? viaBrave(u) : u }

export const MOODS = [
  { id: "muscu", n: "Muscu à fond", c: "#ff4a24", d: "rap lourd, drill, phonk", q: "playlist muscu rap fr hardcore",
    long: "Pour les grosses séries : rap français lourd, drill, rap US et phonk. Gros BPM, grosses basses.",
    tracks: [["Ninho", "Jefe"], ["Gazo", "DIE"], ["Kaaris", "Zoo"], ["Booba", "DKR"], ["Freeze Corleone", "Freeze Raël"], ["SCH", "Otto"], ["Niska", "Réseaux"], ["Travis Scott", "FE!N"], ["Travis Scott", "SICKO MODE"], ["Kanye West", "POWER"], ["Eminem", "Till I Collapse"], ["Future", "Mask Off"], ["Kordhell", "Murder In My Mind"], ["INTERWORLD", "METAMORPHOSIS"], ["DVRST", "Close Eyes"]] },
  { id: "vibes", n: "Good vibes", c: "#ffbf1a", d: "afro, pop urbaine, soleil", q: "playlist good vibes afro rap fr",
    long: "Pour la bonne humeur : afro, pop urbaine et rap ensoleillé. Parfait pour les séances où tu veux kiffer.",
    tracks: [["Tiakola", "Meuda"], ["Aya Nakamura", "Djadja"], ["GIMS", "Ciel"], ["Rema & Selena Gomez", "Calm Down"], ["Burna Boy", "Last Last"], ["Tayc", "N'y pense plus"], ["Dadju", "Reine"], ["Jul", "Tchikita"], ["SDM", "Bolide allemand"], ["Naps", "La kiffance"], ["Drake", "One Dance"], ["Bad Bunny", "Tití Me Preguntó"]] },
  { id: "bulle", n: "Dans ma bulle", c: "#8b5cf6", d: "rap mélancolique, R&B, chill", q: "playlist rap fr melancolique chill",
    long: "Pour les séances concentrées, casque sur les oreilles : rap mélancolique, R&B et ambiance plus perso.",
    tracks: [["PNL", "Au DD"], ["PNL", "Onizuka"], ["Nekfeu", "On verra"], ["Orelsan", "La quête"], ["Damso", "Θ. Macarena"], ["Laylow", "Spécial"], ["Frank Ocean", "Pink + White"], ["The Weeknd", "Call Out My Name"], ["Kendrick Lamar", "LOVE."], ["SZA", "Kill Bill"], ["Travis Scott", "goosebumps"]] },
  { id: "cardio", n: "Marche inclinée", c: "#2f80ff", d: "rythme régulier pour la marche", q: "playlist cardio running house 125 bpm",
    long: "Pour la marche inclinée : un rythme régulier qui te fait tenir le pas pendant 30 minutes sans regarder le chrono.",
    tracks: [["David Guetta & Bebe Rexha", "I'm Good (Blue)"], ["Calvin Harris", "Summer"], ["Avicii", "The Nights"], ["Kungs vs Cookin' on 3 Burners", "This Girl"], ["Fred again..", "Delilah (pull me out of this)"], ["Dua Lipa", "Levitating"], ["The Weeknd", "Blinding Lights"], ["Martin Garrix", "Animals"], ["Major Lazer & DJ Snake", "Lean On"], ["Bob Sinclar", "World, Hold On"]] }
];

// Sons de départ vérifiés : chaque radio part d'un de ces sons (ou de tes sons enregistrés) et YouTube enchaîne des sons du même style, sans fin.
export const SEEDS = { muscu: ["L53gjP-TtGE", "ytQ5CYE1VZw"], vibes: ["Qq7Q6CLCfvs"], bulle: ["Dst9gZkq1a8"], cardio: ["UtF6Jej8yb4", "cHHLHGNpCSA"] };
export const mixUrl = id => `brave://open-url?url=${encodeURIComponent(`https://m.youtube.com/watch?v=${id}&list=RD${id}`)}`;
