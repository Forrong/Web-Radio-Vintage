import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Disc3, Volume2 } from 'lucide-react';
import { VintageAudioEngine } from './audio/vintageAudioEngine';
import { AnalogMeters } from './components/AnalogMeters';
import { DialScale } from './components/DialScale';
import { PresetPianoKeys } from './components/PresetPianoKeys';
import { SmallKnob } from './components/SmallKnob';
import { StationDirectory } from './components/StationDirectory';
import { ToggleSwitch } from './components/ToggleSwitch';
import { TuningKnob } from './components/TuningKnob';
import {
  CURATED_DEFAULT_STATIONS,
  FM_MAX,
  FM_MIN,
  calculateSignalAtFrequency,
  fetchStationsByBand,
  searchGlobalStations,
} from './services/radioService';
import {
  BandPresetId,
  PresetMemory,
  RadioStation,
  StreamPlaybackStatus,
} from './types/radio';

const PRESETS_STORAGE_KEY = 'radiofonica_presets_v1';

const DEFAULT_PRESETS: PresetMemory[] = [
  {
    slot: 1,
    frequency: 89.2,
    stationName: 'FIP Paris',
    streamUrl: 'https://icecast.radiofrance.fr/fip-midfi.mp3',
    bandId: 'mondo',
  },
  {
    slot: 2,
    frequency: 90.4,
    stationName: 'Swiss Jazz',
    streamUrl: 'https://stream.srg-ssr.ch/m/rsj/mp3_128',
    bandId: 'jazz',
  },
  {
    slot: 3,
    frequency: 91.5,
    stationName: 'Groove Salad',
    streamUrl: 'https://ice1.somafm.com/groovesalad-128-mp3',
    bandId: 'chill',
  },
  {
    slot: 4,
    frequency: 95.0,
    stationName: 'Radio Paradise',
    streamUrl: 'https://stream.radioparadise.com/mp3-128',
    bandId: 'rock',
  },
  {
    slot: 5,
    frequency: 97.6,
    stationName: 'Swiss Classic',
    streamUrl: 'https://stream.srg-ssr.ch/m/rsc_de/mp3_128',
    bandId: 'classica',
  },
  {
    slot: 6,
    frequency: 98.9,
    stationName: 'Left Coast 70s',
    streamUrl: 'https://ice1.somafm.com/seventies-128-mp3',
    bandId: 'retro',
  },
];

