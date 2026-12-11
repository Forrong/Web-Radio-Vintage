import { BandOption, BandPresetId, RadioStation, SignalReadout } from '../types/radio';

export const FM_MIN = 87.5;
export const FM_MAX = 108.0;

export const BAND_OPTIONS: BandOption[] = [
  { id: 'italia', label: 'Italia FM', subtitle: 'Emittenti nazionali e regionali italiane' },
  { id: 'mondo', label: 'Mondo', subtitle: 'Le radio più ascoltate dai cinque continenti' },
  { id: 'jazz', label: 'Jazz & Blues', subtitle: 'Club, standard, soul e improvvisazione' },
  { id: 'rock', label: 'Rock & Indie', subtitle: 'Chitarre, alternative e classici FM' },
  { id: 'classica', label: 'Classica', subtitle: 'Orchestre, sinfonica e musica da camera' },
  { id: 'chill', label: 'Lounge & Chill', subtitle: 'Ambient, downtempo ed elettronica soffusa' },
  { id: 'retro', label: 'Anni 60–80', subtitle: 'Vinili, soul, disco e oldies d’epoca' },
];

// Curated reliable HTTPS streams ready immediately at boot & as offline-resilient fallback
export const CURATED_DEFAULT_STATIONS: RadioStation[] = [
  {
    id: 'cur-rai1-alt',
    name: 'Radio Swiss Pop',
    frequency: 88.1,
    streamUrl: 'https://stream.srg-ssr.ch/m/rsp/mp3_128',
    country: 'Svizzera',
    countryCode: 'CH',
    genre: 'Pop & Adult Contemporary',
    bitrate: 128,
    codec: 'MP3',
    isCurated: true,
  },
  {
    id: 'cur-fip',
    name: 'FIP Paris',
    frequency: 89.2,
    streamUrl: 'https://icecast.radiofrance.fr/fip-midfi.mp3',
    country: 'Francia',
    countryCode: 'FR',
    genre: 'Eclettica & Jazz',
    bitrate: 128,
    codec: 'MP3',
    isCurated: true,
  },
  {
    id: 'cur-swiss-jazz',
    name: 'Radio Swiss Jazz',
    frequency: 90.4,
    streamUrl: 'https://stream.srg-ssr.ch/m/rsj/mp3_128',
    country: 'Svizzera',
    countryCode: 'CH',
    genre: 'Jazz & Swing',
    bitrate: 128,
    codec: 'MP3',
    isCurated: true,
  },
  {
    id: 'cur-groove-salad',
    name: 'SomaFM Groove Salad',
    frequency: 91.5,
    streamUrl: 'https://ice1.somafm.com/groovesalad-128-mp3',
    country: 'Stati Uniti',
    countryCode: 'US',
    genre: 'Ambient & Downtempo',
    bitrate: 128,
    codec: 'MP3',
    isCurated: true,
  },
  {
    id: 'cur-france-musique',
    name: 'France Musique',
    frequency: 92.6,
    streamUrl: 'https://icecast.radiofrance.fr/francemusique-midfi.mp3',
    country: 'Francia',
    countryCode: 'FR',
    genre: 'Musica Classica',
    bitrate: 128,
    codec: 'MP3',
    isCurated: true,
  },
  {
    id: 'cur-kexp',
    name: 'KEXP 90.3 Seattle',
    frequency: 93.8,
    streamUrl: 'https://kexp-mp3-128.streamguys1.com/kexp128.mp3',
    country: 'Stati Uniti',
    countryCode: 'US',
    genre: 'Indie & Alternative',
    bitrate: 128,
    codec: 'MP3',
    isCurated: true,
  },
  {
    id: 'cur-radio-paradise',
    name: 'Radio Paradise',
    frequency: 95.0,
    streamUrl: 'https://stream.radioparadise.com/mp3-128',
    country: 'Stati Uniti',
    countryCode: 'US',
    genre: 'Rock Eclettico',
    bitrate: 128,
    codec: 'MP3',
    isCurated: true,
  },
  {
    id: 'cur-secret-agent',
    name: 'SomaFM Secret Agent',
    frequency: 96.3,
    streamUrl: 'https://ice1.somafm.com/secretagent-128-mp3',
    country: 'Stati Uniti',
    countryCode: 'US',
    genre: 'Lounge & Soundtrack',
    bitrate: 128,
    codec: 'MP3',
    isCurated: true,
  },
  {
    id: 'cur-swiss-classic',
    name: 'Radio Swiss Classic',
    frequency: 97.6,
    streamUrl: 'https://stream.srg-ssr.ch/m/rsc_de/mp3_128',
    country: 'Svizzera',
    countryCode: 'CH',
    genre: 'Sinfonica & Opera',
    bitrate: 128,
    codec: 'MP3',
    isCurated: true,
  },
  {
    id: 'cur-left-coast-70s',
    name: 'SomaFM Left Coast 70s',
    frequency: 98.9,
    streamUrl: 'https://ice1.somafm.com/seventies-128-mp3',
    country: 'Stati Uniti',
    countryCode: 'US',
    genre: 'Classic Rock Anni 70',
    bitrate: 128,
    codec: 'MP3',
    isCurated: true,
  },
  {
    id: 'cur-france-inter',
    name: 'France Inter',
    frequency: 100.2,
    streamUrl: 'https://icecast.radiofrance.fr/franceinter-midfi.mp3',
    country: 'Francia',
    countryCode: 'FR',
    genre: 'Cultura & Attualità',
    bitrate: 128,
    codec: 'MP3',
    isCurated: true,
  },
  {
    id: 'cur-fip-jazz',
    name: 'FIP Jazz',
    frequency: 101.6,
    streamUrl: 'https://icecast.radiofrance.fr/fipjazz-midfi.mp3',
    country: 'Francia',
    countryCode: 'FR',
    genre: 'Jazz Contemporaneo',
    bitrate: 128,
    codec: 'MP3',
    isCurated: true,
  },
  {
    id: 'cur-paradise-mellow',
    name: 'Radio Paradise Mellow',
    frequency: 103.0,
    streamUrl: 'https://stream.radioparadise.com/mellow-128',
    country: 'Stati Uniti',
    countryCode: 'US',
    genre: 'Soft Rock & Acustica',
    bitrate: 128,
    codec: 'MP3',
    isCurated: true,
  },
  {
    id: 'cur-somafm-lush',
    name: 'SomaFM Lush',
    frequency: 104.4,
    streamUrl: 'https://ice1.somafm.com/lush-128-mp3',
    country: 'Stati Uniti',
    countryCode: 'US',
    genre: 'Dream Pop & Chill',
    bitrate: 128,
    codec: 'MP3',
    isCurated: true,
  },
  {
    id: 'cur-fip-rock',
    name: 'FIP Rock',
    frequency: 105.8,
    streamUrl: 'https://icecast.radiofrance.fr/fiprock-midfi.mp3',
    country: 'Francia',
    countryCode: 'FR',
    genre: 'Rock Storico & Indie',
    bitrate: 128,
    codec: 'MP3',
    isCurated: true,
  },
  {
    id: 'cur-somafm-folk',
    name: 'SomaFM Folk Forward',
    frequency: 107.1,
    streamUrl: 'https://ice1.somafm.com/folkfwd-128-mp3',
    country: 'Stati Uniti',
    countryCode: 'US',
    genre: 'Folk & Cantautorato',
    bitrate: 128,
    codec: 'MP3',
    isCurated: true,
  },
];

