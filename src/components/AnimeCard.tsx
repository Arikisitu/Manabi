import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';
import { getTitle, getCover, getScore, getEpisodeCount, cleanId, type AnimeMedia } from '../lib/api';

interface Props {
  anime: AnimeMedia;
  index?: number;
  showRank?: boolean;
}

export default function AnimeCard({ anime, index = 0, showRank }: Props) {
  const cover = getCover(anime);
  const title = getTitle(anime);
  const score = getScore(anime);
  const epCount = getEpisodeCount(anime);
  const idStr = cleanId(anime.id);

  return (
    <Link
      to={`/anime/${idStr}`}
      className="anime-card"
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
    >
      <div className="anime-card-cover">
        {cover ? (
          <img src={cover} alt={title} loading="lazy" />
        ) : (
          <div className="anime-card-placeholder" />
        )}
        <div className="anime-card-overlay">
          <span className="anime-card-play">
            <Play size={18} fill="currentColor" />
          </span>
        </div>
        {score && (
          <span className="anime-card-score">★ {score}</span>
        )}
        {showRank && index !== undefined && (
          <span className="anime-card-rank">#{index + 1}</span>
        )}
        {epCount ? (
          <span className="anime-card-eps">
            {anime.format === 'MOVIE' ? 'Movie' : `${epCount} EP`}
          </span>
        ) : anime.format ? (
          <span className="anime-card-eps">{anime.format}</span>
        ) : null}
      </div>
      <div className="anime-card-info">
        <h3 className="anime-card-title">{title}</h3>
        <div className="anime-card-sub">
          {anime.genres?.slice(0, 2).join(' • ') || anime.format || 'Anime'}
        </div>
      </div>
    </Link>
  );
}
