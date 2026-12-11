import React from 'react';

interface ToggleSwitchProps {
  label: string;
  activeLabel: string;
  inactiveLabel: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  accent?: 'amber' | 'emerald';
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  label,
  activeLabel,
  inactiveLabel,
  checked,
  onChange,
  accent = 'amber',
}) => {
  const lampOn =
    accent === 'emerald'
      ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]'
      : 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]';

  return (
    <div className="flex flex-col items-center select-none">
      <div className="flex items-center gap-1.5 mb-1.5">
        <span
          className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
            checked ? lampOn : 'bg-[#362f29]'
          }`}
        />
        <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#C7BDB0] whitespace-nowrap">
          {label}
        </span>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={`${label}: ${checked ? activeLabel : inactiveLabel}`}
        onClick={() => onChange(!checked)}
        className="relative w-10 h-14 rounded-md bg-[#13100d] border border-[#3a3128] shadow-[inset_0_2px_6px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80 cursor-pointer"
      >
        {/* Threaded hex nut socket */}
        <div className="w-5 h-5 rounded-full bg-gradient-to-b from-[#8a8075] to-[#474038] border border-black/60 shadow-inner flex items-center justify-center">
          <div className="w-2.5 h-2.5 rounded-full bg-[#110e0b]" />
        </div>

        {/* Metallic toggle bat lever */}
        <div
          className={`absolute left-1/2 -translate-x-1/2 w-2.5 h-7 rounded-full transition-transform duration-150 ease-out pointer-events-none ${
            checked ? '-translate-y-2.5' : 'translate-y-2.5'
          }`}
          style={{
            background:
              'linear-gradient(90deg, #6d645b 0%, #dcd4c8 45%, #847a6f 100%)',
            boxShadow: checked
              ? '0 4px 6px rgba(0,0,0,0.75), inset 0 1px 1px rgba(255,255,255,0.7)'
              : '0 -2px 5px rgba(0,0,0,0.75), inset 0 -1px 1px rgba(255,255,255,0.5)',
          }}
        />
      </button>

      <span className="mt-1.5 text-[10px] font-medium tracking-wider uppercase text-[#8E8376] whitespace-nowrap">
        {checked ? activeLabel : inactiveLabel}
      </span>
    </div>
  );
};
