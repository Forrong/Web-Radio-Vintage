import React, { useRef, useState } from 'react';
import { FM_MAX, FM_MIN } from '../services/radioService';
import { RadioStation, SignalReadout } from '../types/radio';

interface DialScaleProps {
  frequency: number;
  isPoweredOn: boolean;
  isMono: boolean;
  stations: RadioStation[];
  signal: SignalReadout;
  onFrequencyJump: (freq: number) => void;
}

export const DialScale: React.FC<DialScaleProps> = ({
  frequency,
  isPoweredOn,
  isMono,
  stations,
  signal,
  onFrequencyJump,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [draggingNeedle, setDraggingNeedle] = useState(false);

  const freqToPercent = (f: number) => ((f - FM_MIN) / (FM_MAX - FM_MIN)) * 100;

  const clientXToFreq = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return frequency;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const raw = FM_MIN + ratio * (FM_MAX - FM_MIN);
    return Math.round(raw * 20) / 20; // 0.05 MHz precision
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    trackRef.current?.setPointerCapture(e.pointerId);
    setDraggingNeedle(true);
    onFrequencyJump(clientXToFreq(e.clientX));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingNeedle) return;
    onFrequencyJump(clientXToFreq(e.clientX));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingNeedle) return;
    setDraggingNeedle(false);
    try {
      trackRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  // Major numbers every 2 MHz
  const majorNumbers = [88, 90, 92, 94, 96, 98, 100, 102, 104, 106, 108];
  // Sub-ticks every 0.5 MHz
  const subTicks: number[] = [];
  for (let f = 87.5; f <= 108.001; f += 0.5) {
    subTicks.push(Math.round(f * 10) / 10);
  }

  const needlePct = freqToPercent(frequency);
  const stereoLit = isPoweredOn && !isMono && signal.stereoLocked && signal.matchedStation !== null;
  const tunedLit = isPoweredOn && signal.signalStrength >= 0.72 && signal.matchedStation !== null;

  return (
    <div
      className={`relative rounded-lg border border-[#3a3128] overflow-hidden transition-all duration-700 ${
        isPoweredOn ? 'dial-glass-lit' : 'dial-glass-off'
      }`}
    >
      {/* Subtle glass reflection sheen */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(168deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.015) 36%, transparent 37%, transparent 100%)',
        }}
      />

      {/* Top Glass Header Strip */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-3 pb-1 text-[11px] tracking-[0.16em] uppercase">
        <div className="flex items-center gap-4">
          <span
            className={`font-semibold transition-colors duration-500 ${
              isPoweredOn ? 'text-amber-300/90' : 'text-[#4c433a]'
            }`}
          >
            FM · 87.5 – 108 MHz
          </span>
          <span
            className={`transition-colors duration-300 ${
              tunedLit
                ? 'text-emerald-300 drop-shadow-[0_0_6px_rgba(52,211,153,0.75)] font-semibold'
                : 'text-[#3c342d]'
            }`}
          >
            Sintonia
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`px-1.5 py-0.5 rounded-sm border text-[10px] font-semibold tracking-[0.18em] transition-all duration-300 ${
              stereoLit
                ? 'border-rose-400/60 bg-rose-500/20 text-rose-300 shadow-[0_0_10px_rgba(244,63,94,0.45)]'
                : 'border-[#2c251f] bg-transparent text-[#3d352e]'
            }`}
          >
            Stereo
          </span>
          <span
            className={`font-mono-dial text-sm font-semibold transition-colors duration-500 ${
              isPoweredOn ? 'text-amber-200' : 'text-[#4c433a]'
            }`}
          >
            {frequency.toFixed(2)} MHz
          </span>
        </div>
      </div>

      {/* Interactive Scale Glass Area */}
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        title="Clicca o trascina sulla scala per sintonizzare"
        className="relative z-10 h-28 sm:h-32 mx-4 my-1 cursor-ew-resize select-none touch-none"
      >
        {/* Horizontal silk-screened baseline */}
        <div
          className={`absolute left-0 right-0 top-[54%] h-[1.5px] transition-colors duration-500 ${
            isPoweredOn ? 'bg-amber-200/40' : 'bg-[#322b24]'
          }`}
        />

        {/* Sub-tick marks */}
        {subTicks.map((tick) => {
          const left = freqToPercent(tick);
          const isInteger = Math.abs(tick - Math.round(tick)) < 0.01;
          const isEven = isInteger && Math.round(tick) % 2 === 0;
          return (
            <div
              key={tick}
              className="pointer-events-none absolute top-[54%] -translate-x-1/2"
              style={{ left: `${left}%` }}
            >
              <div
                className={`w-[1px] transition-colors duration-500 ${
                  isEven
                    ? 'h-4 -mt-4'
                    : isInteger
                    ? 'h-2.5 -mt-2.5'
                    : 'h-1.5 -mt-1.5'
                } ${isPoweredOn ? 'bg-amber-200/65' : 'bg-[#3c342c]'}`}
              />
            </div>
          );
        })}

        {/* Major Frequency Numbers */}
        {majorNumbers.map((num) => (
          <div
            key={num}
            className="pointer-events-none absolute top-[22%] -translate-x-1/2 text-center"
            style={{ left: `${freqToPercent(num)}%` }}
          >
            <span
              className={`font-mono-dial text-xs sm:text-sm font-semibold tracking-tight transition-colors duration-500 ${
                isPoweredOn
                  ? 'text-amber-100/90 drop-shadow-[0_0_6px_rgba(251,191,36,0.35)]'
                  : 'text-[#463d34]'
              }`}
            >
              {num}
            </span>
          </div>
        ))}

        {/* Station Marker Pips along the lower track */}
        {stations.map((st) => {
          const left = freqToPercent(st.frequency);
          const isCurrent = signal.matchedStation?.id === st.id;
          return (
            <button
              key={st.id}
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onFrequencyJump(st.frequency);
              }}
              title={`${st.name} (${st.frequency.toFixed(1)} MHz)`}
              className="absolute top-[64%] -translate-x-1/2 group focus-visible:outline-none p-1"
              style={{ left: `${left}%` }}
            >
              <span
                className={`block rounded-full transition-all duration-200 ${
                  isCurrent && isPoweredOn
                    ? 'w-2 h-2 bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.95)] scale-125'
                    : isPoweredOn
                    ? 'w-1.5 h-1.5 bg-amber-500/50 group-hover:bg-amber-300 group-hover:scale-125'
                    : 'w-1.5 h-1.5 bg-[#3b332b]'
                }`}
              />
            </button>
          );
        })}

        {/* Active Station Callout inside lower glass */}
        <div className="pointer-events-none absolute bottom-1 left-0 right-0 flex items-center justify-center">
          {isPoweredOn ? (
            signal.matchedStation ? (
              <div className="text-center truncate max-w-[90%]">
                <span className="text-xs font-medium text-amber-200/95 tracking-wide">
                  {signal.matchedStation.name}
                </span>
                <span className="mx-2 text-amber-500/50" aria-hidden="true">
                  ·
                </span>
                <span className="text-[11px] text-amber-300/70">
                  {signal.matchedStation.country}
                </span>
              </div>
            ) : (
              <span className="text-[11px] text-amber-200/40 tracking-wider">
                Ricerca portante tra le stazioni…
              </span>
            )
          ) : (
            <span className="text-[11px] text-[#4a4037] tracking-widest uppercase">
              Apparecchio Spento
            </span>
          )}
        </div>

        {/* Glowing Physical Tuning Needle */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 -translate-x-1/2 will-change-transform"
          style={{ left: `${needlePct}%` }}
        >
          {/* Brass top carriage */}
          <div className="mx-auto w-3 h-2 rounded-b-sm bg-gradient-to-b from-amber-700 to-amber-900 border border-amber-500/30 shadow-sm" />
          {/* Filament needle */}
          <div
            className={`mx-auto w-[2.5px] h-[calc(100%-14px)] transition-all duration-300 ${
              isPoweredOn
                ? 'bg-gradient-to-b from-orange-400 via-red-500 to-orange-400 shadow-[0_0_10px_rgba(249,115,22,0.95),0_0_20px_rgba(239,68,68,0.65)]'
                : 'bg-[#6b3928]'
            }`}
          />
          {/* Bottom guide */}
          <div className="mx-auto w-2 h-1.5 rounded-t-sm bg-amber-900/80" />
        </div>
      </div>
    </div>
  );
};