function loadSavedPresets(): PresetMemory[] {
  try {
    const raw = localStorage.getItem(PRESETS_STORAGE_KEY);
    if (!raw) return DEFAULT_PRESETS;
    const parsed = JSON.parse(raw) as PresetMemory[];
    if (Array.isArray(parsed) && parsed.length === 6) return parsed;
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PRESETS;
}

export default function App() {
  const [isPoweredOn, setIsPoweredOn] = useState(false);
  const [frequency, setFrequency] = useState(90.4);
  const [volume, setVolume] = useState(0.75);
  const [tone, setTone] = useState(0.58);
  const [afcEnabled, setAfcEnabled] = useState(true);
  const [isMono, setIsMono] = useState(false);

  const [activeBand, setActiveBand] = useState<BandPresetId>('italia');
  const [stations, setStations] = useState<RadioStation[]>(CURATED_DEFAULT_STATIONS);
  const [isLoadingStations, setIsLoadingStations] = useState(true);
  const [stationError, setStationError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [streamStatus, setStreamStatus] = useState<StreamPlaybackStatus>('idle');
  const [vuLevel, setVuLevel] = useState(0);
  const [tuningVelocity, setTuningVelocity] = useState(0);

  const [presets, setPresets] = useState<PresetMemory[]>(loadSavedPresets);
  const [isSavingPreset, setIsSavingPreset] = useState(false);
  const [directOverrideStation, setDirectOverrideStation] = useState<RadioStation | null>(null);

  const engineRef = useRef<VintageAudioEngine | null>(null);
  const glideRafRef = useRef<number | null>(null);
  const freqRef = useRef(frequency);
  freqRef.current = frequency;
  const hasUserTunedRef = useRef(false);

  // Initialize Web Audio + Stream Engine
  useEffect(() => {
    const engine = new VintageAudioEngine({
      onStatusChange: (status) => setStreamStatus(status),
      onVuUpdate: (level) => setVuLevel(level),
    });
    engineRef.current = engine;
    return () => {
      if (glideRafRef.current !== null) {
        window.cancelAnimationFrame(glideRafRef.current);
      }
      engine.destroy();
    };
  }, []);

  // Load Italian FM stations on initial mount (with curated fallback always ready)
  const loadBand = useCallback(async (band: BandPresetId) => {
    setActiveBand(band);
    setIsLoadingStations(true);
    setStationError(null);
    setDirectOverrideStation(null);
    try {
      const list = await fetchStationsByBand(band);
      setStations(list);
      if (!hasUserTunedRef.current && list.length > 0) {
        const starter = list[Math.min(2, list.length - 1)];
        setFrequency(starter.frequency);
      }
    } catch {
      setStations(CURATED_DEFAULT_STATIONS);
      setStationError(
        'Connessione al registro globale temporaneamente lenta: caricate le emittenti FM di riserva.'
      );
    } finally {
      setIsLoadingStations(false);
    }
  }, []);

  useEffect(() => {
    void loadBand('italia');
  }, [loadBand]);

  // Compute live analog FM signal readout
  const signal = useMemo(() => {
    if (
      directOverrideStation &&
      Math.abs(frequency - directOverrideStation.frequency) <= 0.28
    ) {
      const base = calculateSignalAtFrequency(frequency, [directOverrideStation]);
      if (base.matchedStation) return base;
    }
    return calculateSignalAtFrequency(frequency, stations);
  }, [frequency, stations, directOverrideStation]);

  // Sync audio engine with current tuning, power, volume, and tone
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.updateTuning(
      signal.signalStrength,
      signal.matchedStation ? signal.matchedStation.streamUrl : null,
      tuningVelocity
    );
  }, [signal, tuningVelocity]);

  const handlePowerToggle = useCallback((nextPower: boolean) => {
    setIsPoweredOn(nextPower);
    engineRef.current?.setPower(nextPower);
  }, []);

  const handleVolumeChange = useCallback((nextVol: number) => {
    setVolume(nextVol);
    engineRef.current?.setVolume(nextVol);
  }, []);

  const handleToneChange = useCallback((nextTone: number) => {
    setTone(nextTone);
    engineRef.current?.setTone(nextTone);
  }, []);

  const handleMonoToggle = useCallback((nextMono: boolean) => {
    setIsMono(nextMono);
    engineRef.current?.setMono(nextMono);
  }, []);

  const stopGlide = useCallback(() => {
    if (glideRafRef.current !== null) {
      window.cancelAnimationFrame(glideRafRef.current);
      glideRafRef.current = null;
    }
  }, []);

  const handleFrequencyChange = useCallback(
    (nextFreq: number, velocity = 0) => {
      hasUserTunedRef.current = true;
      stopGlide();
      if (
        directOverrideStation &&
        Math.abs(nextFreq - directOverrideStation.frequency) > 0.35
      ) {
        setDirectOverrideStation(null);
      }
      setFrequency(nextFreq);
      setTuningVelocity(velocity);
    },
    [directOverrideStation, stopGlide]
  );

  // Smooth flywheel animation to a target frequency (used by Seek, Station Click, Presets)
  const glideToFrequency = useCallback(
    (targetFreq: number, overrideStation?: RadioStation) => {
      stopGlide();
      const clampedTarget = Math.max(FM_MIN, Math.min(FM_MAX, targetFreq));
      if (!isPoweredOn) {
        setIsPoweredOn(true);
        engineRef.current?.setPower(true);
      }
      if (overrideStation) {
        setDirectOverrideStation(overrideStation);
      }

      const startFreq = freqRef.current;
      const distance = clampedTarget - startFreq;
      if (Math.abs(distance) < 0.02) {
        setFrequency(clampedTarget);
        setTuningVelocity(0);
        return;
      }

      const durationMs = Math.min(720, Math.max(240, Math.abs(distance) * 45));
      const startTime = performance.now();
      let lastTickStep = Math.round(startFreq * 4);

      const frame = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / durationMs);
        // Smooth easeOutCubic
        const eased = 1 - Math.pow(1 - t, 3);
        const current = startFreq + distance * eased;
        const rounded = Math.round(current * 100) / 100;

        const step = Math.round(rounded * 4);
        if (step !== lastTickStep) {
          lastTickStep = step;
          engineRef.current?.playDetentTick(0.45);
        }

        setFrequency(rounded);
        setTuningVelocity(t < 0.9 ? (distance > 0 ? 0.14 : -0.14) : 0);

        if (t < 1) {
          glideRafRef.current = window.requestAnimationFrame(frame);
        } else {
          setFrequency(clampedTarget);
          setTuningVelocity(0);
          glideRafRef.current = null;
        }
      };

      glideRafRef.current = window.requestAnimationFrame(frame);
    },
    [isPoweredOn, stopGlide]
  );

  // Seek Previous / Next Station on the Dial
  const handleSeek = useCallback(
    (direction: 'prev' | 'next') => {
      if (stations.length === 0) return;
      const sorted = [...stations].sort((a, b) => a.frequency - b.frequency);
      const current = freqRef.current;

      let target: RadioStation;
      if (direction === 'next') {
        const found = sorted.find((s) => s.frequency > current + 0.12);
        target = found ?? sorted[0];
      } else {
        const reversed = [...sorted].reverse();
        const found = reversed.find((s) => s.frequency < current - 0.12);
        target = found ?? sorted[sorted.length - 1];
      }
      glideToFrequency(target.frequency);
    },
    [glideToFrequency, stations]
  );

  // Random station ("Sintonizza Casuale")
  const handleRandomTune = useCallback(() => {
    if (stations.length === 0) return;
    const pool = stations.filter((s) => Math.abs(s.frequency - freqRef.current) > 0.3);
    const chosen =
      pool.length > 0
        ? pool[Math.floor(Math.random() * pool.length)]
        : stations[Math.floor(Math.random() * stations.length)];
    glideToFrequency(chosen.frequency);
  }, [glideToFrequency, stations]);

  // Preset Piano Keys (Recall or Save)
  const handleSelectPreset = useCallback(
    (preset: PresetMemory) => {
      engineRef.current?.playSwitchClunk(true);

      if (isSavingPreset) {
        const stationName = signal.matchedStation
          ? signal.matchedStation.name
          : `FM ${frequency.toFixed(1)}`;
        const nextPresets = presets.map((p) =>
          p.slot === preset.slot
            ? {
                slot: preset.slot,
                frequency: Math.round(frequency * 10) / 10,
                stationName,
                streamUrl: signal.matchedStation?.streamUrl,
                bandId: activeBand,
              }
            : p
        );
        setPresets(nextPresets);
        try {
          localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(nextPresets));
        } catch {
          // ignore
        }
        setIsSavingPreset(false);
        return;
      }

      // Recall preset: if preset has a saved streamUrl, ensure it plays even if band changed
      const override: RadioStation | undefined = preset.streamUrl
        ? {
            id: `preset-${preset.slot}`,
            name: preset.stationName,
            frequency: preset.frequency,
            streamUrl: preset.streamUrl,
            country: 'Memoria',
            countryCode: 'FM',
            genre: 'Stazione salvata',
            bitrate: 128,
          }
        : undefined;

      glideToFrequency(preset.frequency, override);
    },
    [activeBand, frequency, glideToFrequency, isSavingPreset, presets, signal.matchedStation]
  );

  const handleGlobalSearch = useCallback(async (query: string) => {
    setSearchQuery(query);
    setActiveBand('ricerca');
    setIsLoadingStations(true);
    setStationError(null);
    setDirectOverrideStation(null);
    try {
      const results = await searchGlobalStations(query);
      setStations(results);
      if (results.length > 0) {
        // Nudge dial to first match if powered on
        setFrequency(results[0].frequency);
      }
    } catch {
      setStationError('Errore durante la ricerca globale delle stazioni. Riprova tra poco.');
    } finally {
      setIsLoadingStations(false);
    }
  }, []);

  const handleTuneStationFromList = useCallback(
    (station: RadioStation) => {
      glideToFrequency(station.frequency, station);
    },
    [glideToFrequency]
  );

  // Determine human-readable broadcast state
  const broadcastLabel = useMemo(() => {
    if (!isPoweredOn) return 'Apparecchio spento · Premi Accensione per iniziare';
    if (!signal.matchedStation) return 'Rumore di fondo FM · Gira la manopola verso un segnalino';
    if (streamStatus === 'buffering') return 'Aggancio portante in corso…';
    if (streamStatus === 'error')
      return 'Trasmettitore non raggiungibile dal browser · Prova un’altra frequenza';
    if (streamStatus === 'playing') return 'Trasmissione in diretta';
    return 'Segnale rilevato';
  }, [isPoweredOn, signal.matchedStation, streamStatus]);

  return (
    <div className="min-h-screen bg-[#120F0D] text-[#EDE6DC] flex flex-col">
      {/* Top Bar Contract: 3 zones (wordmark — 4 concise single-line links — 1 primary CTA) */}
      <header className="border-b border-[#26201a] bg-[#14110e]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#ricevitore"
            className="font-display text-xl font-semibold tracking-tight text-[#F3EDE4] whitespace-nowrap shrink-0"
          >
            Radiofonica
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A89E91]">
            <button
              type="button"
              onClick={() => void loadBand('italia')}
              className={`hover:text-[#F3EDE4] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeBand === 'italia' ? 'text-amber-300' : ''
              }`}
            >
              Italia FM
            </button>
            <button
              type="button"
              onClick={() => void loadBand('mondo')}
              className={`hover:text-[#F3EDE4] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeBand === 'mondo' ? 'text-amber-300' : ''
              }`}
            >
              Mondo
            </button>
            <button
              type="button"
              onClick={() => void loadBand('jazz')}
              className={`hover:text-[#F3EDE4] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeBand === 'jazz' ? 'text-amber-300' : ''
              }`}
            >
              Jazz & Blues
            </button>
            <a
              href="#catalogo-stazioni"
              className="hover:text-[#F3EDE4] transition-colors whitespace-nowrap shrink-0"
            >
              Tutte le stazioni
            </a>
          </nav>

          <button
            type="button"
            onClick={handleRandomTune}
            className="px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-400 text-[#14100c] text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            Sintonizza Casuale
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-10">
        {/* Hero Intro Strip */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5EFE7] tracking-tight text-balance">
              Ricevitore Stereo FM Vintage
            </h1>
            <p className="text-sm text-[#A3988B] mt-1.5">
              Accendi l’apparecchio e ruota la manopola per ascoltare le emittenti reali tra fruscio
              analogico e ricerca automatica.
            </p>
          </div>
          <div className="text-xs text-[#8E8376] whitespace-nowrap">
            <span>Tastiera: </span>
            <span className="font-mono-dial text-[#C7BDB0]">← / →</span>
            <span> sintonia fine</span>
          </div>
        </div>

        {/* VINTAGE WALNUT & BRUSHED METAL RADIO CHASSIS */}
        <section
          id="ricevitore"
          aria-label="Ricevitore radio FM vintage"
          className="walnut-cabinet p-3 sm:p-5 rounded-2xl shadow-[0_28px_70px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.14)] border border-[#5c3920]/70"
        >
          {/* Inner Recessed Brushed Gunmetal Faceplate */}
          <div className="chassis-metal rounded-xl border border-[#3d342c] p-4 sm:p-6 shadow-[inset_0_2px_10px_rgba(0,0,0,0.85),0_1px_0_rgba(255,255,255,0.06)] relative">
            {/* Corner Slotted Machine Screws */}
            <span
              aria-hidden="true"
              className="hidden sm:block absolute top-3 left-3 w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#8c8276] to-[#3a332c] border border-black/60 shadow-sm"
            />
            <span
              aria-hidden="true"
              className="hidden sm:block absolute top-3 right-3 w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#8c8276] to-[#3a332c] border border-black/60 shadow-sm"
            />
            <span
              aria-hidden="true"
              className="hidden sm:block absolute bottom-3 left-3 w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#8c8276] to-[#3a332c] border border-black/60 shadow-sm"
            />
            <span
              aria-hidden="true"
              className="hidden sm:block absolute bottom-3 right-3 w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#8c8276] to-[#3a332c] border border-black/60 shadow-sm"
            />

            {/* Upper Deck: Acoustic Speaker Grille + Illuminated Dial & Meters */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Left: Vintage Acoustic Speaker Box */}
              <div className="lg:col-span-4 flex flex-col justify-between rounded-lg border border-[#383028] speaker-grille p-4 min-h-[180px] shadow-[inset_0_4px_16px_rgba(0,0,0,0.9)]">
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm tracking-wide text-[#D5CABD] bg-[#16120f]/90 px-2.5 py-1 rounded border border-[#383028]">
                    Mod. RF-74 Milano
                  </span>
                  <Disc3
                    className={`w-4 h-4 transition-colors duration-500 ${
                      isPoweredOn && streamStatus === 'playing'
                        ? 'text-amber-400/90 animate-spin'
                        : 'text-[#4e453c]'
                    }`}
                    style={{ animationDuration: '6s' }}
                  />
                </div>

                {/* Live Station Readout Plaque mounted on speaker grille */}
                <div className="mt-4 bg-[#14100d]/92 border border-[#322a23] rounded-md p-3.5 backdrop-blur-xs">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#8E8376]">
                    <span>Stazione attiva</span>
                    <span className="font-mono-dial text-amber-300/90">
                      {isPoweredOn ? `${frequency.toFixed(2)} MHz` : 'OFF'}
                    </span>
                  </div>
                  <p className="mt-1 font-display text-lg font-semibold text-[#F5EFE7] truncate">
                    {isPoweredOn
                      ? signal.matchedStation?.name ?? 'Segnale Libero (Statico)'
                      : 'Ricevitore Spento'}
                  </p>
                  <p className="mt-0.5 text-xs text-[#A3988B] truncate">{broadcastLabel}</p>
                  {!isPoweredOn && (
                    <button
                      type="button"
                      onClick={() => handlePowerToggle(true)}
                      className="mt-3 w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded bg-amber-500 hover:bg-amber-400 text-[#14100c] text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Accendi Radio</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Right: Illuminated Dial Glass + Analog Meters */}
              <div className="lg:col-span-8 flex flex-col gap-3">
                <DialScale
                  frequency={frequency}
                  isPoweredOn={isPoweredOn}
                  isMono={isMono}
                  stations={stations}
                  signal={signal}
                  onFrequencyJump={(f) => handleFrequencyChange(f, 0.04)}
                />

                <AnalogMeters
                  isPoweredOn={isPoweredOn}
                  signalStrength={signal.signalStrength}
                  vuLevel={vuLevel}
                />
              </div>
            </div>

            {/* Lower Control Deck: Switches, Volume/Tone, Seek Buttons, and Giant FM Knob */}
            <div className="mt-6 pt-5 border-t border-white/[0.07] flex flex-col md:flex-row items-center justify-between gap-6">
              {/* Left Cluster: Metal Toggle Switches */}
              <div className="flex items-center gap-5 sm:gap-6">
                <ToggleSwitch
                  label="Accensione"
                  activeLabel="Acceso"
                  inactiveLabel="Spento"
                  checked={isPoweredOn}
                  onChange={handlePowerToggle}
                  accent="amber"
                />
                <ToggleSwitch
                  label="AFC"
                  activeLabel="Auto"
                  inactiveLabel="Libero"
                  checked={afcEnabled}
                  onChange={(next) => {
                    setAfcEnabled(next);
                    engineRef.current?.playSwitchClunk(next);
                  }}
                  accent="emerald"
                />
                <ToggleSwitch
                  label="Modo"
                  activeLabel="Mono"
                  inactiveLabel="Stereo"
                  checked={isMono}
                  onChange={handleMonoToggle}
                  accent="amber"
                />
              </div>

              {/* Center Cluster: Volume, Tone, and Seek Push Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-7">
                <SmallKnob
                  label="Volume"
                  value={volume}
                  onChange={handleVolumeChange}
                  displayValue={`${Math.round(volume * 100)}%`}
                />
                <SmallKnob
                  label="Tono"
                  value={tone}
                  onChange={handleToneChange}
                  displayValue={tone < 0.35 ? 'Caldo' : tone > 0.7 ? 'Brillante' : 'Neutro'}
                />

                {/* Mechanical Seek Buttons */}
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSeek('prev')}
                      aria-label="Cerca stazione precedente"
                      title="Stazione precedente"
                      className="w-11 h-11 rounded-md bg-gradient-to-b from-[#3a332b] to-[#231e19] border border-[#4c4238] hover:from-[#473f36] hover:to-[#2c251f] active:translate-y-[1px] shadow-[0_3px_0_#100d0a] flex items-center justify-center text-[#E5DDD2] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSeek('next')}
                      aria-label="Cerca stazione successiva"
                      title="Stazione successiva"
                      className="w-11 h-11 rounded-md bg-gradient-to-b from-[#3a332b] to-[#231e19] border border-[#4c4238] hover:from-[#473f36] hover:to-[#2c251f] active:translate-y-[1px] shadow-[0_3px_0_#100d0a] flex items-center justify-center text-[#E5DDD2] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                  <span className="mt-2 text-[11px] font-semibold tracking-[0.15em] uppercase text-[#C7BDB0]">
                    Ricerca
                  </span>
                  <span className="text-[11px] text-[#8E8376]">Salto auto</span>
                </div>
              </div>

              {/* Right Flagship Anchor: Giant Weighted FM Tuning Knob */}
              <div className="flex items-center">
                <TuningKnob
                  frequency={frequency}
                  isPoweredOn={isPoweredOn}
                  afcEnabled={afcEnabled}
                  stations={stations}
                  onFrequencyChange={handleFrequencyChange}
                  onDetentTick={(intensity) => engineRef.current?.playDetentTick(intensity)}
                />
              </div>
            </div>

            {/* Bottom Bezel: 6 Mechanical Piano Preset Keys */}
            <PresetPianoKeys
              presets={presets}
              currentFrequency={frequency}
              isPoweredOn={isPoweredOn}
              isSavingMode={isSavingPreset}
              onToggleSaveMode={() => setIsSavingPreset((prev) => !prev)}
              onSelectPreset={handleSelectPreset}
            />
          </div>
        </section>

        {/* Global Station Directory & Live Search */}
        <StationDirectory
          activeBand={activeBand}
          stations={stations}
          activeStationId={signal.matchedStation?.id ?? null}
          currentFrequency={frequency}
          isLoading={isLoadingStations}
          errorMessage={stationError}
          searchQuery={searchQuery}
          onSelectBand={(band) => void loadBand(band)}
          onSearch={(q) => void handleGlobalSearch(q)}
          onTuneStation={handleTuneStationFromList}
          onReloadBand={() =>
            activeBand === 'ricerca' ? void handleGlobalSearch(searchQuery) : void loadBand(activeBand)
          }
        />
      </main>

      <footer className="border-t border-[#231e19] mt-12 py-6">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#7B7166]">
          <span>Radiofonica Vintage FM · Ricevitore analogico interattivo</span>
          <span>Flussi radio pubblici in diretta tramite Radio Browser</span>
        </div>
      </footer>
    </div>
  );
}
