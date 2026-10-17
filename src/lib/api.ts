const API_BASE = '/api';

export interface AnimeTitle {
  english?: string | null;
  romaji?: string | null;
  native?: string | null;
  userPreferred?: string | null;
}

export interface AnimeCover {
  large?: string;
  medium?: string;
  small?: string;
  color?: string;
}

export interface StreamingEpisode {
  number: number;
  title?: string;
  description?: string;
  thumbnail?: string;
  externalUrl?: string;
}

export interface AnimeMedia {
  id: string | number;
  providerId?: string;
  catalogType?: string;
  title: AnimeTitle;
  cover?: AnimeCover;
  coverImage?: {
    extraLarge?: string;
    large?: string;
    medium?: string;
  };
  banner?: string | null;
  bannerImage?: string | null;
  score?: number | null;
  averageScore?: number | null;
  episodeCount?: number | null;
  episodes?: number | null;
  durationMinutes?: number | null;
  duration?: number | null;
  genres?: string[];
  description?: string | null;
  status?: string;
  season?: string;
  seasonYear?: number;
  year?: number;
  format?: string;
  studios?: string[] | { nodes?: { name: string }[] };
  streamingEpisodes?: StreamingEpisode[];
  nextAiringEpisode?: { airingAt?: number; episode?: number };
}

// Backwards compatibility alias
export type AnilistMedia = AnimeMedia;

export interface Episode {
  id: string;
  number?: number;
  title?: string;
  thumbnail?: string;
}

export interface StreamInfo {
  type: 'video' | 'manga';
  streams?: {
    sourceUrl: string;
    isHLS?: boolean;
    quality?: string;
    language?: string;
    headers?: Record<string, string>;
  }[];
  subtitles?: {
    url: string;
    lang: string;
    label?: string;
  }[];
}

export function getTitle(media?: AnimeMedia | null, preferJp = false): string {
  if (!media || !media.title) return 'Untitled';
  if (preferJp) {
    return media.title.romaji || media.title.native || media.title.english || media.title.userPreferred || 'Untitled';
  }
  return media.title.english || media.title.userPreferred || media.title.romaji || media.title.native || 'Untitled';
}

export function getCover(media?: AnimeMedia | null): string {
  if (!media) return '';
  return (
    media.cover?.large ||
    media.cover?.medium ||
    media.coverImage?.extraLarge ||
    media.coverImage?.large ||
    media.coverImage?.medium ||
    ''
  );
}

export function getBanner(media?: AnimeMedia | null): string {
  if (!media) return '';
  return media.banner || media.bannerImage || getCover(media);
}

export function getScore(media?: AnimeMedia | null): string {
  if (!media) return '';
  if (media.score != null) return (media.score / 10).toFixed(1);
  if (media.averageScore != null) return (media.averageScore / 10).toFixed(1);
  return '';
}

export function getEpisodeCount(media?: AnimeMedia | null): number | undefined {
  if (!media) return undefined;
  return media.episodeCount ?? media.episodes ?? undefined;
}

export function cleanId(id: string | number): string {
  const str = String(id);
  return str.startsWith('anilist:') ? str.replace('anilist:', '') : str;
}

export function urnId(id: string | number): string {
  const str = String(id);
  return str.includes(':') ? str : `anilist:${str}`;
}

export async function fetchTrending(page = 1, perPage = 20): Promise<AnimeMedia[]> {
  try {
    const r = await fetch(
      `${API_BASE}/meta/browse?provider=anilist&kind=trending&catalogType=ANIME&page=${page}&perPage=${perPage}`
    );
    const d = await r.json();
    return Array.isArray(d) ? d : d.results || d.media || d.data || [];
  } catch {
    return [];
  }
}

export async function fetchPopular(page = 1, perPage = 20): Promise<AnimeMedia[]> {
  try {
    const r = await fetch(
      `${API_BASE}/meta/browse?provider=anilist&kind=popular&catalogType=ANIME&page=${page}&perPage=${perPage}`
    );
    const d = await r.json();
    return Array.isArray(d) ? d : d.results || d.media || d.data || [];
  } catch {
    return [];
  }
}

export async function fetchTopRated(page = 1, perPage = 20): Promise<AnimeMedia[]> {
  try {
    const r = await fetch(
      `${API_BASE}/meta/browse?provider=anilist&kind=top&catalogType=ANIME&page=${page}&perPage=${perPage}`
    );
    const d = await r.json();
    return Array.isArray(d) ? d : d.results || d.media || d.data || [];
  } catch {
    return [];
  }
}

export async function fetchSeasonal(page = 1, perPage = 20): Promise<AnimeMedia[]> {
  try {
    const r = await fetch(
      `${API_BASE}/meta/browse?provider=anilist&kind=seasonal&catalogType=ANIME&page=${page}&perPage=${perPage}`
    );
    const d = await r.json();
    return Array.isArray(d) ? d : d.results || d.media || d.data || [];
  } catch {
    return [];
  }
}

export async function fetchUpcoming(perPage = 20): Promise<AnimeMedia[]> {
  return fetchSeasonal(1, perPage);
}

