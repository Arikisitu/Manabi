import { useState, useEffect } from 'react';
import { fetchAniListSchedule, cleanId, type AniListAiringItem } from '../lib/api';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Star, Play } from 'lucide-react';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getCountdownText(airingAt: number): string {
  const diffSec = Math.floor(airingAt - Date.now() / 1000);
  if (diffSec <= 0) return 'Aired';
  const hours = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  if (hours > 24) {
    const days = Math.floor(hours / 24);
    return `In ${days}d ${hours % 24}h`;
  }
  if (hours > 0) {
    return `In ${hours}h ${mins}m`;
  }
  return `In ${mins}m`;
}

function getDayDate(dayIndex: number): string {
  const now = new Date();
  const currentDay = now.getDay();
  const distance = dayIndex - currentDay;
  const target = new Date(now.getTime() + distance * 86400000);
  return target.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function SchedulePage() {
  const [scheduleItems, setScheduleItems] = useState<AniListAiringItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeDay, setActiveDay] = useState(new Date().getDay());

  useEffect(() => {
    fetchAniListSchedule()
      .then(setScheduleItems)
      .finally(() => setLoading(false));
  }, []);

  // Filter shows airing on the selected day of the week
  const filtered = scheduleItems.filter((item) => {
    return new Date(item.airingAt * 1000).getDay() === activeDay;
  });

  return (
    <div className="page-container">
      <div className="page-header">
        <h1><Calendar size={24} /> Airing Schedule</h1>
        <p className="page-subtitle">Real-time broadcast and simulcast schedule across the week</p>
      </div>

      <div className="schedule-days">
        {DAYS.map((day, i) => (
          <button
            key={day}
            className={`schedule-day-btn ${i === activeDay ? 'active' : ''}`}
            onClick={() => setActiveDay(i)}
          >
            <span className="schedule-day-name">{day}</span>
            <span className="schedule-day-date">{getDayDate(i)}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="anime-grid">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="anime-card-skeleton" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="schedule-list">
          {filtered.map((item) => {
            const title = item.media.title.english || item.media.title.userPreferred || item.media.title.romaji || 'Anime';
            const cover = item.media.coverImage?.large || item.media.coverImage?.medium || '';
            const idStr = cleanId(item.media.id);
            const timeStr = new Date(item.airingAt * 1000).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            });
            const countdown = getCountdownText(item.airingAt);
            const score = item.media.averageScore ? (item.media.averageScore / 10).toFixed(1) : null;

            return (
              <div key={item.id} className="schedule-item-card">
                <Link to={`/anime/${idStr}`} className="schedule-card-left">
                  <div className="schedule-thumb-wrap">
                    {cover ? (
                      <img src={cover} alt={title} className="schedule-thumb" />
                    ) : (
                      <div className="schedule-thumb-placeholder" />
                    )}
                    <span className="schedule-ep-badge">EP {item.episode}</span>
                  </div>
                </Link>

                <div className="schedule-card-body">
                  <div className="schedule-card-top">
                    <Link to={`/anime/${idStr}`} className="schedule-card-title">
                      {title}
                    </Link>
                    {score && (
                      <span className="schedule-card-score">
                        <Star size={13} fill="currentColor" /> {score}
                      </span>
                    )}
                  </div>

                  <div className="schedule-card-meta">
                    <span className="schedule-card-time">
                      <Clock size={13} /> {timeStr}
                    </span>
                    <span className={`schedule-card-countdown ${countdown === 'Aired' ? 'aired' : ''}`}>
                      {countdown}
                    </span>
                    {item.media.format && (
                      <span className="schedule-card-format">{item.media.format}</span>
                    )}
                    {item.media.genres?.slice(0, 2).map((g) => (
                      <span key={g} className="schedule-card-genre">{g}</span>
                    ))}
                  </div>
                </div>

                <div className="schedule-card-actions">
                  <Link to={`/anime/${idStr}`} className="schedule-watch-btn">
                    <Play size={14} fill="currentColor" /> View Anime
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <Calendar size={40} />
          <h3>No broadcasts scheduled for {DAYS[activeDay]}</h3>
          <p>Select another day of the week to view airing anime</p>
        </div>
      )}
    </div>
  );
}
