import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';

interface Subtitle {
  url: string;
  lang: string;
  label?: string;
}

interface Props {
  src: string;
  isHLS?: boolean;
  subtitles?: Subtitle[];
  poster?: string;
}

export default function VideoPlayer({ src, isHLS, subtitles, poster }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    setError('');

    if (isHLS && Hls.isSupported()) {
      const hls = new Hls({
        maxBufferLength: 30,
        maxMaxBufferLength: 60,
      });
      hlsRef.current = hls;
      hls.loadSource(src);
      hls.attachMedia(video);
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          setError('Stream playback error. Try another provider or episode.');
        }
      });
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {});
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
      video.play().catch(() => {});
    } else {
      video.src = src;
      video.play().catch(() => {});
    }

    return () => {
      hlsRef.current?.destroy();
      hlsRef.current = null;
    };
  }, [src, isHLS]);

  return (
    <div className="video-player-wrap">
      {error && <div className="video-error">{error}</div>}
      <video
        ref={videoRef}
        className="video-player"
        controls
        playsInline
        poster={poster}
        crossOrigin="anonymous"
      >
        {subtitles?.map((sub, i) => (
          <track
            key={i}
            kind="subtitles"
            src={sub.url}
            srcLang={sub.lang}
            label={sub.label || sub.lang}
            default={i === 0}
          />
        ))}
      </video>
    </div>
  );
}
