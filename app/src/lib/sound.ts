let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Plays a subtle, high-tech slide blip sound for hover interactions.
 */
export function playHoverSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const time = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, time);
    osc.frequency.exponentialRampToValueAtTime(1320, time + 0.04);

    // Keep it extremely quiet to be polite (gain = 0.015)
    gain.gain.setValueAtTime(0.015, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(time);
    osc.stop(time + 0.05);
  } catch (err) {
    console.debug('Failed to play tech hover sound:', err);
  }
}

/**
 * Plays a high-tech double-tone confirm sound for click actions.
 */
export function playClickSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const time = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(600, time);
    osc.frequency.setValueAtTime(900, time + 0.035);

    // Slightly louder than hover but still very clean (gain = 0.035)
    gain.gain.setValueAtTime(0.035, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(time);
    osc.stop(time + 0.12);
  } catch (err) {
    console.debug('Failed to play tech click sound:', err);
  }
}

/**
 * Plays a synthesized digital alarm clock ring mimicking the default iPhone "Radar" alarm tone.
 * Consists of 3 rings, where each ring is an arpeggio sequence of 4 staccato triangle-wave notes.
 */
export function playDreamAlarmSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const baseTime = ctx.currentTime;
    // C5, E5, G5, C6 arpeggio notes for the iconic rising Radar pattern
    const notes = [523.25, 659.25, 783.99, 1046.50];
    
    // 3 rings, spaced 1.5s apart
    for (let r = 0; r < 3; r++) {
      const ringOffset = r * 1.5;
      
      // Each ring is a rapid sequence of 4 notes (spaced 0.11s apart)
      for (let n = 0; n < 4; n++) {
        const noteTime = baseTime + ringOffset + n * 0.11;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        // Triangle wave gives it that organic, staccato marimba/bell tone of Radar
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(notes[n], noteTime);

        gain.gain.setValueAtTime(0.06, noteTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteTime + 0.18); // quick staccato decay

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(noteTime);
        osc.stop(noteTime + 0.18);
      }
    }
  } catch (err) {
    console.debug('Failed to play alarm sound:', err);
  }
}
