import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Play, Info, ChevronLeft, ChevronRight } from 'lucide-react';
import { getTitle, getBanner, getScore, getEpisodeCount, cleanId, type AnimeMedia } from '../lib/api';

interface Props {
  items: AnimeMedia[];
}

export default function HeroCarousel({ items }: Props) {
  const [current, setCurrent] = useState(0);
  const slides = items.slice(0, 6);

  const next = useCallback(() => {
    setCurrent((c) => (c + 1) % slides.length);
  }, [slides.length]);

  const prev = useCallback(() => {
    setCurrent((c) => (c - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (!slides.length) return;
    const timer = setInterval(next, 7000);
    return () => clearInterval(timer);
  }, [next, slides.length]);

  if (!slides.length) return <div className="hero-banner-skeleton" />;

  const anime = slides[current];
  const bg = getBanner(anime);
  const title = getTitle(anime);
  const score = getScore(anime);
  const epCount = getEpisodeCount(anime);
  const idStr = cleanId(anime.id);

  return (
    <div className="hero-banner">
      <div
        className="hero-bg"
        style={{ backgroundImage: `url(${bg})` }}
      />
      <div className="hero-gradient" />
      <div className="hero-content">
        <div className="hero-info">
          <span className="hero-badge">#{current + 1} Trending</span>
          <h1 className="hero-title">{title}</h1>
          <div className="hero-meta">
            {score && <span className="hero-score">★ {score}</span>}
            {(anime.year || anime.seasonYear) && <span>{anime.year || anime.seasonYear}</span>}
            {epCount && <span>{epCount} Episodes</span>}
            {anime.genres?.slice(0, 3).map((g) => (
              <span key={g} className="hero-genre-pill">{g}</span>
            ))}
          </div>
          <p
            className="hero-desc"
            dangerouslySetInnerHTML={{
              __html: (anime.description || '').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]*>/g, '').slice(0, 200) + '...'
            }}
          />
          <div className="hero-actions">
            <Link to={`/anime/${idStr}`} className="btn-primary">
              <Play size={16} fill="currentColor" /> Watch Now
            </Link>
            <Link to={`/anime/${idStr}`} className="btn-secondary">
              <Info size={16} /> Details
            </Link>
          </div>
        </div>
      </div>
      <div className="hero-nav">
        <button className="hero-nav-btn" onClick={prev} aria-label="Previous slide"><ChevronLeft size={20} /></button>
        <div className="hero-dots">
          {slides.map((_, i) => (
            <button
              key={i}
              className={`hero-dot ${i === current ? 'active' : ''}`}
              onClick={() => setCurrent(i)}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
        <button className="hero-nav-btn" onClick={next} aria-label="Next slide"><ChevronRight size={20} /></button>
      </div>
    </div>
  );
}
