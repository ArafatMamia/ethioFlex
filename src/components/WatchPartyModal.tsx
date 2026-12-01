import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import type { Title } from "../data/catalog";
import { displayName, yearLabel } from "../data/catalog";
import {
  CheckIcon,
  CloseIcon,
  ExternalIcon,
  GlobeIcon,
  PlayIcon,
  SendIcon,
  ShareIcon,
} from "./Icons";

interface Props {
  title: Title;
  open: boolean;
  onClose: () => void;
  /** `dock` renders the chat alone, beside the running player, with no overlay. */
  variant?: "modal" | "dock";
}

interface ChatMessage {
  id: string;
  authorId: string;
  author: string;
  text: string;
  at: number;
}

interface Presence {
  name: string;
  seen: number;
}

const randomId = () => Math.random().toString(36).slice(2, 10);

const guestName = () => {
  try {
    const stored = sessionStorage.getItem("ethioflix:guest-name");
    if (stored) return stored;
    const name = `Guest ${Math.floor(100 + Math.random() * 900)}`;
    sessionStorage.setItem("ethioflix:guest-name", name);
    return name;
  } catch {
    return `Guest ${Math.floor(100 + Math.random() * 900)}`;
  }
};

const clock = (value: number) =>
  new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export function WatchPartyModal({ title, open, onClose, variant = "modal" }: Props) {
  const dock = variant === "dock";
  const location = useLocation();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [peers, setPeers] = useState<Record<string, Presence>>({});
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);

  const myId = useRef(randomId());
  const myName = useMemo(guestName, []);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const firstPathRef = useRef(location.pathname);

  useEffect(() => {
    if (firstPathRef.current === location.pathname) return;
    firstPathRef.current = location.pathname;
    if (open) onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, open, onClose]);
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const peersRef = useRef<Record<string, Presence>>({});
  const seenMessageIds = useRef<Set<string>>(new Set());

  const externalUrl = title.playback.externalUrl ?? title.playback.url;
  const canEmbed = title.playback.mode === "embed" && title.capabilities.embedding;
  const here = 1 + Object.keys(peers).length;
  const filmUrl = `${window.location.origin}/title/${title.id}`;
  const shareText = `Watch ${displayName(title)} free on EthioFlex`;
  const telegram = `https://t.me/share/url?url=${encodeURIComponent(filmUrl)}&text=${encodeURIComponent(shareText)}`;
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`${shareText} — ${filmUrl}`)}`;

  useEffect(() => {
    // Docked, the page stays usable: no focus trap, no scroll lock, no Escape handler.
    if (!open || dock) return;
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose, dock]);

  useEffect(() => {
    if (!open) return;

    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel(`ethioflix-party-${title.id}`);
    } catch {
      channel = null;
    }

    const addPeer = (id: string, name: string) => {
      if (id === myId.current) return;
      const next = { ...peersRef.current, [id]: { name, seen: Date.now() } };
      peersRef.current = next;
      setPeers(next);
    };

    const removePeer = (id: string) => {
      const next = { ...peersRef.current };
      delete next[id];
      peersRef.current = next;
      setPeers(next);
    };

    const appendMessage = (message: ChatMessage) => {
      if (seenMessageIds.current.has(message.id)) return;
      const duplicate = messages.some((entry) => entry.id === message.id);
      if (duplicate) return;
      seenMessageIds.current.add(message.id);
      setMessages((current) => [...current.slice(-99), message]);
    };

    if (channel) {
      channelRef.current = channel;
      channel.onmessage = (event: MessageEvent) => {
        const data = event.data as
          | { type: "hello"; id: string; name: string }
          | { type: "presence"; id: string; name: string }
          | { type: "leave"; id: string }
          | { type: "message"; message: ChatMessage };

        if (!data || typeof data !== "object") return;

        if (data.type === "hello") {
          addPeer(data.id, data.name);
          channel?.postMessage({ type: "presence", id: myId.current, name: myName });
        } else if (data.type === "presence") {
          addPeer(data.id, data.name);
        } else if (data.type === "leave") {
          removePeer(data.id);
        } else if (data.type === "message") {
          appendMessage(data.message);
        }
      };

      channel.postMessage({ type: "hello", id: myId.current, name: myName });

      const beat = window.setInterval(() => {
        channel?.postMessage({ type: "presence", id: myId.current, name: myName });
        const now = Date.now();
        const next: Record<string, Presence> = {};
        let changed = false;
        Object.entries(peersRef.current).forEach(([id, peer]) => {
          if (now - peer.seen < 12_000) next[id] = peer;
          else changed = true;
        });
        if (changed) {
          peersRef.current = next;
          setPeers(next);
        }
      }, 5000);

      return () => {
        window.clearInterval(beat);
        channel?.postMessage({ type: "leave", id: myId.current });
        channel?.close();
        channelRef.current = null;
      };
    }

    return;
    // messages is intentionally not a dependency: duplicate ids are also tracked by ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, title.id, myName]);

  useEffect(() => {
    const node = scrollerRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, open]);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    const message: ChatMessage = {
      id: randomId(),
      authorId: myId.current,
      author: myName,
      text: text.slice(0, 400),
      at: Date.now(),
    };
    setMessages((current) => [...current.slice(-99), message]);
    seenMessageIds.current.add(message.id);
    channelRef.current?.postMessage({ type: "message", message });
    setDraft("");
  };

  const copyFilm = async () => {
    try {
      await navigator.clipboard.writeText(filmUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  if (!open) return null;

  const shell = (
    <div
      className="wp-dialog"
      role="dialog"
      aria-modal={dock ? undefined : true}
      aria-labelledby="wp-title"
    >
        <header className="wp-head">
          <div className="wp-head-main">
            <span className="wp-head-icon">
              <GlobeIcon size={20} />
            </span>
            <div>
              <div className="wp-head-title">
                <h2 id="wp-title">{displayName(title)}</h2>
                <span className="wp-pill">Local room · beta</span>
              </div>
              <p>
                {title.category} · {yearLabel(title)}
                {title.runtime ? ` · ${title.runtime}` : ""} · {title.languages.join(" / ")}
              </p>
            </div>
          </div>
          <button ref={closeRef} type="button" className="wp-close" onClick={onClose} aria-label="Close watch party">
            <CloseIcon size={20} />
          </button>
        </header>

        <div className="wp-body">
          {!dock ? (
          <div className="wp-left">
            <div className="wp-player">
              {canEmbed ? (
                <iframe
                  src={title.playback.url}
                  title={title.name}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              ) : (
                <>
                  <img src={title.poster} alt="" />
                  <div className="wp-player-fallback">
                    <p>This copy plays at the original publisher; open it to watch together.</p>
                    <a className="wp-btn wp-btn-primary" href={externalUrl} target="_blank" rel="noreferrer">
                      <PlayIcon size={16} />
                      Open original page
                    </a>
                  </div>
                </>
              )}
            </div>

            <div className="wp-room-info">
              <span className="wp-room-line">
                <span className="wp-dot" aria-hidden="true" />
                {here} {here === 1 ? "person" : "people"} in this room
              </span>
              <span className="wp-muted">
                Playback is not synchronized. Start the film together and use chat to react.
              </span>
            </div>

            <div className="wp-share">
              <span className="wp-label">Invite someone to the film</span>
              <div className="wp-copy-row">
                <input readOnly value={filmUrl} aria-label="Film link" />
                <button type="button" className="wp-copy" onClick={() => void copyFilm()}>
                  {copied ? <CheckIcon size={15} /> : <ShareIcon size={15} />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <div className="wp-share-links">
                <a href={telegram} target="_blank" rel="noreferrer">
                  Telegram
                  <ExternalIcon size={13} />
                </a>
                <a href={whatsapp} target="_blank" rel="noreferrer">
                  WhatsApp
                  <ExternalIcon size={13} />
                </a>
                <a href={externalUrl} target="_blank" rel="noreferrer">
                  Publisher page
                  <ExternalIcon size={13} />
                </a>
              </div>
            </div>

            <p className="wp-disclaimer">
              This room uses your browser's local message channel. Messages reach other tabs of this browser
              only; cross-device rooms and playback sync need a live room service, which is not connected in
              this build.
            </p>
          </div>
          ) : null}

          <div className="wp-chat">
            <div className="wp-chat-head">
              <div>
                <span className="wp-label">Diaspora chat</span>
                <p>Reactions and notes while you watch</p>
              </div>
              <span className="wp-online">
                <span className="wp-dot" aria-hidden="true" />
                {here} here
              </span>
            </div>

            <div className="wp-messages" ref={scrollerRef} aria-live="polite">
              {messages.length === 0 ? (
                <div className="wp-empty">
                  <GlobeIcon size={26} />
                  <h3>No messages yet</h3>
                  <p>
                    Open this film in a second tab of this browser to test the room, or leave a note for
                    whoever is watching with you.
                  </p>
                </div>
              ) : (
                messages.map((message) => {
                  const own = message.authorId === myId.current;
                  return (
                    <div key={message.id} className={`wp-message${own ? " is-own" : ""}`}>
                      <span className="wp-avatar" aria-hidden="true">
                        {own ? "You" : message.author.slice(0, 1)}
                      </span>
                      <div>
                        <div className="wp-message-head">
                          <strong>{own ? "You" : message.author}</strong>
                          <span>{clock(message.at)}</span>
                        </div>
                        <p>{message.text}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form
              className="wp-compose"
              onSubmit={(event) => {
                event.preventDefault();
                send();
              }}
            >
              <div className="wp-compose-row">
                <input
                  type="text"
                  value={draft}
                  maxLength={400}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Add a comment in English or አማርኛ…"
                  aria-label="Chat message"
                />
                <button type="submit" className="wp-send" disabled={!draft.trim()}>
                  <SendIcon size={16} />
                  Send
                </button>
              </div>
              <span className="wp-compose-note">
                You are chatting as {myName}. Messages stay between tabs on this device in this build.
              </span>
            </form>
          </div>
        </div>
    </div>
  );

  if (dock) {
    return <div className="wp-dock">{shell}</div>;
  }

  return (
    <div
      className="wp-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {shell}
    </div>
  );
}
