import React from 'react';

interface AnalogMetersProps {
  isPoweredOn: boolean;
  signalStrength: number; // 0..1
  vuLevel: number; // 0..1
}

export const AnalogMeters: React.FC<AnalogMetersProps> = ({
  isPoweredOn,
  signalStrength,
  vuLevel,
}) => {
  // Pivot angle from -44deg to +44deg
  const signalAngle = isPoweredOn ? -44 + signalStrength * 88 : -44;
  const vuAngle = isPoweredOn ? -44 + vuLevel * 88 : -44;

  // Magic Eye phosphor gap: wide open when 0 signal, closes sharply at 1.0
  const eyeGapPct = isPoweredOn ? Math.max(4, (1 - signalStrength) * 44) : 48;

  return (
    <div className="grid grid-cols-3 gap-2.5">
      {/* Signal Strength Meter */}
      <div
        className={`relative h-20 rounded-md border border-[#3a3128] overflow-hidden p-2 flex flex-col justify-between transition-all duration-500 ${
          isPoweredOn ? 'dial-glass-lit' : 'dial-glass-off'
        }`}
      >
        <div className="flex items-center justify-between text-[9px] font-semibold tracking-[0.14em] uppercase">
          <span className={isPoweredOn ? 'text-amber-200/80' : 'text-[#4c433a]'}>Segnale</span>
          <span className={`font-mono-dial ${isPoweredOn ? 'text-amber-300/90' : 'text-[#4c433a]'}`}>
            {isPoweredOn ? `${Math.round(signalStrength * 100)}%` : '0%'}
          </span>
        </div>

        <svg viewBox="0 0 120 55" className="w-full h-12 overflow-visible">
          {/* Scale arc */}
          <path
            d="M 14 48 A 52 52 0 0 1 106 48"
            fill="none"
            stroke={isPoweredOn ? 'rgba(251, 191, 36, 0.4)' : '#342d26'}
            strokeWidth="1.5"
          />
          {/* High signal zone */}
          <path
            d="M 76 23 A 52 52 0 0 1 106 48"
            fill="none"
            stroke={isPoweredOn ? 'rgba(52, 211, 153, 0.6)' : '#2d2721'}
            strokeWidth="2.5"
          />
          {/* Needle */}
          <g
            style={{
              transform: `rotate(${signalAngle}deg)`,
              transformOrigin: '60px 58px',
              transition: 'transform 120ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <line
              x1="60"
              y1="58"
              x2="60"
              y2="14"
              stroke={isPoweredOn ? '#fb923c' : '#584b40'}
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </g>
          <circle cx="60" cy="54" r="5" fill="#231d18" stroke="#4d4136" strokeWidth="1" />
        </svg>
      </div>

      {/* Magic Eye Tuning Tube (Occhio Magico EM84) */}
      <div
        className={`relative h-20 rounded-md border border-[#3a3128] overflow-hidden p-2 flex flex-col justify-between transition-all duration-500 ${
          isPoweredOn ? 'bg-[#0b120d]' : 'dial-glass-off'
        }`}
        style={{
          boxShadow: isPoweredOn
            ? 'inset 0 2px 12px rgba(0,0,0,0.9), inset 0 0 24px rgba(16, 185, 129, 0.14)'
            : undefined,
        }}
      >
        <div className="flex items-center justify-between text-[9px] font-semibold tracking-[0.14em] uppercase">
          <span className={isPoweredOn ? 'text-emerald-200/80' : 'text-[#4c433a]'}>Occhio</span>
          <span className={isPoweredOn ? 'text-emerald-400/90' : 'text-[#4c433a]'}>EM84</span>
        </div>

        {/* Dual emerald phosphor ribbons */}
        <div className="relative h-6 rounded-sm bg-[#060907] border border-[#1d2b22] overflow-hidden flex items-center">
          {/* Left phosphor bar */}
          <div
            className="h-full transition-all duration-150"
            style={{
              width: `${50 - eyeGapPct / 2}%`,
              background: isPoweredOn
                ? 'linear-gradient(90deg, rgba(16,185,129,0.35) 0%, rgba(52,211,153,0.95) 85%, #a7f3d0 100%)'
                : '#141a16',
              boxShadow: isPoweredOn ? '0 0 12px rgba(52, 211, 153, 0.7)' : 'none',
            }}
          />
          {/* Dark center shadow */}
          <div
            className="h-full bg-[#040705] transition-all duration-150"
            style={{ width: `${eyeGapPct}%` }}
          />
          {/* Right phosphor bar */}
          <div
            className="h-full transition-all duration-150"
            style={{
              width: `${50 - eyeGapPct / 2}%`,
              background: isPoweredOn
                ? 'linear-gradient(270deg, rgba(16,185,129,0.35) 0%, rgba(52,211,153,0.95) 85%, #a7f3d0 100%)'
                : '#141a16',
              boxShadow: isPoweredOn ? '0 0 12px rgba(52, 211, 153, 0.7)' : 'none',
            }}
          />
        </div>

        <span
          className={`text-[9px] text-center tracking-wider ${
            isPoweredOn ? 'text-emerald-300/60' : 'text-[#413932]'
          }`}
        >
          {isPoweredOn ? (signalStrength > 0.85 ? 'Centrato' : 'Regola sintonia') : 'Spento'}
        </span>
      </div>

      {/* Audio VU Meter */}
      <div
        className={`relative h-20 rounded-md border border-[#3a3128] overflow-hidden p-2 flex flex-col justify-between transition-all duration-500 ${
          isPoweredOn ? 'dial-glass-lit' : 'dial-glass-off'
        }`}
      >
        <div className="flex items-center justify-between text-[9px] font-semibold tracking-[0.14em] uppercase">
          <span className={isPoweredOn ? 'text-amber-200/80' : 'text-[#4c433a]'}>Livello</span>
          <span className={`font-mono-dial ${isPoweredOn ? 'text-amber-300/90' : 'text-[#4c433a]'}`}>
            VU
          </span>
        </div>

        <svg viewBox="0 0 120 55" className="w-full h-12 overflow-visible">
          <path
            d="M 14 48 A 52 52 0 0 1 84 26"
            fill="none"
            stroke={isPoweredOn ? 'rgba(251, 191, 36, 0.45)' : '#342d26'}
            strokeWidth="1.5"
          />
          <path
            d="M 85 26 A 52 52 0 0 1 106 48"
            fill="none"
            stroke={isPoweredOn ? 'rgba(239, 68, 68, 0.7)' : '#342d26'}
            strokeWidth="2.5"
          />
          <g
            style={{
              transform: `rotate(${vuAngle}deg)`,
              transformOrigin: '60px 58px',
              transition: 'transform 65ms linear',
            }}
          >
            <line
              x1="60"
              y1="58"
              x2="60"
              y2="14"
              stroke={isPoweredOn ? '#f59e0b' : '#584b40'}
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </g>
          <circle cx="60" cy="54" r="5" fill="#231d18" stroke="#4d4136" strokeWidth="1" />
        </svg>
      </div>
    </div>
  );
};
