let ctx: AudioContext | null = null;

/**
 * Chhoti synthesized awaazein — koi audio file nahi, sab WebAudio se.
 * Sirf user tap par bajti hain (browser bina gesture ke audio rokta hai,
 * aur hum khud bhi bina puche awaaz nahi karte).
 * Mute: localStorage 'taxync_muted' === 'true' ho to kuch nahi bajega.
 */
function audio(): AudioContext | null {
  try {
    if (localStorage.getItem('taxync_muted') === 'true') return null;
    const AC = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = ctx || new AC();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function coinPartials(ac: AudioContext, startAt: number, volume = 0.06) {
  // Do chhoti high sine partials = sikke ki khanak
  [2093, 2637].forEach((freq, i) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const t = startAt + i * 0.045;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.3);
  });
}

export function playCoinTan() {
  const ac = audio();
  if (ac) coinPartials(ac, ac.currentTime);
}

/**
 * ATM / cash-counting machine jaisi awaaz — Calculate dabate hi:
 * note ginne ki tez flutter (chhote filtered noise bursts), phir
 * aakhir mein sikke ki khanak. Kul ~0.6s, halki volume.
 */
export function playMoneySound() {
  const ac = audio();
  if (!ac) return;
  try {
    const t = ac.currentTime;
    const notes = 9;
    const gap = 0.05;
    // Ek hi chhota noise buffer, har note par dobara bajao
    const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.04), ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    for (let i = 0; i < notes; i++) {
      const src = ac.createBufferSource();
      src.buffer = buffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1600 + i * 90; // gintee ke saath halki si pitch badhti hai
      filter.Q.value = 1.1;
      const gain = ac.createGain();
      const at = t + i * gap;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.11, at + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.042);
      src.connect(filter).connect(gain).connect(ac.destination);
      src.start(at);
    }
    // Gintee khatam — sikka gira
    coinPartials(ac, t + notes * gap + 0.03, 0.05);
  } catch {
    /* audio na chale to chup-chaap aage badho */
  }
}

export function isMuted(): boolean {
  try {
    return localStorage.getItem('taxync_muted') === 'true';
  } catch {
    return false;
  }
}

export function setMuted(muted: boolean) {
  try {
    localStorage.setItem('taxync_muted', muted ? 'true' : 'false');
  } catch { /* ignore */ }
}