export async function fetchMovies(page = 1, perPage = 20): Promise<AnimeMedia[]> {
  try {
    const r = await fetch(
      `${API_BASE}/meta/browse?provider=anilist&kind=popular&catalogType=ANIME&format=MOVIE&page=${page}&perPage=${perPage}`
    );
    const d = await r.json();
    return Array.isArray(d) ? d : d.results || d.media || d.data || [];
  } catch {
    return [];
  }
}

export async function fetchByGenre(genre: string, page = 1, perPage = 20): Promise<AnimeMedia[]> {
  try {
    const all = await fetchPopular(page, Math.max(perPage * 2, 40));
    return all.filter((a) => (a.genres || []).some((g) => g.toLowerCase() === genre.toLowerCase()));
  } catch {
    return [];
  }
}

export async function searchAnime(query: string): Promise<AnimeMedia[]> {
  if (!query.trim()) return [];
  try {
    const r = await fetch(`${API_BASE}/meta/search?provider=anilist&q=${encodeURIComponent(query)}`);
    const d = await r.json();
    return Array.isArray(d) ? d : d.results || d.media || d.data || [];
  } catch {
    return [];
  }
}

export async function fetchAnimeDetails(id: string | number): Promise<AnimeMedia | null> {
  try {
    const fullId = urnId(id);
    const r = await fetch(`${API_BASE}/meta/info?provider=anilist&id=${encodeURIComponent(fullId)}`);
    const d = await r.json();
    return d && !d.error ? d : null;
  } catch {
    return null;
  }
}

export async function fetchEpisodes(mediaId: string | number, provider = 'allmanga'): Promise<Episode[]> {
  try {
    const fullId = urnId(mediaId);
    // First try the meta provider's content units
    const r = await fetch(
      `${API_BASE}/meta/content?provider=anilist&id=${encodeURIComponent(fullId)}&contentProvider=${provider}`
    );
    const d = await r.json();
    if (Array.isArray(d) && d.length > 0) {
      return d.map((u: any) => ({
        id: u.id,
        number: u.number,
        title: u.title || `Episode ${u.number}`,
        thumbnail: u.thumbnailUrl
      }));
    }
  } catch {
    // fallback below
  }

  // Fallback: fetch details and use streamingEpisodes from AniList
  try {
    const details = await fetchAnimeDetails(mediaId);
    if (details?.streamingEpisodes && details.streamingEpisodes.length > 0) {
      return details.streamingEpisodes.map((ep) => ({
        id: `ep-${ep.number}`,
        number: ep.number,
        title: ep.title || `Episode ${ep.number}`,
        thumbnail: ep.thumbnail
      }));
    }
    const count = getEpisodeCount(details) || 12;
    return Array.from({ length: count }, (_, i) => ({
      id: `ep-${i + 1}`,
      number: i + 1,
      title: `Episode ${i + 1}`
    }));
  } catch {
    return [];
  }
}

export async function fetchStream(
  mediaId: string | number,
  episode: number,
  provider = 'allmanga',
  language = 'sub'
): Promise<StreamInfo | null> {
  try {
    const fullId = urnId(mediaId);
    const r = await fetch(
      `${API_BASE}/meta/stream?provider=anilist&id=${encodeURIComponent(fullId)}&episode=${episode}&contentProvider=${provider}&language=${language}`
    );
    const d = await r.json();
    if (d && !d.error && (d.streams || d.pages)) {
      return d;
    }
  } catch {
    // fallback
  }

  return null;
}

export interface AniListAiringItem {
  id: number;
  airingAt: number;
  timeUntilAiring: number;
  episode: number;
  media: {
    id: number;
    title: {
      romaji?: string;
      english?: string;
      native?: string;
      userPreferred?: string;
    };
    coverImage?: {
      large?: string;
      medium?: string;
      color?: string;
    };
    bannerImage?: string | null;
    format?: string;
    genres?: string[];
    averageScore?: number | null;
    episodes?: number | null;
    status?: string;
  };
}

export interface AniListComment {
  id: number;
  animeId?: number;
  animeTitle?: string;
  animeCover?: string;
  episode?: number;
  title?: string;
  text: string;
  user: {
    name: string;
    avatar?: string;
  };
  createdAt: number;
  replyCount?: number;
  likeCount?: number;
  type?: 'thread' | 'review';
  rating?: number;
}

export async function fetchAniListSchedule(start?: number, end?: number): Promise<AniListAiringItem[]> {
  try {
    const params = new URLSearchParams();
    if (start) params.set('start', String(start));
    if (end) params.set('end', String(end));
    const qs = params.toString() ? `?${params.toString()}` : '';
    const r = await fetch(`${API_BASE}/anilist/schedule${qs}`);
    const d = await r.json();
    return Array.isArray(d) ? d : [];
  } catch {
    return [];
  }
}

export async function fetchAniListComments(mediaId?: number | string, perPage = 10): Promise<AniListComment[]> {
  try {
    const params = new URLSearchParams();
    if (mediaId) params.set('mediaId', String(cleanId(mediaId)));
    params.set('perPage', String(perPage));
    const r = await fetch(`${API_BASE}/anilist/comments?${params.toString()}`);
    const d = await r.json();
    return Array.isArray(d) ? d : [];
  } catch {
    return [];
  }
}

export async function fetchSchedule(): Promise<AnimeMedia[]> {
  try {
    return await fetchTrending(1, 30);
  } catch {
    return [];
  }
}

