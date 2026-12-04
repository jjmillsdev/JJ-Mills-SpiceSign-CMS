import React, { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, Play, Pause, Music, Sparkles } from 'lucide-react';

interface MusicPlayerProps {
  audioUrl?: string | null;
  shopName?: string;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({
  audioUrl = 'https://cdn.freesound.org/previews/518/518428_6142149-lq.mp3',
  shopName = 'JJ Mills',
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [volume, setVolume] = useState<number>(0.35);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const togglePlay = () => {
    setHasInteracted(true);
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
          setIsMuted(false);
        })
        .catch((err) => {
          console.warn('Audio autoplay prevented by browser policy:', err);
        });
    }
  };

  const toggleMute = () => {
    setHasInteracted(true);
    if (isMuted && !isPlaying && audioRef.current) {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
    setIsMuted(!isMuted);
  };

  return (
    <div className="flex items-center gap-2.5 bg-neutral-900/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-amber-500/20 text-neutral-200 shadow-md">
      <audio
        ref={audioRef}
        src={audioUrl || undefined}
        loop
        preload="none"
        onEnded={() => setIsPlaying(false)}
      />

      <div className="flex items-center gap-1.5">
        <button
          onClick={togglePlay}
          className="p-1.5 rounded-full bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 transition-colors focus:outline-none"
          title={isPlaying ? 'Pause Background Pipe Music' : 'Play Background Pipe Music'}
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>

        <button
          onClick={toggleMute}
          className="p-1.5 rounded-full hover:bg-neutral-800 text-neutral-300 hover:text-white transition-colors focus:outline-none"
          title={isMuted ? 'Unmute Background Music' : 'Mute Background Music'}
        >
          {isMuted ? <VolumeX className="w-3.5 h-3.5 text-neutral-400" /> : <Volume2 className="w-3.5 h-3.5 text-amber-400" />}
        </button>
      </div>

      {/* Audio Visualizer Bars */}
      <div className="flex items-center gap-0.5 h-4 px-1">
        {[40, 70, 90, 60, 80, 50].map((height, i) => (
          <div
            key={i}
            className={`w-0.5 rounded-full transition-all duration-300 ${
              isPlaying && !isMuted ? 'bg-amber-400 animate-pulse' : 'bg-neutral-600'
            }`}
            style={{
              height: isPlaying && !isMuted ? `${height}%` : '20%',
              animationDelay: `${i * 120}ms`,
            }}
          />
        ))}
      </div>

      <div className="hidden sm:flex flex-col">
        <span className="text-[11px] font-semibold text-neutral-200 flex items-center gap-1">
          <Music className="w-3 h-3 text-amber-400" /> Pipe Ambient
        </span>
        <span className="text-[9px] text-neutral-400">Phase 2 Audio</span>
      </div>
    </div>
  );
};
