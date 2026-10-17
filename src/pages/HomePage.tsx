import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchTrending, fetchPopular, fetchMovies, fetchSeasonal,
  fetchTopRated, fetchByGenre, fetchAniListSchedule, fetchAniListComments,
  cleanId, type AnimeMedia, type AniListAiringItem, type AniListComment, getTitle, getCover
} from '../lib/api';
import HeroCarousel from '../components/HeroCarousel';
import HorizontalRow from '../components/HorizontalRow';
import GenreBar from '../components/GenreBar';
import AnimeCard from '../components/AnimeCard';
import { Flame, TrendingUp, Star, MessageSquare } from 'lucide-react';

const SCHEDULE_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function formatTimeAgo(epochSecs: number): string {
  const diffSec = Math.max(1, Math.floor(Date.now() / 1000 - epochSecs));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}d ago`;
}

function formatAiringTime(epochSecs: number): string {
  const d = new Date(epochSecs * 1000);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function HomePage() {
  const [trending, setTrending] = useState<AnimeMedia[]>([]);
  const [popular, setPopular] = useState<AnimeMedia[]>([]);
  const [movies, setMovies] = useState<AnimeMedia[]>([]);
  const [seasonal, setSeasonal] = useState<AnimeMedia[]>([]);
  const [topRated, setTopRated] = useState<AnimeMedia[]>([]);
  const [romance, setRomance] = useState<AnimeMedia[]>([]);
  const [scheduleItems, setScheduleItems] = useState<AniListAiringItem[]>([]);
  const [comments, setComments] = useState<AniListComment[]>([]);
  const [activeTab, setActiveTab] = useState<'popular' | 'season' | 'top'>('popular');
  const [activeDay, setActiveDay] = useState(new Date().getDay());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [t, p, m, s, tr, r, sched, comms] = await Promise.allSettled([
        fetchTrending(1, 20),
        fetchPopular(1, 20),
        fetchMovies(1, 12),
        fetchSeasonal(1, 20),
        fetchTopRated(1, 12),
        fetchByGenre('Romance', 1, 12),
        fetchAniListSchedule(),
        fetchAniListComments(undefined, 8)
      ]);
      if (t.status === 'fulfilled') setTrending(t.value);
      if (p.status === 'fulfilled') setPopular(p.value);
      if (m.status === 'fulfilled') setMovies(m.value);
      if (s.status === 'fulfilled') setSeasonal(s.value);
      if (tr.status === 'fulfilled') setTopRated(tr.value);
      if (r.status === 'fulfilled') setRomance(r.value);
      if (sched.status === 'fulfilled') setScheduleItems(sched.value);
      if (comms.status === 'fulfilled') setComments(comms.value);
      setLoading(false);
    })();
  }, []);

  const gridItems = activeTab === 'popular' ? popular : activeTab === 'top' ? topRated : seasonal;

  // Filter schedule by selected day of week
  const daySchedule = scheduleItems.filter((item) => {
    return new Date(item.airingAt * 1000).getDay() === activeDay;
  });

  return (
    <>
      <HeroCarousel items={trending} />

      <HorizontalRow
        title="Trending Now"
        items={trending}
        linkTo="/browse"
        loading={loading}
      />

      <GenreBar />

      <HorizontalRow
        title="Popular Movies"
        items={movies}
        linkTo="/movies"
        loading={loading}
      />

      {/* Grid section with Tabs & Sidebar */}
      <div className="home-grid-layout">
        <div className="home-grid-main">
          <div className="season-tabs">
            <button
              className={`season-tab-btn ${activeTab === 'popular' ? 'active' : ''}`}
              onClick={() => setActiveTab('popular')}
            >
              <Flame size={14} /> All Time Popular
            </button>
            <button
              className={`season-tab-btn ${activeTab === 'season' ? 'active' : ''}`}
              onClick={() => setActiveTab('season')}
            >
              <TrendingUp size={15} /> This Season
            </button>
            <button
              className={`season-tab-btn ${activeTab === 'top' ? 'active' : ''}`}
              onClick={() => setActiveTab('top')}
            >
              <Star size={14} /> Top Rated
            </button>
          </div>
          <div className="anime-grid">
            {loading
              ? Array.from({ length: 12 }, (_, i) => <div key={i} className="anime-card-skeleton" />)
              : gridItems.slice(0, 12).map((item, i) => (
                  <AnimeCard key={item.id} anime={item} index={i} />
                ))}
          </div>
        </div>

        <div className="home-grid-sidebar">
          {/* Recent Community Comments widget */}
          <div className="recent-comments-widget">
            <div className="widget-header">
              <h3><MessageSquare size={15} /> Recent Comments</h3>
            </div>
            <div className="rc-list">
              {comments.length === 0 ? (
                <div className="sw-empty">Loading community thoughts...</div>
              ) : (
                comments.slice(0, 6).map((c) => {
                  const mediaId = c.animeId ? cleanId(c.animeId) : '';
                  return (
                    <div key={c.id} className="rc-card">
                      <div className="rc-header">
                        {mediaId ? (
                          <Link to={`/anime/${mediaId}`} className="rc-anime">
                            {c.animeTitle}
                          </Link>
                        ) : (
                          <span className="rc-anime">{c.animeTitle}</span>
                        )}
                        {c.episode ? (
                          <span className="rc-ep">Ep {c.episode}</span>
                        ) : (
                          c.replyCount ? <span className="rc-counts">💬 {c.replyCount}</span> : null
                        )}
                      </div>
                      <p className="rc-text">{c.text}</p>
                      <div className="rc-footer">
                        {c.user.avatar ? (
                          <img src={c.user.avatar} alt="" className="rc-avatar-img" />
                        ) : (
                          <div className="rc-avatar">{c.user.name[0]?.toUpperCase() || 'A'}</div>
                        )}
                        <span className="rc-username">{c.user.name}</span>
                        <span className="rc-time">{formatTimeAgo(c.createdAt)}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Airing Schedule widget */}
          <div className="sw-widget">
            <div className="sw-header">
              <span className="sw-title">Estimated Schedule</span>
              <Link to="/schedule" className="sw-arrow" aria-label="View full schedule">→</Link>
            </div>
            <div className="sw-day-tabs">
              {SCHEDULE_DAYS.map((d, i) => (
                <button
                  key={d}
                  className={`sw-day-tab ${i === activeDay ? 'active' : ''}`}
                  onClick={() => setActiveDay(i)}
                >
                  {d}
                </button>
              ))}
            </div>
            <div className="sw-list">
              {daySchedule.length === 0 ? (
                <p className="sw-empty">No shows scheduled for {SCHEDULE_DAYS[activeDay]}.</p>
              ) : (
                daySchedule.slice(0, 6).map((item) => {
                  const title = item.media.title.english || item.media.title.userPreferred || item.media.title.romaji || 'Anime';
                  const cover = item.media.coverImage?.medium || item.media.coverImage?.large || '';
                  const idStr = cleanId(item.media.id);
                  return (
                    <Link key={item.id} to={`/anime/${idStr}`} className="sw-item">
                      {cover ? (
                        <img src={cover} alt="" className="sw-item-img" />
                      ) : (
                        <div className="sw-item-placeholder" />
                      )}
                      <div className="sw-item-info">
                        <span className="sw-item-title">{title}</span>
                        <div className="sw-item-meta">
                          <span className="sw-item-ep">Ep {item.episode}</span>
                          <span className="sw-item-time">{formatAiringTime(item.airingAt)}</span>
                        </div>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      <HorizontalRow
        title="Romance"
        items={romance}
        loading={loading}
      />

      <HorizontalRow
        title="Yet to Arrive"
        items={seasonal.slice(6, 18)}
        loading={loading}
      />
    </>
  );
}
