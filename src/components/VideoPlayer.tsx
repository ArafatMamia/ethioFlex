import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import {
  FullscreenIcon,
  MuteIcon,
  PauseIcon,
  PlayIcon,
  VolumeIcon,
} from "./Icons";

interface Props {
  src: string;
  poster: string;
  title: string;
  note: string;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  if (mins >= 60) {
    const hours = Math.floor(mins / 60);
    return `${hours}:${String(mins % 60).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function VideoPlayer({ src, poster, title, note }: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimer = useRef<number | undefined>(undefined);

  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);

  const revealControls = useCallback(() => {
    setControlsVisible(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) setControlsVisible(false);
    }, 2800);
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play().catch(() => undefined);
    } else {
      video.pause();
    }
    revealControls();
  }, [revealControls]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      const video = videoRef.current;
      if (!video) return;

      switch (event.key) {
        case " ":
        case "k":
          event.preventDefault();
          togglePlay();
          break;
        case "ArrowRight":
          video.currentTime = Math.min(video.duration || 0, video.currentTime + 5);
          revealControls();
          break;
        case "ArrowLeft":
          video.currentTime = Math.max(0, video.currentTime - 5);
          revealControls();
          break;
        case "m":
          setMuted(video.muted ? false : true);
          video.muted = !video.muted;
          revealControls();
          break;
        case "f":
          void toggleFullscreen();
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [togglePlay, revealControls]);

  useEffect(() => {
    const onFullscreenChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  async function toggleFullscreen() {
    const frame = frameRef.current;
    if (!frame) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await frame.requestFullscreen();
    } catch {
      // fullscreen can be blocked by the browser or an embedding frame
    }
  }

  const progress = duration > 0 ? (current / duration) * 100 : 0;
  const bufferedPct = duration > 0 ? Math.min(100, (buffered / duration) * 100) : 0;

  return (
    <div
      className={`player${controlsVisible ? " show-controls" : ""}`}
      ref={frameRef}
      onPointerMove={revealControls}
      onPointerDown={revealControls}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        playsInline
        preload="metadata"
        onClick={togglePlay}
        onPlay={() => {
          setPlaying(true);
          revealControls();
        }}
        onPause={() => {
          setPlaying(false);
          setControlsVisible(true);
        }}
        onEnded={() => {
          setPlaying(false);
          setControlsVisible(true);
        }}
        onTimeUpdate={(event) => {
          const video = event.currentTarget;
          setCurrent(video.currentTime);
          if (video.buffered.length > 0) setBuffered(video.buffered.end(video.buffered.length - 1));
        }}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onVolumeChange={(event) => {
          setVolume(event.currentTarget.volume);
          setMuted(event.currentTarget.muted);
        }}
      />

      <div className="player-topline">
        <span className="player-title">{title}</span>
        <span className="player-demo" title={note}>
          Demo stream
        </span>
      </div>

      {!playing ? (
        <button type="button" className="player-bigplay" onClick={togglePlay} aria-label={`Play ${title}`}>
          <PlayIcon size={34} />
        </button>
      ) : null}

      <div className="player-controls" onClick={(event) => event.stopPropagation()}>
        <input
          className="seek"
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={current}
          aria-label="Seek"
          style={{ "--progress": `${progress}%`, "--buffered": `${bufferedPct}%` } as CSSProperties}
          onChange={(event) => {
            const video = videoRef.current;
            const next = Number(event.target.value);
            if (video) video.currentTime = next;
            setCurrent(next);
          }}
        />

        <div className="player-row">
          <button type="button" className="player-btn" onClick={togglePlay} aria-label={playing ? "Pause" : "Play"}>
            {playing ? <PauseIcon size={22} /> : <PlayIcon size={22} />}
          </button>
          <span className="player-time">
            {formatTime(current)} <em>/</em> {formatTime(duration)}
          </span>

          <div className="player-volume">
            <button
              type="button"
              className="player-btn"
              aria-label={muted ? "Unmute" : "Mute"}
              onClick={() => {
                const video = videoRef.current;
                if (!video) return;
                video.muted = !video.muted;
                if (!video.muted && video.volume === 0) video.volume = 0.8;
              }}
            >
              {muted || volume === 0 ? <MuteIcon size={21} /> : <VolumeIcon size={21} />}
            </button>
            <input
              className="volume"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              aria-label="Volume"
              onChange={(event) => {
                const video = videoRef.current;
                const next = Number(event.target.value);
                if (!video) return;
                video.volume = next;
                video.muted = next === 0;
                setVolume(next);
              }}
            />
          </div>

          <span className="player-spacer" />
          <span className="player-source">Source: {note}</span>
          <button
            type="button"
            className="player-btn"
            onClick={() => void toggleFullscreen()}
            aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          >
            <FullscreenIcon size={21} />
          </button>
        </div>
      </div>
    </div>
  );
}
