import express from 'express';
import cors from 'cors';
import {
  HttpClient, startServer, AnilistMeta, MalMeta, KitsuMeta,
  AllmangaProvider, AnimeParadiseProvider, GogoanimeProvider, AnikotoProvider, MegaPlayProvider,
  MangadexProvider, MangapillProvider, WeebcentralProvider
} from 'anime-sdk';
import { getAiringSchedule, getRecentComments, getAnimeComments } from './anilist';

const app = express();
app.use(cors());
app.use(express.json());

const http = new HttpClient({ timeoutMs: 25000 });
const providers = [
  new AllmangaProvider(http), new AnimeParadiseProvider(http),
  new GogoanimeProvider(http), new AnikotoProvider(http), new MegaPlayProvider(http),
  new MangadexProvider(http), new MangapillProvider(http), new WeebcentralProvider(http)
];
const cacheStore = new Map<string, unknown>();
const cache = {
  get: (key: string) => cacheStore.get(key),
  set: (key: string, value: unknown) => { cacheStore.set(key, value); }
};

// Start the anime-sdk HTTP server on internal port 3002
startServer({
  providers,
  metaProviders: [new AnilistMeta(http), new MalMeta(http), new KitsuMeta(http)],
  port: 3002,
  proxy: true,
  proxyAllowedHosts: [
    'animeparadise.moe', 'allanime.day', 'mp4upload.com', 'wixstatic.com',
    'megaplay.buzz', 'anikototv.to', 'anikotoapi.site', 'crunchyroll.com',
    'vrv.co', 'googlevideo.com'
  ],
  cache
});

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    const r = await fetch('http://localhost:3002/health');
    res.status(r.status).json(await r.json());
  } catch {
    res.status(503).json({ ok: false, message: 'Anime SDK API is starting or unavailable' });
  }
});

// AniList Airing Schedule API
app.get('/api/anilist/schedule', async (req, res) => {
  try {
    const start = req.query.start ? Number(req.query.start) : undefined;
    const end = req.query.end ? Number(req.query.end) : undefined;
    const items = await getAiringSchedule(start, end);
    res.json(items);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch AniList schedule', detail: String(e) });
  }
});

// AniList Comments & Community Discussions API
app.get('/api/anilist/comments', async (req, res) => {
  try {
    const mediaId = req.query.mediaId ? Number(req.query.mediaId) : undefined;
    if (mediaId) {
      const comments = await getAnimeComments(mediaId);
      res.json(comments);
    } else {
      const perPage = req.query.perPage ? Number(req.query.perPage) : 10;
      const comments = await getRecentComments(perPage);
      res.json(comments);
    }
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch AniList comments', detail: String(e) });
  }
});

// Proxy stream requests (e.g. /proxy?url=...)
app.all(['/proxy', '/proxy/*'], async (req, res) => {
  try {
    const target = new URL(req.originalUrl, 'http://localhost:3002');
    const upstream = await fetch(target.toString(), {
      headers: {
        ...(req.headers.range ? { range: req.headers.range } : {})
      }
    });

    const headers: Record<string, string> = {};
    upstream.headers.forEach((v, k) => {
      if (k.toLowerCase() !== 'content-encoding') headers[k] = v;
    });

    res.writeHead(upstream.status, headers);
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.end(buf);
  } catch (e) {
    res.status(502).json({ error: 'Proxy error', detail: e instanceof Error ? e.message : String(e) });
  }
});

// Normalized /api/* proxy to internal port 3002
app.all('/api/*', async (req, res) => {
  try {
    // Strip /api prefix
    let subpath = req.originalUrl.replace(/^\/api/, '');
    const urlObj = new URL(subpath, 'http://localhost:3002');

    // Parameter normalization for meta endpoints
    if (urlObj.pathname.startsWith('/meta/')) {
      if (!urlObj.searchParams.get('provider')) {
        urlObj.searchParams.set('provider', 'anilist');
      }

      // /meta/browse normalization
      if (urlObj.pathname === '/meta/browse') {
        const type = urlObj.searchParams.get('type');
        const kind = urlObj.searchParams.get('kind');
        if (!kind && type) {
          const kindMap: Record<string, string> = {
            trending: 'trending',
            popular: 'popular',
            top: 'top',
            upcoming: 'seasonal',
            seasonal: 'seasonal',
            airing: 'trending'
          };
          urlObj.searchParams.set('kind', kindMap[type.toLowerCase()] || 'trending');
          urlObj.searchParams.delete('type');
        }
      }

      // /meta/info normalization
      if (urlObj.pathname === '/meta/info') {
        const mediaId = urlObj.searchParams.get('mediaId');
        if (mediaId && !urlObj.searchParams.get('id')) {
          const formattedId = mediaId.includes(':') ? mediaId : `anilist:${mediaId}`;
          urlObj.searchParams.set('id', formattedId);
          urlObj.searchParams.delete('mediaId');
        } else if (urlObj.searchParams.get('id')) {
          const idVal = urlObj.searchParams.get('id')!;
          if (!idVal.includes(':')) {
            urlObj.searchParams.set('id', `anilist:${idVal}`);
          }
        }
      }

      // /meta/content normalization
      if (urlObj.pathname === '/meta/content') {
        const mediaId = urlObj.searchParams.get('mediaId');
        if (mediaId && !urlObj.searchParams.get('id')) {
          const formattedId = mediaId.includes(':') ? mediaId : `anilist:${mediaId}`;
          urlObj.searchParams.set('id', formattedId);
          urlObj.searchParams.delete('mediaId');
        }
        if (!urlObj.searchParams.get('contentProvider')) {
          const prov = urlObj.searchParams.get('provider') || 'allmanga';
          urlObj.searchParams.set('contentProvider', prov === 'anilist' ? 'allmanga' : prov);
          urlObj.searchParams.set('provider', 'anilist');
        }
      }

      // /meta/stream normalization
      if (urlObj.pathname === '/meta/stream') {
        const mediaId = urlObj.searchParams.get('mediaId');
        if (mediaId && !urlObj.searchParams.get('id')) {
          const formattedId = mediaId.includes(':') ? mediaId : `anilist:${mediaId}`;
          urlObj.searchParams.set('id', formattedId);
          urlObj.searchParams.delete('mediaId');
        }
        if (!urlObj.searchParams.get('contentProvider')) {
          const prov = urlObj.searchParams.get('provider') || 'allmanga';
          urlObj.searchParams.set('contentProvider', prov === 'anilist' ? 'allmanga' : prov);
          urlObj.searchParams.set('provider', 'anilist');
        }
      }
    }

    const upstream = await fetch(urlObj.toString(), {
      headers: {
        accept: 'application/json, */*'
      }
    });

    const contentType = upstream.headers.get('content-type') || 'application/json';
    const isJson = contentType.includes('json');

    if (isJson) {
      const text = await upstream.text();
      res.status(upstream.status).type(contentType).send(text);
    } else {
      const buf = Buffer.from(await upstream.arrayBuffer());
      res.status(upstream.status).type(contentType).send(buf);
    }
  } catch (e) {
    res.status(502).json({
      error: 'Anime source unavailable',
      detail: e instanceof Error ? e.message : 'Unknown error'
    });
  }
});

const port = Number(process.env.PORT || 3001);
app.listen(port, () => console.log(`Yoututsu web API running at http://localhost:${port}`));
