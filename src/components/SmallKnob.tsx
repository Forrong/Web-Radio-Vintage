import React, { useRef, useState } from 'react';

interface SmallKnobProps {
  label: string;
  value: number; // 0 to 1
  onChange: (next: number) => void;
  displayValue?: string;
}

export const SmallKnob: React.FC<SmallKnobProps> = ({
  label,
  value,
  onChange,
  displayValue,
}) => {
  const knobRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const startYRef = useRef(0);
  const startValRef = useRef(value);

  const clamp = (v: number) => Math.max(0, Math.min(1, v));

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    knobRef.current?.setPointerCapture(e.pointerId);
    setDragging(true);
    startYRef.current = e.clientY;
    startValRef.current = value;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dy = startYRef.current - e.clientY;
    const next = clamp(startValRef.current + dy / 130);
    onChange(next);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    try {
      knobRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const valueRef = useRef(value);
  valueRef.current = value;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  React.useEffect(() => {
    const el = knobRef.current;
    if (!el) return;
    const onNativeWheel = (e: WheelEvent) => {
      e.preventDefault();
      const dir = e.deltaY < 0 ? 1 : -1;
      onChangeRef.current(clamp(valueRef.current + dir * 0.05));
    };
    el.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => el.removeEventListener('wheel', onNativeWheel);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      e.preventDefault();
      onChange(clamp(value + 0.05));
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault();
      onChange(clamp(value - 0.05));
    }
  };

  // -135 deg to +135 deg travel
  const angleDeg = -135 + value * 270;
  const ticks = [-135, -90, -45, 0, 45, 90, 135];

  return (
    <div className="flex flex-col items-center select-none">
      <div className="relative w-16 h-16 flex items-center justify-center">
        {/* Engraved tick marks around bezel */}
        {ticks.map((deg) => (
          <div
            key={deg}
            className="pointer-events-none absolute inset-0 flex justify-center"
            style={{ transform: `rotate(${deg}deg)` }}
          >
            <span className="w-[1.5px] h-1.5 bg-[#7B7166] rounded-full" />
          </div>
        ))}

        {/* Knob body */}
        <div
          ref={knobRef}
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(value * 100)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={handleKeyDown}
          className="relative w-12 h-12 rounded-full cursor-ns-resize touch-none bg-[#171411] p-1 shadow-[0_6px_12px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80"
        >
          <div
            className="w-full h-full rounded-full relative transition-transform duration-75"
            style={{
              transform: `rotate(${angleDeg}deg)`,
              background:
                'conic-gradient(from 25deg, #4b443c, #7e756a, #332e29, #696056, #292420, #5c544b, #4b443c)',
              boxShadow:
                'inset 0 1px 2px rgba(255,255,255,0.28), inset 0 -2px 4px rgba(0,0,0,0.8)',
            }}
          >
            <div className="absolute inset-1.5 rounded-full bg-gradient-to-b from-[#3d3731] to-[#231f1b] border border-black/40">
              <div className="absolute top-1 left-1/2 -translate-x-1/2 w-[2.5px] h-3 bg-amber-400 rounded-full shadow-[0_0_4px_rgba(251,191,36,0.6)]" />
            </div>
          </div>
        </div>
      </div>

      <span className="mt-1 text-[11px] font-semibold tracking-[0.15em] uppercase text-[#C7BDB0]">
        {label}
      </span>
      {displayValue && (
        <span className="font-mono-dial text-[11px] text-[#8E8376]">{displayValue}</span>
      )}
    </div>
  );
};
