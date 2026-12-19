let ctx: AudioContext | null = null;

/**
 * Halki si coin "tan" — sirf user tap par bajti hai (browser bina gesture
 * ke audio rokta hai, aur hum khud bhi bina puche awaaz nahi karte).
 * Mute: localStorage 'taxync_muted' === 'true' ho to kuch nahi bajega.
 */
export function playCoinTan() {
  try {
    if (localStorage.getItem('taxync_muted') === 'true') return;
    const AC = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = ctx || new AC();
    if (ctx.state === 'suspended') void ctx.resume();
    const t = ctx.currentTime;
    // Do chhoti high sine partials = sikke ki khanak
    [2093, 2637].forEach((freq, i) => {
      const osc = ctx!.createOscillator();
      const gain = ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t + i * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.06, t + i * 0.045 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.045 + 0.28);
      osc.connect(gain).connect(ctx!.destination);
      osc.start(t + i * 0.045);
      osc.stop(t + i * 0.045 + 0.3);
    });
  } catch {
    /* audio na chale to chup-chaap aage badho */
  }
}
