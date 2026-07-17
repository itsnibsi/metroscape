// Tiny SFX manager — loads mp3s from /sfx, throttles repeats, fails silently.
const cache: Record<string, HTMLAudioElement> = {};
const lastPlayed: Record<string, number> = {};

const MIN_INTERVAL: Record<string, number> = {
  hit: 300,
  complete: 400,
  coin: 350,
  levelup: 500,
  death: 1000,
};

let muted = false;
let volume = 0.7;
export function setSfxMuted(m: boolean) {
  muted = m;
}
export function setSfxVolume(v: number) {
  volume = v;
  for (const a of Object.values(cache)) a.volume = a.dataset?.base ? Number(a.dataset.base) * volume : volume;
}

export function playSound(name: string): void {
  if (muted) return;
  if (volume <= 0) return;
  const now = performance.now();
  if (now - (lastPlayed[name] ?? 0) < (MIN_INTERVAL[name] ?? 300)) return;
  lastPlayed[name] = now;
  try {
    let audio = cache[name];
    if (!audio) {
      audio = new Audio(`/sfx/${name}.mp3`);
      const base = name === "hit" ? 0.25 : 0.45;
      audio.dataset.base = String(base);
      audio.volume = base * volume;
      cache[name] = audio;
    }
    audio.currentTime = 0;
    void audio.play().catch(() => undefined);
  } catch {
    /* no audio */
  }
}
