// Original procedural dreamy waltz music box synthesizer (Web Audio API)
// Zero external audio files, zero copyright risk, works offline and routes into MediaRecorder.

const NOTE_FREQ: Record<string, number> = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
};

// Gentle 3/4 starry waltz (each step = 1 beat = 0.55s)
const MELODY_SEQUENCE: Array<{ melody?: string; bass?: string }> = [
  { melody: 'A4', bass: 'F3' },
  { melody: 'C5', bass: 'C4' },
  { melody: 'F5', bass: 'A3' },
  { melody: 'E5', bass: 'C3' },
  { melody: 'D5', bass: 'G3' },
  { melody: 'C5', bass: 'E4' },
  { melody: 'D5', bass: 'D3' },
  { melody: 'A4', bass: 'A3' },
  { melody: 'F4', bass: 'D4' },
  { melody: 'G4', bass: 'Bb3' },
  { melody: 'A4', bass: 'F3' },
  { melody: 'C5', bass: 'D4' },
  { melody: 'F5', bass: 'F3' },
  { melody: 'G5', bass: 'C4' },
  { melody: 'A5', bass: 'A3' },
  { melody: 'G5', bass: 'C3' },
  { melody: 'F5', bass: 'G3' },
  { melody: 'E5', bass: 'C4' },
  { melody: 'D5', bass: 'Bb3' },
  { melody: 'C5', bass: 'F3' },
  { melody: 'A4', bass: 'D4' },
  { melody: 'G4', bass: 'C3' },
  { melody: 'A4', bass: 'G3' },
  { melody: 'F4', bass: 'C4' },
];

export class MusicBoxPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private streamDest: MediaStreamAudioDestinationNode | null = null;
  private timerId: number | null = null;
  private stepIndex = 0;
  private isPlaying = false;
  private connectToSpeakers = true;

  public start(options?: { forRecording?: boolean; muteSpeakers?: boolean }): MediaStream | null {
    this.stop();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    this.ctx = new AudioCtx();
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.22;

    this.connectToSpeakers = !options?.muteSpeakers;
    if (this.connectToSpeakers) {
      this.masterGain.connect(this.ctx.destination);
    }

    let audioStream: MediaStream | null = null;
    if (options?.forRecording) {
      this.streamDest = this.ctx.createMediaStreamDestination();
      this.masterGain.connect(this.streamDest);
      audioStream = this.streamDest.stream;
    }

    this.isPlaying = true;
    this.stepIndex = 0;
    this.scheduleNext();
    return audioStream;
  }

  private scheduleNext(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const step = MELODY_SEQUENCE[this.stepIndex % MELODY_SEQUENCE.length];
    const now = this.ctx.currentTime;

    if (step.melody && NOTE_FREQ[step.melody]) {
      this.playBellNote(NOTE_FREQ[step.melody], now, 1.8, 0.34);
    }
    if (step.bass && NOTE_FREQ[step.bass]) {
      this.playBellNote(NOTE_FREQ[step.bass], now, 2.2, 0.16);
    }

    this.stepIndex += 1;
    this.timerId = window.setTimeout(() => this.scheduleNext(), 560);
  }

  private playBellNote(freq: number, startTime: number, duration: number, volume: number): void {
    if (!this.ctx || !this.masterGain) return;

    // Fundamental sine tone
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    // Subtle music-box shimmer overtone
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const gain1 = this.ctx.createGain();
    gain1.gain.setValueAtTime(0.0001, startTime);
    gain1.gain.linearRampToValueAtTime(volume, startTime + 0.018);
    gain1.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const gain2 = this.ctx.createGain();
    gain2.gain.setValueAtTime(0.0001, startTime);
    gain2.gain.linearRampToValueAtTime(volume * 0.14, startTime + 0.012);
    gain2.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.45);

    osc1.connect(gain1);
    osc2.connect(gain2);
    gain1.connect(this.masterGain);
    gain2.connect(this.masterGain);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration * 0.5);
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.ctx) {
      try {
        void this.ctx.close();
      } catch {
        // Ignore close errors
      }
      this.ctx = null;
    }
    this.masterGain = null;
    this.streamDest = null;
  }
}
