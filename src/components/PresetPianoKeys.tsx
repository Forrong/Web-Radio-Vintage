import React from 'react';
import { Bookmark } from 'lucide-react';
import { PresetMemory } from '../types/radio';

interface PresetPianoKeysProps {
  presets: PresetMemory[];
  currentFrequency: number;
  isPoweredOn: boolean;
  isSavingMode: boolean;
  onToggleSaveMode: () => void;
  onSelectPreset: (preset: PresetMemory) => void;
}

export const PresetPianoKeys: React.FC<PresetPianoKeysProps> = ({
  presets,
  currentFrequency,
  isPoweredOn,
  isSavingMode,
  onToggleSaveMode,
  onSelectPreset,
}) => {
  return (
    <div className="border-t border-white/[0.06] pt-4 mt-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
      <div className="flex items-center justify-between lg:justify-start gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#C7BDB0]">
            Memorie Rapide
          </p>
          <p className="text-[11px] text-[#8E8376]">
            {isSavingMode
              ? 'Seleziona un tasto M1–M6 per memorizzare questa frequenza'
              : 'Premi un tasto per richiamare una stazione salvata'}
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleSaveMode}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80 ${
            isSavingMode
              ? 'bg-amber-500 text-[#14100c] shadow-[0_0_12px_rgba(245,158,11,0.45)]'
              : 'bg-[#2a241e] text-[#D8CEC0] border border-[#3f362d] hover:bg-[#342c25]'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span>{isSavingMode ? 'Annulla Salvataggio' : 'Memorizza Qui'}</span>
        </button>
      </div>

      {/* 6 Mechanical Piano Keys */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 flex-1 max-w-2xl">
        {presets.map((preset) => {
          const isMatched =
            isPoweredOn && Math.abs(preset.frequency - currentFrequency) < 0.08;
          return (
            <button
              key={preset.slot}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className={`group relative text-left px-2.5 py-2 rounded-b-md rounded-t-sm border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80 ${
                isSavingMode
                  ? 'bg-[#362c1e] border-amber-400/70 hover:bg-[#473924]'
                  : isMatched
                  ? 'bg-gradient-to-b from-[#d8cfbf] to-[#b5ab9b] text-[#17130f] border-[#e6decb] translate-y-[1px] shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)]'
                  : 'bg-gradient-to-b from-[#332c25] to-[#231e19] text-[#E5DDD2] border-[#443b31] hover:from-[#3d352d] hover:to-[#29231d] shadow-[0_3px_0_#110e0b]'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`text-[10px] font-bold tracking-wider ${
                    isMatched ? 'text-[#5b3d12]' : 'text-amber-400/90'
                  }`}
                >
                  M{preset.slot}
                </span>
                <span
                  className={`font-mono-dial text-[10px] ${
                    isMatched ? 'text-[#2d2419] font-semibold' : 'text-[#9e9284]'
                  }`}
                >
                  {preset.frequency.toFixed(1)}
                </span>
              </div>
              <div
                className={`mt-0.5 text-[11px] font-medium truncate ${
                  isMatched ? 'text-[#17130f]' : 'text-[#DCD3C7]'
                }`}
              >
                {preset.stationName}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