const RADIO_BROWSER_MIRRORS = [
  'https://de1.api.radio-browser.info',
  'https://at1.api.radio-browser.info',
  'https://nl1.api.radio-browser.info',
];

interface RawRadioBrowserStation {
  stationuuid: string;
  name: string;
  url_resolved: string;
  url: string;
  homepage?: string;
  country: string;
  countrycode: string;
  tags: string;
  codec: string;
  bitrate: number;
  hls: number;
  lastcheckok: number;
  votes: number;
}

async function queryRadioBrowser(path: string): Promise<RawRadioBrowserStation[]> {
  let lastError: unknown = null;
  for (const base of RADIO_BROWSER_MIRRORS) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5500);
      const res = await fetch(`${base}${path}`, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
        },
      });
      clearTimeout(timeout);
      if (!res.ok) continue;
      const data = (await res.json()) as RawRadioBrowserStation[];
      if (Array.isArray(data)) {
        return data;
      }
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError ?? new Error('Impossibile contattare il registro stazioni radio.');
}

function cleanStationName(raw: string): string {
  return raw
    .replace(/\s+/g, ' ')
    .replace(/^[-_|\s]+|[-_|\s]+$/g, '')
    .trim()
    .slice(0, 42);
}

function formatGenre(tags: string): string {
  if (!tags) return 'FM Diretta';
  const parts = tags
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 1 && s.length < 22);
  if (parts.length === 0) return 'FM Diretta';
  return parts
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' · ');
}

function mapStationsOntoDial(rawList: RawRadioBrowserStation[], maxStations = 24): RadioStation[] {
  // Keep only reliable HTTPS non-HLS MP3/AAC streams so native <audio> plays cleanly
  const seenUrls = new Set<string>();
  const seenNames = new Set<string>();

  const valid = rawList.filter((item) => {
    const stream = item.url_resolved || item.url || '';
    if (!stream.startsWith('https://')) return false;
    if (item.hls === 1) return false;
    if (item.lastcheckok === 0) return false;
    const codec = (item.codec || '').toUpperCase();
    if (codec && !['MP3', 'AAC', 'AAC+', 'OGG', 'OPUS', 'UNKNOWN'].includes(codec)) {
      return false;
    }
    const cleanName = cleanStationName(item.name);
    if (!cleanName || cleanName.length < 2) return false;
    const normName = cleanName.toLowerCase();
    if (seenUrls.has(stream) || seenNames.has(normName)) return false;
    seenUrls.add(stream);
    seenNames.add(normName);
    return true;
  });

  const selected = valid.slice(0, maxStations);
  if (selected.length === 0) return [];

  // Distribute smoothly across 87.90 to 107.50 MHz with realistic 0.1 MHz grid spacing
  const startFreq = 87.9;
  const endFreq = 107.5;
  const step = selected.length > 1 ? (endFreq - startFreq) / (selected.length - 1) : 0;

  return selected.map((item, idx) => {
    const rawFreq = selected.length === 1 ? 98.0 : startFreq + idx * step;
    const frequency = Math.round(rawFreq * 10) / 10;
    return {
      id: item.stationuuid || `rb-${idx}-${frequency}`,
      name: cleanStationName(item.name),
      frequency,
      streamUrl: item.url_resolved || item.url,
      country: item.country || 'Internazionale',
      countryCode: item.countrycode || 'INT',
      genre: formatGenre(item.tags),
      bitrate: item.bitrate || 128,
      codec: item.codec || 'MP3',
      homepage: item.homepage,
      isCurated: false,
    };
  });
}

