import { Disc3 } from 'lucide-react';
import { getCoverMood } from '../data/initialData';
import './AlbumArt.css';

export function AlbumArt({ moodId = 'emerald', size = 'md', isPlaying = false }) {
  const mood = getCoverMood(moodId);

  return (
    <div
      className={`album-art album-art--${size} ${isPlaying ? 'is-playing' : ''}`}
      style={{
        '--cover-from': mood.from,
        '--cover-via': mood.via,
        '--cover-to': mood.to,
        '--cover-accent': mood.accent,
      }}
      aria-hidden="true"
    >
      <div className="album-art__glow" />
      <div className="album-art__disc">
        <Disc3 className="album-art__icon" />
      </div>
      <div className="album-art__bars">
        <span />
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
