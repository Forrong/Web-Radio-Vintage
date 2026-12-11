import React, { useState } from 'react';
import { Globe, Radio, RefreshCw, Search } from 'lucide-react';
import { BAND_OPTIONS } from '../services/radioService';
import { BandPresetId, RadioStation } from '../types/radio';

interface StationDirectoryProps {
  activeBand: BandPresetId;
  stations: RadioStation[];
  activeStationId: string | null;
  currentFrequency: number;
  isLoading: boolean;
  errorMessage: string | null;
  searchQuery: string;
  onSelectBand: (band: BandPresetId) => void;
  onSearch: (query: string) => void;
  onTuneStation: (station: RadioStation) => void;
  onReloadBand: () => void;
}

export const StationDirectory: React.FC<StationDirectoryProps> = ({
  activeBand,
  stations,
  activeStationId,
  currentFrequency,
  isLoading,
  errorMessage,
  searchQuery,
  onSelectBand,
  onSearch,
  onTuneStation,
  onReloadBand,
}) => {
  const [inputVal, setInputVal] = useState(searchQuery);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(inputVal);
  };

  return (
    <section id="catalogo-stazioni" className="mt-12 border-t border-[#29231e] pt-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2ECE4] tracking-tight">
            Banda FM & Stazioni dal Mondo
          </h2>
          <p className="text-sm text-[#A3988B] mt-1.5 max-w-2xl">
            Ogni banda distribuisce le emittenti reali lungo la scala 87.5–108.0 MHz. Seleziona una
            categoria o cerca qualsiasi stazione al mondo per caricarla sulla manopola.
          </p>
        </div>

        {/* Global Search Input */}
        <form onSubmit={handleSubmit} className="flex items-center gap-2 w-full lg:w-[420px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8E8376] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Cerca stazione, città o genere (es. Rai, BBC, Jazz)…"
              aria-label="Cerca stazioni radio nel mondo"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#1c1814] border border-[#342c25] text-sm text-[#EDE6DC] placeholder:text-[#786e62] focus:outline-none focus:border-amber-500/70 transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-[#15110d] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            Cerca
          </button>
        </form>
      </div>

      {/* Band / Genre Segmented Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#241e19]">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Bande FM">
          {BAND_OPTIONS.map((band) => {
            const isActive = activeBand === band.id;
            return (
              <button
                key={band.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectBand(band.id)}
                className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80 ${
                  isActive
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/40'
                    : 'bg-[#1a1612] text-[#B3A89B] border border-[#2c251f] hover:text-[#EDE6DC] hover:border-[#3e352d]'
                }`}
              >
                {band.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-xs text-[#8E8376]">
          <span className="font-mono-dial">{stations.length} emittenti sulla scala</span>
          <button
            type="button"
            onClick={onReloadBand}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 text-[#C7BDB0] hover:text-amber-300 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Aggiorna</span>
          </button>
        </div>
      </div>

      {/* Feedback States */}
      {errorMessage && (
        <div className="mt-5 p-4 rounded-lg bg-[#231914] border border-amber-500/30 text-sm text-amber-200 flex items-center justify-between gap-4">
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={onReloadBand}
            className="px-3 py-1.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            Riprova
          </button>
        </div>
      )}

      {/* Station Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-6">
          {Array.from({ length: 9 }).map((_, idx) => (
            <div
              key={idx}
              className="h-20 rounded-lg bg-[#1a1613] border border-[#29231d] animate-pulse p-4"
            />
          ))}
        </div>
      ) : stations.length === 0 ? (
        <div className="mt-8 py-12 text-center rounded-lg border border-[#29231d] bg-[#181411]">
          <Globe className="w-7 h-7 text-[#6E6459] mx-auto mb-3" />
          <p className="text-sm text-[#D8CEC0] font-medium">
            Nessuna emittente compatibile trovata per questa ricerca.
          </p>
          <p className="text-xs text-[#8E8376] mt-1">
            Prova un altro termine o torna alla banda Italia FM.
          </p>
          <button
            type="button"
            onClick={() => onSelectBand('italia')}
            className="mt-4 px-4 py-2 rounded-md bg-[#2a231d] hover:bg-[#352c25] text-xs font-medium text-amber-300 cursor-pointer"
          >
            Carica Italia FM
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-6">
          {stations.map((station) => {
            const isTuned =
              activeStationId === station.id ||
              Math.abs(station.frequency - currentFrequency) < 0.08;

            return (
              <button
                key={station.id}
                type="button"
                onClick={() => onTuneStation(station)}
                className={`group text-left p-4 rounded-lg border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80 ${
                  isTuned
                    ? 'bg-[#251e16] border-amber-500/60 shadow-[0_0_20px_rgba(245,158,11,0.08)]'
                    : 'bg-[#191512] border-[#29231d] hover:bg-[#201b17] hover:border-[#3d342b]'
                }`}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold text-sm text-[#F2ECE4] truncate group-hover:text-amber-200 transition-colors">
                    {station.name}
                  </span>
                  <span
                    className={`font-mono-dial text-sm font-semibold shrink-0 ${
                      isTuned ? 'text-amber-400' : 'text-[#B5A99B]'
                    }`}
                  >
                    {station.frequency.toFixed(1)} MHz
                  </span>
                </div>

                {/* Clean zero-pill metadata with middle-dot separators */}
                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#8E8376] truncate">
                  <span className="truncate">{station.country}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{station.genre}</span>
                  {station.bitrate > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-dial shrink-0">{station.bitrate}k</span>
                    </>
                  )}
                </div>

                {isTuned && (
                  <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-amber-400">
                    <Radio className="w-3.5 h-3.5" />
                    <span>Sintonizzata sulla manopola</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
