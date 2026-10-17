// AniList GraphQL Service for Airing Schedules and Community Discussions / Comments

const ANILIST_GRAPHQL_ENDPOINT = 'https://graphql.anilist.co';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();

function getCached<T>(key: string, ttlMs: number): T | null {
  const entry = memoryCache.get(key) as CacheEntry<T> | undefined;
  if (!entry) return null;
  if (Date.now() - entry.timestamp > ttlMs) {
    memoryCache.delete(key);
    return null;
  }
  return entry.data;
}

function setCache<T>(key: string, data: T): void {
  memoryCache.set(key, { data, timestamp: Date.now() });
}

async function fetchAniListGraphQL(query: string, variables: Record<string, unknown> = {}) {
  const response = await fetch(ANILIST_GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify({ query, variables })
  });

  if (!response.ok) {
    throw new Error(`AniList GraphQL request failed: ${response.status} ${response.statusText}`);
  }

  const json = await response.json();
  if (json.errors && json.errors.length > 0) {
    throw new Error(json.errors[0].message || 'AniList GraphQL error');
  }

  return json.data;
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

/**
 * Fetch Airing Schedule for the week or a given time window
 */
export async function getAiringSchedule(start?: number, end?: number): Promise<AniListAiringItem[]> {
  const now = Math.floor(Date.now() / 1000);
  // Default to a 7-day range starting from the start of the current day
  const midnightToday = now - (now % 86400);
  const startTime = start || (midnightToday - 86400); // include yesterday to capture recent airings
  const endTime = end || (midnightToday + 7 * 86400); // next 7 days

  const cacheKey = `schedule:${startTime}:${endTime}`;
  const cached = getCached<AniListAiringItem[]>(cacheKey, 10 * 60 * 1000); // 10 min cache
  if (cached) return cached;

  const query = `
    query GetAiringSchedule($start: Int, $end: Int) {
      Page(page: 1, perPage: 50) {
        airingSchedules(airingAt_greater: $start, airingAt_lesser: $end, sort: TIME) {
          id
          airingAt
          timeUntilAiring
          episode
          media {
            id
            title {
              romaji
              english
              native
              userPreferred
            }
            coverImage {
              large
              medium
              color
            }
            bannerImage
            format
            genres
            averageScore
            episodes
            status
          }
        }
      }
    }
  `;

  try {
    const data = await fetchAniListGraphQL(query, { start: startTime, end: endTime });
    const items: AniListAiringItem[] = data?.Page?.airingSchedules || [];
    setCache(cacheKey, items);
    return items;
  } catch (err) {
    console.error('Failed to fetch AniList AiringSchedule:', err);
    return [];
  }
}

/**
 * Fetch Recent Comments & Discussions across AniList
 */
export async function getRecentComments(perPage = 10): Promise<AniListComment[]> {
  const cacheKey = `comments:recent:${perPage}`;
  const cached = getCached<AniListComment[]>(cacheKey, 3 * 60 * 1000); // 3 min cache
  if (cached) return cached;

  const query = `
    query GetRecentThreads($perPage: Int) {
      Page(page: 1, perPage: $perPage) {
        threads(sort: ID_DESC) {
          id
          title
          body
          replyCount
          viewCount
          createdAt
          user {
            id
            name
            avatar {
              medium
            }
          }
          mediaCategories {
            id
            title {
              romaji
              english
              userPreferred
            }
            coverImage {
              medium
            }
          }
        }
      }
    }
  `;

  try {
    const data = await fetchAniListGraphQL(query, { perPage });
    const rawThreads = data?.Page?.threads || [];

    const comments: AniListComment[] = rawThreads.map((t: any) => {
      const media = t.mediaCategories?.[0];
      // Clean body markdown or HTML image tags
      let cleanText = (t.body || '')
        .replace(/\[img\d*%\([^)]+\)\]\([^)]+\)/g, '')
        .replace(/!\[.*?\]\(.*?\)/g, '')
        .replace(/<[^>]*>/g, '')
        .replace(/https?:\/\/\S+/g, '')
        .trim();

      if (!cleanText && t.title) {
        cleanText = t.title;
      }

      // Try extracting episode number from thread title (e.g. "Episode 3 Discussion")
      const epMatch = (t.title || '').match(/Episode\s*(\d+)/i);
      const episodeNum = epMatch ? parseInt(epMatch[1], 10) : undefined;

      return {
        id: t.id,
        animeId: media?.id,
        animeTitle: media?.title?.english || media?.title?.userPreferred || media?.title?.romaji || 'Anime Discussion',
        animeCover: media?.coverImage?.medium,
        episode: episodeNum,
        title: t.title,
        text: cleanText.slice(0, 180) || t.title,
        user: {
          name: t.user?.name || 'Anonymous',
          avatar: t.user?.avatar?.medium
        },
        createdAt: t.createdAt,
        replyCount: t.replyCount,
        likeCount: t.viewCount,
        type: 'thread' as const
      };
    });

    setCache(cacheKey, comments);
    return comments;
  } catch (err) {
    console.error('Failed to fetch AniList comments:', err);
    return [];
  }
}

/**
 * Fetch Comments / Discussions & Reviews for a specific Anime
 */
export async function getAnimeComments(mediaId: number): Promise<AniListComment[]> {
  const cacheKey = `comments:anime:${mediaId}`;
  const cached = getCached<AniListComment[]>(cacheKey, 5 * 60 * 1000); // 5 min cache
  if (cached) return cached;

  const query = `
    query GetAnimeDiscussions($mediaId: Int) {
      threads: Page(page: 1, perPage: 6) {
        threads(mediaCategoryId: $mediaId, sort: ID_DESC) {
          id
          title
          body
          replyCount
          createdAt
          user {
            name
            avatar {
              medium
            }
          }
        }
      }
      reviews: Page(page: 1, perPage: 6) {
        reviews(mediaId: $mediaId, sort: RATING_DESC) {
          id
          summary
          rating
          body
          createdAt
          user {
            name
            avatar {
              medium
            }
          }
        }
      }
    }
  `;

  try {
    const data = await fetchAniListGraphQL(query, { mediaId });
    const rawThreads = data?.threads?.threads || [];
    const rawReviews = data?.reviews?.reviews || [];

    const threadComments: AniListComment[] = rawThreads.map((t: any) => {
      let cleanText = (t.body || '')
        .replace(/\[img\d*%\([^)]+\)\]\([^)]+\)/g, '')
        .replace(/!\[.*?\]\(.*?\)/g, '')
        .replace(/<[^>]*>/g, '')
        .replace(/https?:\/\/\S+/g, '')
        .trim();

      return {
        id: t.id,
        title: t.title,
        text: cleanText.slice(0, 220) || t.title,
        user: {
          name: t.user?.name || 'Anime Fan',
          avatar: t.user?.avatar?.medium
        },
        createdAt: t.createdAt,
        replyCount: t.replyCount,
        type: 'thread' as const
      };
    });

    const reviewComments: AniListComment[] = rawReviews.map((r: any) => {
      return {
        id: r.id,
        title: r.summary,
        text: (r.body || '').replace(/<[^>]*>/g, '').slice(0, 220),
        user: {
          name: r.user?.name || 'Reviewer',
          avatar: r.user?.avatar?.medium
        },
        createdAt: r.createdAt,
        rating: r.rating,
        type: 'review' as const
      };
    });

    const all = [...threadComments, ...reviewComments];
    setCache(cacheKey, all);
    return all;
  } catch (err) {
    console.error(`Failed to fetch comments for anime ${mediaId}:`, err);
    return [];
  }
}
