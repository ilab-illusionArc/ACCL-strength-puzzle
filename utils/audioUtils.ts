
// Simple Web Audio API Synthesizer to avoid external assets
let audioCtx: AudioContext | null = null;

const getContext = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioCtx;
};

// --- SFX ---

export const playSelectSound = () => {
  try {
    const ctx = getContext();
    if (ctx.state === 'suspended') ctx.resume();
    
    // Short mechanical click (filtered noise)
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.05);
    
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  } catch (e) {
    console.warn("Audio play failed", e);
  }
};

export const playSwapSound = () => {
  try {
    const ctx = getContext();
    if (ctx.state === 'suspended') ctx.resume();
    
    // Soft "Whoosh" or "Slide" sound
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(100, ctx.currentTime + 0.1);
    
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  } catch (e) {}
};

export const playSnapSound = () => {
  // Strong Metallic "Clink" / "Thud"
  try {
    const ctx = getContext();
    if (ctx.state === 'suspended') ctx.resume();
    
    const t = ctx.currentTime;
    
    // 1. The low thud (impact)
    const oscLow = ctx.createOscillator();
    const gainLow = ctx.createGain();
    oscLow.type = 'square';
    oscLow.frequency.setValueAtTime(100, t);
    oscLow.frequency.exponentialRampToValueAtTime(40, t + 0.1);
    gainLow.gain.setValueAtTime(0.3, t);
    gainLow.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

    // 2. The metallic ring (high pitch)
    const oscHigh = ctx.createOscillator();
    const gainHigh = ctx.createGain();
    oscHigh.type = 'sine';
    oscHigh.frequency.setValueAtTime(2000, t);
    gainHigh.gain.setValueAtTime(0.1, t);
    gainHigh.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

    oscLow.connect(gainLow);
    oscHigh.connect(gainHigh);
    gainLow.connect(ctx.destination);
    gainHigh.connect(ctx.destination);
    
    oscLow.start(t);
    oscHigh.start(t);
    oscLow.stop(t + 0.15);
    oscHigh.stop(t + 0.3);
  } catch (e) {}
};

export const playWinSound = () => {
  // Triumphant chord
  try {
    const ctx = getContext();
    if (ctx.state === 'suspended') ctx.resume();
    
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C Major
    const t = ctx.currentTime;

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.value = freq;
      
      const startTime = t + (i * 0.08);
      const duration = 0.6;

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.15, startTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration);
    });
  } catch (e) {}
};

export const playFailureSound = () => {
  try {
    const ctx = getContext();
    if (ctx.state === 'suspended') ctx.resume();
    
    // Descending tone (Sad/Fail)
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(50, ctx.currentTime + 0.5);
    
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch (e) {}
};

// --- MUSIC ENGINE ---

let musicNodes: AudioNode[] = [];
let nextNoteTime = 0;
let schedulerTimer: number | null = null;
let isMusicPlaying = false;
let stepIndex = 0;

// Master volume for music only (not SFX)
let musicMasterGain: GainNode | null = null;
let musicVolume = 0.07; // Default 7%

const getMusicMasterGain = () => {
  const ctx = getContext();
  if (!musicMasterGain) {
    musicMasterGain = ctx.createGain();
    musicMasterGain.gain.value = musicVolume;
    musicMasterGain.connect(ctx.destination);
  }
  return musicMasterGain;
};

// Fun, Upbeat Progression (C - F - G - C)
// Format: [Root, Third, Fifth, BassNote]
const CHORDS_FUN = [
  [523.25, 659.25, 783.99, 261.63], // C Major (High) + C Bass
  [523.25, 659.25, 783.99, 196.00], // C Major + G Bass (Alternate)
  [349.23, 440.00, 523.25, 174.61], // F Major + F Bass
  [392.00, 493.88, 587.33, 196.00], // G Major + G Bass
];

const scheduleMusic = () => {
  const ctx = getContext();
  const lookahead = 0.1; 
  // Faster tempo for "Fun" feel
  const stepDuration = 0.6; 

  if (nextNoteTime < ctx.currentTime + lookahead) {
    playStep(nextNoteTime, stepDuration);
    nextNoteTime += stepDuration;
  }
  
  schedulerTimer = window.setTimeout(scheduleMusic, 50);
};

const playStep = (time: number, duration: number) => {
  const ctx = getContext();
  // Loop through chords
  const currentChord = CHORDS_FUN[stepIndex % CHORDS_FUN.length];
  stepIndex++;

  const master = getMusicMasterGain();

  // 1. Play The Chord (Top 3 notes) - Staccato / Bouncy
  for (let i = 0; i < 3; i++) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    // Triangle gives a nice "Flute/Gamey" feel. 
    osc.type = 'triangle'; 
    osc.frequency.value = currentChord[i];
    
    // Slight detune for warmth
    osc.detune.value = Math.random() * 6 - 3;

    // Plucky Envelope
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.1, time + 0.05); // Fast attack
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.4); // Short decay
    gain.gain.linearRampToValueAtTime(0, time + 0.45);

    osc.connect(gain);
    gain.connect(master);
    
    osc.start(time);
    osc.stop(time + 0.5); // Stop early for silence between chords
    musicNodes.push(osc);
    musicNodes.push(gain);
  }

  // 2. Play The Bass (Last note in array) - Punchy
  const bassFreq = currentChord[3];
  const oscBass = ctx.createOscillator();
  const gainBass = ctx.createGain();
  
  oscBass.type = 'square'; // Retro feel
  oscBass.frequency.value = bassFreq;
  
  // Filter for bass to take edge off square wave
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 400;

  gainBass.gain.setValueAtTime(0, time);
  gainBass.gain.linearRampToValueAtTime(0.15, time + 0.02);
  gainBass.gain.exponentialRampToValueAtTime(0.001, time + 0.3);

  oscBass.connect(filter);
  filter.connect(gainBass);
  gainBass.connect(master);
  
  oscBass.start(time);
  oscBass.stop(time + 0.4);
  
  musicNodes.push(oscBass);
  musicNodes.push(gainBass);
  musicNodes.push(filter);
};

export const startBackgroundMusic = () => {
  if (isMusicPlaying) return;
  try {
    const ctx = getContext();
    if (ctx.state === 'suspended') ctx.resume();
    
    // Ensure gain is set correctly
    const master = getMusicMasterGain();
    master.gain.setValueAtTime(musicVolume, ctx.currentTime);

    isMusicPlaying = true;
    nextNoteTime = ctx.currentTime;
    
    scheduleMusic();
  } catch (e) {
    console.warn("Music start failed", e);
  }
};

export const stopBackgroundMusic = () => {
  isMusicPlaying = false;
  if (schedulerTimer) clearTimeout(schedulerTimer);
  
  // Stop all nodes
  musicNodes.forEach((node) => {
    try {
      if (node instanceof AudioScheduledSourceNode) node.stop();
      node.disconnect();
    } catch(e) {}
  });
  musicNodes = [];
};

export const setMusicVolume = (volume: number) => {
  musicVolume = Math.max(0, Math.min(1, volume));
  if (musicMasterGain) {
    const ctx = getContext();
    musicMasterGain.gain.setTargetAtTime(musicVolume, ctx.currentTime, 0.1);
  }
};

export const toggleMusic = (shouldPlay: boolean) => {
  if (shouldPlay) {
    startBackgroundMusic();
  } else {
    stopBackgroundMusic();
  }
};