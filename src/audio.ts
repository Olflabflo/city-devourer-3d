export function read(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}
export function save(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* Storage can be unavailable in private embeds. */ }
}

export class Audio {
  enabled = read('devourer.sound') !== 'off';
  private context?: AudioContext;
  private nextPickup = 0;

  unlock() {
    if (!this.enabled) return;
    try {
      this.context ??= new AudioContext();
      void this.context.resume().catch(() => {});
    } catch { /* Audio is optional. */ }
  }

  play(points: number, levelUp: boolean, recentPoints: number) {
    const ctx = this.context;
    if (!this.enabled || ctx?.state !== 'running') return;
    if (!levelUp && ctx.currentTime < this.nextPickup) return;
    this.nextPickup = ctx.currentTime + (levelUp ? .22 : .055);
    const big = points >= 35;
    const pitch = big ? 138 : 285 + Math.min(120, recentPoints * 2);
    const notes = levelUp ? [440, 587, 740, 880] : big ? [pitch, pitch * 2.1] : [pitch];
    notes.forEach((frequency, i) => {
      const start = ctx.currentTime + i * (levelUp ? .06 : .025);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = levelUp || big ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(frequency, start);
      osc.frequency.exponentialRampToValueAtTime(levelUp ? frequency * 1.07 : frequency * .54, start + .105);
      gain.gain.setValueAtTime(.001, start);
      gain.gain.exponentialRampToValueAtTime(.085, start + .009);
      gain.gain.exponentialRampToValueAtTime(.001, start + .13);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + .14);
    });
  }
}
