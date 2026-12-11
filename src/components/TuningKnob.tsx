import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FM_MAX, FM_MIN } from '../services/radioService';
import { RadioStation } from '../types/radio';

interface TuningKnobProps {
  frequency: number;
  isPoweredOn: boolean;
  afcEnabled: boolean;
  stations: RadioStation[];
  onFrequencyChange: (nextFreq: number, velocityMhz?: number) => void;
  onDetentTick?: (intensity: number) => void;
}

export const TuningKnob: React.FC<TuningKnobProps> = ({
  frequency,
  isPoweredOn,
  afcEnabled,
  stations,
  onFrequencyChange,
  onDetentTick,
}) => {
  const knobRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Refs to keep animation & drag closures fresh without stale state
  const freqRef = useRef(frequency);
  freqRef.current = frequency;
  const stationsRef = useRef(stations);
  stationsRef.current = stations;
  const afcRef = useRef(afcEnabled);
  afcRef.current = afcEnabled;

  const lastAngleRef = useRef<number | null>(null);
  const lastXRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const inertiaRafRef = useRef<number | null>(null);
  const lastDetentStepRef = useRef<number>(Math.round(frequency * 5));

  const clampFreq = useCallback((f: number) => {
    const clamped = Math.max(FM_MIN, Math.min(FM_MAX, f));
    return Math.round(clamped * 100) / 100;
  }, []);

  const emitFreq = useCallback(
    (next: number, vel = 0) => {
      const clamped = clampFreq(next);
      const step = Math.round(clamped * 5); // tick every 0.20 MHz
      if (step !== lastDetentStepRef.current) {
        lastDetentStepRef.current = step;
        onDetentTick?.(Math.min(1, Math.abs(vel) * 3 + 0.3));
      }
      freqRef.current = clamped;
      onFrequencyChange(clamped, vel);
    },
    [clampFreq, onDetentTick, onFrequencyChange]
  );

  const stopInertia = useCallback(() => {
    if (inertiaRafRef.current !== null) {
      window.cancelAnimationFrame(inertiaRafRef.current);
      inertiaRafRef.current = null;
    }
  }, []);

  const startInertia = useCallback(() => {
    stopInertia();
    const stepFrame = () => {
      let v = velocityRef.current;
      if (Math.abs(v) < 0.0025) {
        velocityRef.current = 0;
        inertiaRafRef.current = null;

        // Gentle AFC magnetic snap if enabled and within +/- 0.16 MHz of a station
        if (afcRef.current) {
          let bestStation: RadioStation | null = null;
          let bestDist = Infinity;
          for (const st of stationsRef.current) {
            const d = Math.abs(st.frequency - freqRef.current);
            if (d < bestDist) {
              bestDist = d;
              bestStation = st;
            }
          }
          if (bestStation && bestDist <= 0.16 && bestDist > 0.005) {
            const target = bestStation.frequency;
            const glide = () => {
              const diff = target - freqRef.current;
              if (Math.abs(diff) <= 0.01) {
                emitFreq(target, 0);
                return;
              }
              emitFreq(freqRef.current + diff * 0.25, 0);
              inertiaRafRef.current = window.requestAnimationFrame(glide);
            };
            inertiaRafRef.current = window.requestAnimationFrame(glide);
          }
        }
        return;
      }

      const next = freqRef.current + v;
      if (next <= FM_MIN || next >= FM_MAX) {
        emitFreq(next <= FM_MIN ? FM_MIN : FM_MAX, 0);
        velocityRef.current = 0;
        inertiaRafRef.current = null;
        return;
      }

      emitFreq(next, v);
      velocityRef.current = v * 0.91; // weighted brass flywheel friction
      inertiaRafRef.current = window.requestAnimationFrame(stepFrame);
    };

    inertiaRafRef.current = window.requestAnimationFrame(stepFrame);
  }, [emitFreq, stopInertia]);

  useEffect(() => {
    return () => stopInertia();
  }, [stopInertia]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    stopInertia();
    velocityRef.current = 0;
    const el = knobRef.current;
    if (!el) return;
    el.setPointerCapture(e.pointerId);
    setIsDragging(true);

    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    lastAngleRef.current = Math.atan2(dy, dx);
    lastXRef.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const el = knobRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const radius = Math.hypot(dx, dy);

    let deltaMhz = 0;

    if (radius > 14 && lastAngleRef.current !== null) {
      const angle = Math.atan2(dy, dx);
      let deltaAngle = angle - lastAngleRef.current;
      // Wrap across -PI / +PI boundary cleanly
      if (deltaAngle > Math.PI) deltaAngle -= Math.PI * 2;
      if (deltaAngle < -Math.PI) deltaAngle += Math.PI * 2;
      lastAngleRef.current = angle;

      // Full 360° turn = ~3.6 MHz (precision with Shift = 1.2 MHz)
      const mhzPerRad = e.shiftKey ? 0.2 : 0.58;
      deltaMhz = deltaAngle * mhzPerRad;
    } else {
      // Fallback linear drag near center pivot
      const linearDx = e.clientX - lastXRef.current;
      deltaMhz = linearDx * (e.shiftKey ? 0.01 : 0.035);
      lastAngleRef.current = Math.atan2(dy, dx);
    }

    lastXRef.current = e.clientX;

    if (Math.abs(deltaMhz) > 0.0005) {
      velocityRef.current = velocityRef.current * 0.4 + deltaMhz * 0.6;
      emitFreq(freqRef.current + deltaMhz, velocityRef.current);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      knobRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    lastAngleRef.current = null;
    startInertia();
  };

  useEffect(() => {
    const el = knobRef.current;
    if (!el) return;
    const onNativeWheel = (e: WheelEvent) => {
      e.preventDefault();
      stopInertia();
      const dir = e.deltaY < 0 || e.deltaX > 0 ? 1 : -1;
      const step = e.shiftKey ? 0.05 : 0.1;
      emitFreq(freqRef.current + dir * step, dir * 0.04);
    };
    el.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => el.removeEventListener('wheel', onNativeWheel);
  }, [emitFreq, stopInertia]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const fine = e.shiftKey ? 0.25 : 0.05;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      emitFreq(freqRef.current + fine, 0.03);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      emitFreq(freqRef.current - fine, -0.03);
    }
  };

  // Multi-turn continuous visual rotation proportional to frequency
  const rotationDeg = (frequency - FM_MIN) * 100;

  return (
    <div className="flex flex-col items-center select-none">
      {/* Outer recessed machined aluminum housing */}
      <div className="relative p-3 rounded-full bg-gradient-to-b from-[#110e0c] via-[#1c1814] to-[#2b2520] shadow-[inset_0_4px_12px_rgba(0,0,0,0.95),0_1px_0_rgba(255,255,255,0.08)]">
        {/* Subtle warm ambient backlight ring when powered on */}
        <div
          className={`pointer-events-none absolute inset-1 rounded-full transition-opacity duration-500 ${
            isPoweredOn ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            boxShadow: '0 0 22px rgba(245, 158, 11, 0.22), inset 0 0 10px rgba(251, 191, 36, 0.18)',
          }}
        />

        {/* Interactive Rotary Flywheel Knob */}
        <div
          ref={knobRef}
          role="slider"
          tabIndex={0}
          aria-label="Manopola di sintonia FM"
          aria-valuemin={FM_MIN}
          aria-valuemax={FM_MAX}
          aria-valuenow={Number(frequency.toFixed(2))}
          aria-valuetext={`${frequency.toFixed(2)} MHz`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={handleKeyDown}
          className={`relative w-32 h-32 sm:w-36 sm:h-36 rounded-full cursor-grab active:cursor-grabbing touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a1613] transition-shadow ${
            isDragging ? 'shadow-[0_14px_28px_rgba(0,0,0,0.85)]' : 'shadow-[0_10px_22px_rgba(0,0,0,0.75)]'
          }`}
        >
          {/* Rotating knurled outer rim */}
          <div
            className="absolute inset-0 rounded-full will-change-transform"
            style={{
              transform: `rotate(${rotationDeg}deg)`,
              background: `
                repeating-conic-gradient(
                  from 0deg,
                  #544c44 0deg 3deg,
                  #201c18 3deg 6deg
                )
              `,
              boxShadow:
                'inset 0 2px 3px rgba(255,255,255,0.22), inset 0 -4px 8px rgba(0,0,0,0.85)',
            }}
          >
            {/* Brushed metallic inner drum */}
            <div
              className="absolute inset-[7px] rounded-full border border-white/10"
              style={{
                background:
                  'conic-gradient(from 35deg, #4b443d, #8d8479, #3b3530, #7c7369, #2f2a25, #6c635a, #4b443d)',
                boxShadow:
                  'inset 0 1px 2px rgba(255,255,255,0.35), inset 0 -3px 6px rgba(0,0,0,0.75)',
              }}
            >
              {/* Inner satin face plate */}
              <div
                className="absolute inset-[10px] rounded-full border border-black/40"
                style={{
                  background:
                    'radial-gradient(circle at 35% 30%, #635b52 0%, #3a342e 55%, #231f1b 100%)',
                  boxShadow:
                    'inset 0 2px 5px rgba(255,255,255,0.16), 0 2px 6px rgba(0,0,0,0.6)',
                }}
              >
                {/* Classic Marantz/Pioneer recessed finger spinner dimple */}
                <div
                  className="absolute top-3 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle at 60% 65%, #4a423b 0%, #1d1916 70%, #0e0c0a 100%)',
                    boxShadow:
                      'inset 0 2px 4px rgba(0,0,0,0.9), 0 1px 0 rgba(255,255,255,0.14)',
                  }}
                />
                {/* Machined brass index line */}
                <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-[2px] h-2 bg-amber-400/80 rounded-full" />
              </div>
            </div>
          </div>

          {/* Stationary central brushed badge */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="w-9 h-9 rounded-full bg-gradient-to-b from-[#2b2621] to-[#14110e] border border-amber-500/20 shadow-[inset_0_1px_2px_rgba(255,255,255,0.12),0_2px_6px_rgba(0,0,0,0.8)] flex items-center justify-center">
              <div
                className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                  isPoweredOn ? 'bg-amber-400/90 shadow-[0_0_6px_rgba(251,191,36,0.9)]' : 'bg-[#3d352e]'
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-2.5 text-center">
        <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#C7BDB0]">
          Sintonia FM
        </span>
        <p className="text-[11px] text-[#8E8376] mt-0.5">Ruota o usa rotella</p>
      </div>
    </div>
  );
};
