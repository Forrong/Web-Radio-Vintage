import { StreamPlaybackStatus } from '../types/radio';

interface EngineCallbacks {
  onStatusChange?: (status: StreamPlaybackStatus) => void;
  onVuUpdate?: (level: number) => void;
}

export class VintageAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseNode: AudioBufferSourceNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;
  private noiseGain: GainNode | null = null;
  private heterodyneOsc: OscillatorNode | null = null;
  private heterodyneGain: GainNode | null = null;
  private masterGain: GainNode | null = null;

  private audioEl: HTMLAudioElement | null = null;
  private currentStreamUrl: string | null = null;
  private pendingLoadTimer: number | null = null;

  private isPoweredOn = false;
  private volume = 0.72; // 0..1
  private tone = 0.55; // 0..1 (warmth / lowpass)
  private signalStrength = 0; // 0..1
  private streamStatus: StreamPlaybackStatus = 'idle';
  private isMono = false;

  private vuRafId: number | null = null;
  private vuPhase = 0;
  private callbacks: EngineCallbacks;

  constructor(callbacks: EngineCallbacks = {}) {
    this.callbacks = callbacks;
    if (typeof window !== 'undefined') {
      const audio = new Audio();
      audio.preload = 'none';
      audio.volume = 0;

      audio.addEventListener('playing', () => {
        this.setStatus('playing');
      });
      audio.addEventListener('waiting', () => {
        if (this.currentStreamUrl && this.isPoweredOn) {
          this.setStatus('buffering');
        }
      });
      audio.addEventListener('stalled', () => {
        if (this.currentStreamUrl && this.isPoweredOn) {
          this.setStatus('buffering');
        }
      });
      audio.addEventListener('error', () => {
        if (this.currentStreamUrl && this.isPoweredOn) {
          this.setStatus('error');
        }
      });

      this.audioEl = audio;
    }
  }

  private setStatus(next: StreamPlaybackStatus) {
    if (this.streamStatus !== next) {
      this.streamStatus = next;
      this.callbacks.onStatusChange?.(next);
    }
  }

  private ensureAudioContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(ctx.destination);
    this.masterGain = masterGain;

    // Synthesize warm vintage FM pink-ish static + subtle crackle
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
      b6 = white * 0.115926;
      // Occasional subtle vinyl/atmospheric micro-crackle
      const crackle = Math.random() > 0.9993 ? (Math.random() - 0.5) * 0.45 : 0;
      data[i] = Math.max(-1, Math.min(1, pink + crackle));
    }

    const noiseNode = ctx.createBufferSource();
    noiseNode.buffer = buffer;
    noiseNode.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.value = 2600;
    noiseFilter.Q.value = 0.7;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0;

    noiseNode.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);
    noiseNode.start();

    // Very subtle superheterodyne carrier whistle when sweeping past a station shoulder
    const hetOsc = ctx.createOscillator();
    hetOsc.type = 'sine';
    hetOsc.frequency.value = 1400;
    const hetGain = ctx.createGain();
    hetGain.gain.value = 0;
    hetOsc.connect(hetGain);
    hetGain.connect(masterGain);
    hetOsc.start();

    this.noiseNode = noiseNode;
    this.noiseFilter = noiseFilter;
    this.noiseGain = noiseGain;
    this.heterodyneOsc = hetOsc;
    this.heterodyneGain = hetGain;
  }

  public setPower(on: boolean) {
    this.isPoweredOn = on;
    if (on) {
      this.ensureAudioContext();
      this.playSwitchClunk(true);
      this.startVuLoop();
      if (this.currentStreamUrl && this.audioEl) {
        this.loadStream(this.currentStreamUrl);
      }
    } else {
      this.playSwitchClunk(false);
      this.stopVuLoop();
      if (this.pendingLoadTimer !== null) {
        window.clearTimeout(this.pendingLoadTimer);
        this.pendingLoadTimer = null;
      }
      if (this.audioEl) {
        this.audioEl.pause();
        this.audioEl.volume = 0;
      }
      this.setStatus('idle');
      this.callbacks.onVuUpdate?.(0);
    }
    this.syncGains();
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    this.syncGains();
  }

  public setTone(toneVal: number) {
    this.tone = Math.max(0, Math.min(1, toneVal));
    if (this.noiseFilter && this.ctx) {
      // Tone shifts lowpass from warm muffled 900Hz to crisp 4800Hz
      const cutoff = 900 + this.tone * 3900;
      this.noiseFilter.frequency.setTargetAtTime(cutoff, this.ctx.currentTime, 0.04);
    }
  }

  public setMono(mono: boolean) {
    this.isMono = mono;
    this.playSwitchClunk(mono);
    this.syncGains();
  }

  public updateTuning(signalStrength: number, streamUrl: string | null, tuningVelocity = 0) {
    this.signalStrength = Math.max(0, Math.min(1, signalStrength));
    this.syncGains();

    // Subtle heterodyne whistle during fast tuning across station shoulders
    if (this.ctx && this.heterodyneGain && this.heterodyneOsc && this.isPoweredOn) {
      const now = this.ctx.currentTime;
      const shoulder =
        this.signalStrength > 0.12 && this.signalStrength < 0.85
          ? Math.sin(((this.signalStrength - 0.12) / 0.73) * Math.PI)
          : 0;
      const speedFactor = Math.min(1, Math.abs(tuningVelocity) * 2.5);
      const whistleVol = shoulder * speedFactor * 0.014 * this.volume;
      const pitch = 750 + (1 - this.signalStrength) * 2400;
      this.heterodyneOsc.frequency.setTargetAtTime(pitch, now, 0.02);
      this.heterodyneGain.gain.setTargetAtTime(whistleVol, now, 0.03);
    }

    if (streamUrl !== this.currentStreamUrl) {
      this.currentStreamUrl = streamUrl;
      if (this.pendingLoadTimer !== null) {
        window.clearTimeout(this.pendingLoadTimer);
        this.pendingLoadTimer = null;
      }

      if (!streamUrl || !this.isPoweredOn) {
        if (this.audioEl) {
          this.audioEl.pause();
          this.audioEl.removeAttribute('src');
          this.audioEl.load();
        }
        this.setStatus('idle');
        return;
      }

      // Small debounce so rapid dial spinning doesn't spam stream requests
      this.setStatus('buffering');
      this.pendingLoadTimer = window.setTimeout(() => {
        if (this.isPoweredOn && this.currentStreamUrl === streamUrl) {
          this.loadStream(streamUrl);
        }
      }, 160);
    }
  }

  private loadStream(url: string) {
    if (!this.audioEl) return;
    try {
      this.setStatus('buffering');
      this.audioEl.src = url;
      this.audioEl.load();
      const playPromise = this.audioEl.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // If autoplay or stream blocked, report cleanly without throwing
          if (this.isPoweredOn && this.currentStreamUrl === url) {
            this.setStatus('error');
          }
        });
      }
      this.syncGains();
    } catch {
      this.setStatus('error');
    }
  }

  private syncGains() {
    if (!this.isPoweredOn) {
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
      }
      if (this.audioEl) {
        this.audioEl.volume = 0;
      }
      return;
    }

    // Smooth crossfade between authentic static and live broadcast audio
    const s = this.signalStrength;
    // Static is louder when un-tuned, drops smoothly when locked on station; slight hiss remains if mono/weak
    const staticCurve = Math.pow(1 - s, 1.55) * 0.28 + (this.isMono ? 0.008 : 0.004);
    const streamCurve = Math.pow(s, 0.85);

    if (this.ctx && this.masterGain && this.noiseGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setTargetAtTime(this.volume, now, 0.03);
      // If stream is actively playing, let static drop cleanly; if buffering/error, keep subtle static
      const effectiveStatic =
        this.streamStatus === 'playing' ? staticCurve : Math.max(staticCurve, 0.16);
      this.noiseGain.gain.setTargetAtTime(effectiveStatic, now, 0.05);
    }

    if (this.audioEl) {
      this.audioEl.volume = Math.max(0, Math.min(1, this.volume * streamCurve));
    }
  }

  public playDetentTick(intensity = 0.5) {
    if (!this.ctx || !this.isPoweredOn) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160 + intensity * 120, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.015);
      gain.gain.setValueAtTime(0.035 * Math.max(0.25, this.volume), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.018);
    } catch {
      // ignore transient audio errors
    }
  }

  public playSwitchClunk(isOn: boolean) {
    this.ensureAudioContext();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isOn ? 140 : 105, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.045);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    } catch {
      // ignore
    }
  }

  private startVuLoop() {
    if (this.vuRafId !== null) return;
    const tick = () => {
      if (!this.isPoweredOn) {
        this.vuRafId = null;
        return;
      }
      this.vuPhase += 0.14;
      const baseStatic = (1 - this.signalStrength) * 0.28 * this.volume;
      const musicEnergy =
        this.streamStatus === 'playing'
          ? (0.45 +
              0.25 * Math.sin(this.vuPhase * 1.3) +
              0.18 * Math.sin(this.vuPhase * 3.1 + 1.1) +
              0.12 * Math.random()) *
            this.signalStrength *
            this.volume
          : 0;
      const level = Math.max(0.03, Math.min(1, baseStatic + musicEnergy));
      this.callbacks.onVuUpdate?.(level);
      this.vuRafId = window.requestAnimationFrame(tick);
    };
    this.vuRafId = window.requestAnimationFrame(tick);
  }

  private stopVuLoop() {
    if (this.vuRafId !== null) {
      window.cancelAnimationFrame(this.vuRafId);
      this.vuRafId = null;
    }
  }

  public destroy() {
    this.stopVuLoop();
    if (this.pendingLoadTimer !== null) {
      window.clearTimeout(this.pendingLoadTimer);
    }
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.src = '';
    }
    if (this.ctx) {
      void this.ctx.close();
    }
  }
}
