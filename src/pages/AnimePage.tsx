import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  fetchAnimeDetails, fetchEpisodes, fetchAniListComments, getTitle, getCover, getBanner,
  getScore, getEpisodeCount, cleanId, type AnimeMedia, type Episode, type AniListComment
} from '../lib/api';
import { Play, Bookmark, Star, Calendar, Clock, Tv, MessageSquare } from 'lucide-react';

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

export default function AnimePage() {
  const { id } = useParams<{ id: string }>();
  const [anime, setAnime] = useState<AnimeMedia | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [comments, setComments] = useState<AniListComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [epLoading, setEpLoading] = useState(true);
  const [activeProvider, setActiveProvider] = useState('allmanga');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setEpLoading(true);
    fetchAnimeDetails(id).then((d) => {
      setAnime(d);
      setLoading(false);
    });
    fetchEpisodes(id, activeProvider).then((eps) => {
      setEpisodes(eps);
      setEpLoading(false);
    });
    fetchAniListComments(id, 8).then(setComments);
  }, [id, activeProvider]);

  if (loading || !anime) {
    return (
      <div className="detail-loading">
        <div className="detail-skeleton-banner" />
        <div className="detail-skeleton-info" />
      </div>
    );
  }

  const banner = getBanner(anime);
  const title = getTitle(anime);
  const score = getScore(anime);
  const epCount = getEpisodeCount(anime);
  const idStr = cleanId(anime.id);
  const desc = (anime.description || '').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]*>/g, '');

  return (
    <div className="anime-detail-page">
      {/* Banner */}
      <div className="detail-banner" style={{ backgroundImage: `url(${banner})` }}>
        <div className="detail-banner-overlay" />
      </div>

      {/* Info section */}
      <div className="detail-info-section">
        <div className="detail-poster">
          <img src={getCover(anime)} alt={title} />
        </div>
        <div className="detail-info">
          <h1 className="detail-title">{title}</h1>
          {anime.title?.romaji && anime.title.romaji !== title && (
            <p className="detail-alt-title">{anime.title.romaji}</p>
          )}
          <div className="detail-meta-row">
            {score && (
              <span className="detail-score">
                <Star size={14} fill="currentColor" /> {score}
              </span>
            )}
            {anime.format && <span className="detail-badge">{anime.format}</span>}
            {anime.status && <span className="detail-badge">{anime.status}</span>}
            {epCount && <span><Tv size={13} /> {epCount} Episodes</span>}
            {anime.durationMinutes && <span><Clock size={13} /> {anime.durationMinutes} min</span>}
            {(anime.year || anime.seasonYear) && (
              <span><Calendar size={13} /> {anime.season || ''} {anime.year || anime.seasonYear}</span>
            )}
          </div>
          <div className="detail-genres">
            {anime.genres?.map((g) => (
              <span key={g} className="genre-tag">{g}</span>
            ))}
          </div>
          <p className="detail-description">{desc || 'Explore this anime on Yoututsu.'}</p>
          {Array.isArray(anime.studios) && anime.studios.length > 0 && (
            <p className="detail-studio">Studio: <strong>{anime.studios.join(', ')}</strong></p>
          )}
          <div className="detail-actions">
            <Link to={`/watch/${idStr}?ep=1&provider=${activeProvider}`} className="btn-primary">
              <Play size={16} fill="currentColor" /> Watch Episode 1
            </Link>
            <button
              className={`btn-secondary ${saved ? 'active' : ''}`}
              onClick={() => setSaved(!saved)}
            >
              <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
              {saved ? 'In Watchlist' : 'Add to Watchlist'}
            </button>
          </div>
        </div>
      </div>

      {/* Episodes Section */}
      <div className="episodes-section">
        <div className="episodes-header">
          <h2>Episodes</h2>
          <div className="provider-select">
            <label>Server:</label>
            <select
              value={activeProvider}
              onChange={(e) => setActiveProvider(e.target.value)}
            >
              <option value="allmanga">Server 1 (Fast)</option>
              <option value="gogoanime">Server 2 (HD)</option>
              <option value="animeparadise">Server 3</option>
              <option value="anikoto">Server 4</option>
              <option value="megaplay">Server 5</option>
            </select>
          </div>
        </div>
        <div className="episodes-grid">
          {epLoading ? (
            Array.from({ length: 12 }, (_, i) => (
              <div key={i} className="episode-skeleton" />
            ))
          ) : episodes.length > 0 ? (
            episodes.map((ep, idx) => (
              <Link
                key={ep.id || idx}
                to={`/watch/${idStr}?ep=${ep.number || idx + 1}&provider=${activeProvider}`}
                className="episode-item"
              >
                {ep.thumbnail && (
                  <img src={ep.thumbnail} alt="" className="episode-thumb" />
                )}
                <span className="episode-number">{ep.number || idx + 1}</span>
                <span className="episode-title">{ep.title || `Episode ${ep.number || idx + 1}`}</span>
                <Play size={14} />
              </Link>
            ))
          ) : (
            <div className="episodes-empty">
              <p>No episodes found. Try a different server above.</p>
            </div>
          )}
        </div>
      </div>

      {/* Community Comments & Reviews */}
      <div className="episodes-section" style={{ paddingTop: 0 }}>
        <div className="episodes-header">
          <h2><MessageSquare size={18} /> Community Discussions & Reviews</h2>
        </div>
        <div className="anime-comments-grid">
          {comments.length === 0 ? (
            <div className="episodes-empty">
              <p>No community discussions found for this title yet.</p>
            </div>
          ) : (
            comments.map((c) => (
              <div key={c.id} className="anime-comment-card">
                <div className="anime-comment-header">
                  <div className="anime-comment-user">
                    {c.user.avatar ? (
                      <img src={c.user.avatar} alt="" className="rc-avatar-img" />
                    ) : (
                      <div className="rc-avatar">{c.user.name[0]?.toUpperCase() || 'U'}</div>
                    )}
                    <span className="anime-comment-name">{c.user.name}</span>
                  </div>
                  <div className="anime-comment-meta">
                    {c.rating && <span className="anime-comment-rating">★ {c.rating}/100</span>}
                    <span className="rc-time">{formatCommentDate(c.createdAt)}</span>
                  </div>
                </div>
                {c.title && <h4 className="anime-comment-title">{c.title}</h4>}
                <p className="anime-comment-body">{c.text}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
