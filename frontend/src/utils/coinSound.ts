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
 * Cash-register "cha-ching" + sikkon ki baarish — Calculate dabate hi.
 * Pehle drawer ki ghanti (do tez ding), phir girte sikkon ki khanak
 * jo dheere-dheere thandi padti hai. Kul ~0.8s, halki volume.
 */
export function playMoneySound() {
  const ac = audio();
  if (!ac) return;
  try {
    const t = ac.currentTime;
    // Drawer ghanti: cha-ching
    [1568, 2093].forEach((freq, i) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const at = t + i * 0.09;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.09, at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.35);
      osc.connect(gain).connect(ac.destination);
      osc.start(at);
      osc.stop(at + 0.4);
    });
    // Girte sikke: random unchi khanak, har sikka pehle se halka
    const coins = 14;
    for (let i = 0; i < coins; i++) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.value = 2400 + Math.random() * 2200;
      const at = t + 0.12 + i * 0.045 + Math.random() * 0.02;
      const vol = 0.045 * (1 - i / (coins + 4));
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(vol, at + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);
      osc.connect(gain).connect(ac.destination);
      osc.start(at);
      osc.stop(at + 0.2);
    }
  } catch {
    /* audio na chale to chup-chaap aage badho */
  }
}

/**
 * Note ginne ki flutter — ATM drama ke ~2 sec. Gati dheere-dheere
 * tez hoti hai, jaise machine aakhri note par aati hai.
 */
export function playCountingSound(durationMs = 2000) {
  const ac = audio();
  if (!ac) return;
  try {
    const t = ac.currentTime;
    const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.04), ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    let at = 0.05;
    let i = 0;
    while (at < durationMs / 1000 - 0.1) {
      const src = ac.createBufferSource();
      src.buffer = buffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1500 + (i % 7) * 110;
      filter.Q.value = 1.1;
      const gain = ac.createGain();
      const when = t + at;
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime(0.09, when + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.042);
      src.connect(filter).connect(gain).connect(ac.destination);
      src.start(when);
      at += 0.085 - Math.min(0.035, at * 0.018); // gap chhota hota jata hai
      i++;
    }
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

// Deploy retrigger: production webhook missed the PR #3 merge.
