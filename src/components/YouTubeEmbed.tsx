import { useEffect, useRef, useState } from "react";
import { saveWatchProgress } from "../lib/progress";

interface Player {
  getCurrentTime?: () => number;
  getDuration?: () => number;
  destroy?: () => void;
}

interface YouTubeApi {
  Player: new (
    host: HTMLElement,
    options: {
      videoId: string;
      playerVars: Record<string, string | number>;
      events: {
        onReady?: () => void;
        onStateChange?: (event: { data: number }) => void;
        onError?: () => void;
      };
    }
  ) => Player;
}

declare global {
  interface Window {
    YT?: YouTubeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YouTubeApi> | null = null;

function loadApi(): Promise<YouTubeApi> {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise<YouTubeApi>((resolve, reject) => {
    if (window.YT?.Player) {
      resolve(window.YT);
      return;
    }
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      if (window.YT?.Player) resolve(window.YT);
      else reject(new Error("YouTube player API unavailable"));
    };
    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => reject(new Error("YouTube player API failed to load"));
      document.head.appendChild(script);
    }
  });
  return apiPromise;
}

interface Props {
  videoId: string;
  titleId: string;
  src: string;
  title: string;
}

export function YouTubeEmbed({ videoId, titleId, src, title }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let player: Player | undefined;
    let timer: number | undefined;
    let lastSaved = 0;

    const save = () => {
      try {
        const seconds = player?.getCurrentTime?.();
        const duration = player?.getDuration?.();
        if (typeof seconds !== "number" || typeof duration !== "number" || duration <= 0) return;
        if (Math.abs(seconds - lastSaved) < 4) return;
        lastSaved = seconds;
        saveWatchProgress(titleId, seconds, duration);
      } catch {
        // The API is not ready yet.
      }
    };

    loadApi()
      .then((YT) => {
        if (cancelled || !hostRef.current) return;
        player = new YT.Player(hostRef.current, {
          videoId,
          playerVars: {
            rel: 0,
            modestbranding: 1,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: save,
            onStateChange: (event) => {
              if (event.data === 1) {
                if (timer === undefined) timer = window.setInterval(save, 5000);
              } else {
                save();
                if (timer !== undefined) {
                  window.clearInterval(timer);
                  timer = undefined;
                }
              }
            },
            onError: () => setFailed(true),
          },
        });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearInterval(timer);
      try {
        player?.destroy?.();
      } catch {
        // Player may already be gone after a failed mount.
      }
    };
  }, [videoId, titleId]);

  if (failed) {
    return (
      <iframe
        src={src}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    );
  }

  return <div className="yt-embed-host" ref={hostRef} />;
}
