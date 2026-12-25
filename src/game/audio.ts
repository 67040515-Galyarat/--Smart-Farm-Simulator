let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.08, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSound(kind: 'click' | 'plant' | 'water' | 'fertilize' | 'coin' | 'harvest' | 'warning' | 'next' | 'victory' | 'lose', muted: boolean) {
  if (muted) return;
  try {
    switch (kind) {
      case 'click':
        playTone(520, 0.06, 'triangle', 0.05);
        break;
      case 'plant':
        playTone(280, 0.09, 'sine', 0.07);
        playTone(420, 0.12, 'triangle', 0.06, 0.05);
        break;
      case 'water':
        playTone(480, 0.09, 'sine', 0.06);
        playTone(680, 0.12, 'sine', 0.05, 0.05);
        break;
      case 'fertilize':
        playTone(360, 0.08, 'triangle', 0.06);
        playTone(540, 0.12, 'triangle', 0.06, 0.06);
        break;
      case 'coin':
        playTone(880, 0.08, 'sine', 0.07);
        playTone(1174, 0.16, 'sine', 0.07, 0.06);
        break;
      case 'harvest':
        playTone(523, 0.1, 'triangle', 0.07);
        playTone(659, 0.1, 'triangle', 0.07, 0.06);
        playTone(784, 0.18, 'sine', 0.08, 0.12);
        break;
      case 'warning':
        playTone(240, 0.16, 'sawtooth', 0.045);
        playTone(190, 0.22, 'sawtooth', 0.045, 0.12);
        break;
      case 'next':
        playTone(440, 0.09, 'triangle', 0.06);
        playTone(587, 0.14, 'triangle', 0.06, 0.07);
        break;
      case 'victory':
        playTone(523, 0.14, 'triangle', 0.07, 0);
        playTone(659, 0.14, 'triangle', 0.07, 0.1);
        playTone(784, 0.14, 'triangle', 0.07, 0.2);
        playTone(1046, 0.34, 'sine', 0.09, 0.32);
        break;
      case 'lose':
        playTone(330, 0.2, 'triangle', 0.06, 0);
        playTone(277, 0.2, 'triangle', 0.06, 0.15);
        playTone(220, 0.36, 'sine', 0.07, 0.3);
        break;
    }
  } catch {
    // Ignore audio errors on restricted devices
  }
}
