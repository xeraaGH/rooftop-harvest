// Rooftop Harvest: sound. One job: tiny synthesized blips from the Web
// Audio API — no audio files, nothing fetched. Silent until the first
// click unlocks the audio context, as browsers require.

export function createSfx() {
  let ctx = null;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function blip(freq, dur, type, vol, slideTo) {
    const ac = ensure();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, ac.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
      gain.gain.setValueAtTime(vol || 0.08, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + dur);
    } catch {
      // Sound is garnish; a failure here must never break the game.
    }
  }

  return {
    unlock() { ensure(); },
    click() { blip(660, 0.06, 'triangle', 0.05); },
    plant() { blip(420, 0.12, 'sine', 0.08, 240); },
    water() { blip(900, 0.25, 'sine', 0.05, 300); },
    harvest() { blip(523, 0.1, 'triangle', 0.08); setTimeout(() => blip(784, 0.14, 'triangle', 0.08), 90); },
    coin() { blip(988, 0.1, 'square', 0.04); setTimeout(() => blip(1319, 0.16, 'square', 0.04), 80); },
    day() { blip(392, 0.15, 'sine', 0.07, 523); },
  };
}
