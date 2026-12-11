export type BandPresetId =
  | 'italia'
  | 'mondo'
  | 'jazz'
  | 'rock'
  | 'classica'
  | 'chill'
  | 'retro'
  | 'ricerca';

export interface RadioStation {
  id: string;
  name: string;
  frequency: number; // 87.50 to 108.00 MHz
  streamUrl: string;
  country: string;
  countryCode: string;
  genre: string;
  bitrate: number;
  codec?: string;
  homepage?: string;
  isCurated?: boolean;
}

export interface BandOption {
  id: BandPresetId;
  label: string;
  subtitle: string;
}

export interface PresetMemory {
  slot: number; // 1 to 6
  frequency: number;
  stationName: string;
  streamUrl?: string;
  bandId: BandPresetId;
}

export interface SignalReadout {
  matchedStation: RadioStation | null;
  signalStrength: number; // 0.0 to 1.0
  offsetMhz: number; // signed distance from center frequency
  stereoLocked: boolean;
}

export type StreamPlaybackStatus = 'idle' | 'buffering' | 'playing' | 'error';