export async function fetchStationsByBand(bandId: BandPresetId): Promise<RadioStation[]> {
  const commonParams = 'hidebroken=true&is_https=true&order=clickcount&reverse=true&limit=65';

  let path = `/json/stations/search?${commonParams}`;
  switch (bandId) {
    case 'italia':
      path = `/json/stations/search?countrycode=IT&${commonParams}`;
      break;
    case 'mondo':
      path = `/json/stations/search?${commonParams}`;
      break;
    case 'jazz':
      path = `/json/stations/search?tag=jazz&${commonParams}`;
      break;
    case 'rock':
      path = `/json/stations/search?tag=rock&${commonParams}`;
      break;
    case 'classica':
      path = `/json/stations/search?tag=classical&${commonParams}`;
      break;
    case 'chill':
      path = `/json/stations/search?tag=ambient&${commonParams}`;
      break;
    case 'retro':
      path = `/json/stations/search?tag=70s&${commonParams}`;
      break;
    default:
      path = `/json/stations/search?${commonParams}`;
  }

  const raw = await queryRadioBrowser(path);
  const mapped = mapStationsOntoDial(raw, 24);
  if (mapped.length === 0) {
    return CURATED_DEFAULT_STATIONS;
  }
  return mapped;
}

export async function searchGlobalStations(query: string): Promise<RadioStation[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return fetchStationsByBand('mondo');
  }
  const encoded = encodeURIComponent(trimmed);
  // Search by name first, plus tag fallback if few results
  const rawByName = await queryRadioBrowser(
    `/json/stations/search?name=${encoded}&hidebroken=true&is_https=true&order=clickcount&reverse=true&limit=60`
  );
  let combined = rawByName;
  if (combined.length < 10) {
    const rawByTag = await queryRadioBrowser(
      `/json/stations/search?tag=${encoded}&hidebroken=true&is_https=true&order=clickcount&reverse=true&limit=40`
    );
    combined = [...combined, ...rawByTag];
  }
  if (combined.length < 8) {
    const rawByCountry = await queryRadioBrowser(
      `/json/stations/search?country=${encoded}&hidebroken=true&is_https=true&order=clickcount&reverse=true&limit=40`
    );
    combined = [...combined, ...rawByCountry];
  }
  return mapStationsOntoDial(combined, 26);
}

/**
 * Computes realistic analog FM capture & signal strength for a given dial frequency.
 */
export function calculateSignalAtFrequency(
  frequency: number,
  stations: RadioStation[]
): SignalReadout {
  if (stations.length === 0) {
    return {
      matchedStation: null,
      signalStrength: 0,
      offsetMhz: 0,
      stereoLocked: false,
    };
  }

  let closest: RadioStation | null = null;
  let minAbsDist = Infinity;
  let signedOffset = 0;

  for (const station of stations) {
    const diff = frequency - station.frequency;
    const abs = Math.abs(diff);
    if (abs < minAbsDist) {
      minAbsDist = abs;
      signedOffset = diff;
      closest = station;
    }
  }

  const CAPTURE_BANDWIDTH = 0.36; // +/- 0.36 MHz FM capture window
  if (!closest || minAbsDist > CAPTURE_BANDWIDTH) {
    return {
      matchedStation: null,
      signalStrength: 0,
      offsetMhz: 0,
      stereoLocked: false,
    };
  }

  // Sharp center lock within +/- 0.04 MHz, smooth cosine rolloff across shoulders
  let signalStrength = 0;
  if (minAbsDist <= 0.04) {
    signalStrength = 1;
  } else {
    const normalized = (minAbsDist - 0.04) / (CAPTURE_BANDWIDTH - 0.04);
    signalStrength = Math.pow(Math.cos((normalized * Math.PI) / 2), 1.35);
  }

  return {
    matchedStation: signalStrength > 0.06 ? closest : null,
    signalStrength: Math.max(0, Math.min(1, signalStrength)),
    offsetMhz: signedOffset,
    stereoLocked: signalStrength >= 0.78,
  };
}
