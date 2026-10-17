import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import AnimeCard from './AnimeCard';
import type { AnilistMedia } from '../lib/api';

interface Props {
  title: string;
  items: AnilistMedia[];
  linkTo?: string;
  loading?: boolean;
}

export default function HorizontalRow({ title, items, linkTo, loading }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (!trackRef.current) return;
    const w = trackRef.current.offsetWidth;
    trackRef.current.scrollBy({ left: dir === 'left' ? -w * 0.8 : w * 0.8, behavior: 'smooth' });
  };

  return (
    <div className="home-section">
      <div className="section-header">
        <h2>{title}</h2>
        {linkTo && (
          <Link to={linkTo} className="section-header-arrow">→</Link>
        )}
      </div>
      <div className="h-carousel">
        <button className="carousel-arrow left" onClick={() => scroll('left')}>
          <ChevronLeft size={18} />
        </button>
        <div className="h-carousel-track" ref={trackRef}>
          {loading
            ? Array.from({ length: 8 }, (_, i) => (
                <div className="anime-card-skeleton" key={i} />
              ))
            : items.map((item, i) => (
                <AnimeCard key={item.id} anime={item} index={i} />
              ))}
        </div>
        <button className="carousel-arrow right" onClick={() => scroll('right')}>
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
