import { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import {
  fetchAnimeDetails, fetchStream, fetchEpisodes, fetchAniListComments,
  getTitle, getBanner, cleanId, type AnimeMedia, type Episode,
  type StreamInfo, type AniListComment
} from '../lib/api';
import VideoPlayer from '../components/VideoPlayer';
import { ChevronLeft, ChevronRight, List, MessageSquare } from 'lucide-react';

function formatCommentDate(epochSecs: number): string {
  const diffSec = Math.max(1, Math.floor(Date.now() / 1000 - epochSecs));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}d ago`;
}

export default function WatchPage() {
  const { id } = useParams<{ id: string }>();
  const [params, setParams] = useSearchParams();
  const epNum = Number(params.get('ep') || 1);
  const provider = params.get('provider') || 'allmanga';
  const language = params.get('lang') || 'sub';

  const [anime, setAnime] = useState<AnimeMedia | null>(null);
  const [stream, setStream] = useState<StreamInfo | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [comments, setComments] = useState<AniListComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetchAnimeDetails(id).then(setAnime);
    fetchEpisodes(id, provider).then(setEpisodes);
    fetchAniListComments(id, 6).then(setComments);
  }, [id, provider]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchStream(id, epNum, provider, language).then((s) => {
      setStream(s);
      setLoading(false);
    });
  }, [id, epNum, provider, language]);

  const streamUrl = stream?.streams?.[0]?.sourceUrl || '';
  const isHLS = stream?.streams?.[0]?.isHLS ?? true;
  const subtitles = stream?.subtitles || [];
  const title = anime ? getTitle(anime) : 'Loading...';
  const idStr = anime ? cleanId(anime.id) : (id || '');
  const totalEps = episodes.length || anime?.episodeCount || anime?.episodes || 0;

  const gotoEp = (ep: number) => {
    const p = new URLSearchParams(params);
    p.set('ep', String(ep));
    setParams(p);
  };

  return (
    <div className="watch-page">
      <div className="watch-header">
        <Link to={`/anime/${idStr}`} className="watch-back">← Back</Link>
        <div className="watch-title-bar">
          <h1>{title}</h1>
          <span className="watch-ep-label">Episode {epNum}</span>
        </div>
        <div className="watch-controls">
          <select
            value={language}
            onChange={(e) => {
              const p = new URLSearchParams(params);
              p.set('lang', e.target.value);
              setParams(p);
            }}
            className="watch-select"
            aria-label="Audio language"
          >
            <option value="sub">Sub (Japanese)</option>
            <option value="dub">Dub (English)</option>
          </select>
          <select
            value={provider}
            onChange={(e) => {
              const p = new URLSearchParams(params);
              p.set('provider', e.target.value);
              setParams(p);
            }}
            className="watch-select"
            aria-label="Server"
          >
            <option value="allmanga">Server 1 (Fast)</option>
            <option value="gogoanime">Server 2 (HD)</option>
            <option value="animeparadise">Server 3</option>
            <option value="anikoto">Server 4</option>
            <option value="megaplay">Server 5</option>
          </select>
          <button
            className="watch-toggle-sidebar"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle episode list"
          >
            <List size={18} />
          </button>
        </div>
      </div>

      <div className="watch-body">
        <div className="watch-player-area">
          {loading ? (
            <div className="watch-loading">
              <div className="watch-loading-spinner" />
              <p>Loading stream...</p>
            </div>
          ) : streamUrl ? (
            <VideoPlayer
              src={streamUrl}
              isHLS={isHLS}
              subtitles={subtitles}
              poster={getBanner(anime)}
            />
          ) : (
            <div className="watch-no-stream">
              <div className="no-stream-card">
                <h3>Source awaiting resolution</h3>
                <p>
                  No direct stream link was returned for Episode {epNum} on this server ({language}).
                </p>
                <div className="no-stream-actions">
                  <button
                    className="btn-primary"
                    onClick={() => {
                      const providers = ['allmanga', 'gogoanime', 'animeparadise', 'anikoto', 'megaplay'];
                      const next = providers[(providers.indexOf(provider) + 1) % providers.length];
                      const p = new URLSearchParams(params);
                      p.set('provider', next);
                      setParams(p);
                    }}
                  >
                    Try next server
                  </button>
                  <button
                    className="btn-secondary"
                    onClick={() => {
                      const nextLang = language === 'sub' ? 'dub' : 'sub';
                      const p = new URLSearchParams(params);
                      p.set('lang', nextLang);
                      setParams(p);
                    }}
                  >
                    Switch to {language === 'sub' ? 'Dub' : 'Sub'}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="watch-ep-nav">
            <button
              className="btn-secondary"
              disabled={epNum <= 1}
              onClick={() => gotoEp(epNum - 1)}
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <span className="watch-ep-counter">
              Episode {epNum} {totalEps > 0 ? `of ${totalEps}` : ''}
            </span>
            <button
              className="btn-secondary"
              disabled={totalEps > 0 && epNum >= totalEps}
              onClick={() => gotoEp(epNum + 1)}
            >
              Next <ChevronRight size={16} />
            </button>
          </div>

          {/* Community Comments & Episode Reactions */}
          <div className="watch-comments-panel">
            <div className="widget-header">
              <h3><MessageSquare size={16} /> Community Discussions & Reactions</h3>
            </div>
            <div className="watch-comments-list">
              {comments.length === 0 ? (
                <div className="watch-no-comments">No community posts found for this title.</div>
              ) : (
                comments.map((c) => (
                  <div key={c.id} className="watch-comment-item">
                    <div className="watch-comment-avatar">
                      {c.user.avatar ? (
                        <img src={c.user.avatar} alt="" className="rc-avatar-img" />
                      ) : (
                        <div className="rc-avatar">{c.user.name[0]?.toUpperCase() || 'U'}</div>
                      )}
                    </div>
                    <div className="watch-comment-content">
                      <div className="watch-comment-header">
                        <span className="rc-username">{c.user.name}</span>
                        {c.rating && <span className="anime-comment-rating">★ {c.rating}/100</span>}
                        <span className="rc-time">{formatCommentDate(c.createdAt)}</span>
                      </div>
                      {c.title && <div className="watch-comment-title">{c.title}</div>}
                      <p className="watch-comment-text">{c.text}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {sidebarOpen && (
          <div className="watch-episodes-sidebar">
            <h3>Episodes ({totalEps || 'List'})</h3>
            <div className="watch-ep-list">
              {episodes.length > 0 ? (
                episodes.map((ep, idx) => {
                  const num = ep.number || idx + 1;
                  return (
                    <button
                      key={ep.id || idx}
                      className={`watch-ep-item ${num === epNum ? 'active' : ''}`}
                      onClick={() => gotoEp(num)}
                    >
                      <span className="ep-num">{num}</span>
                      <span className="ep-title">{ep.title || `Episode ${num}`}</span>
                    </button>
                  );
                })
              ) : (
                Array.from({ length: totalEps || 12 }, (_, i) => (
                  <button
                    key={i}
                    className={`watch-ep-item ${i + 1 === epNum ? 'active' : ''}`}
                    onClick={() => gotoEp(i + 1)}
                  >
                    <span className="ep-num">{i + 1}</span>
                    <span className="ep-title">Episode {i + 1}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
