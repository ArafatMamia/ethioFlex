import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import type { Title } from "../data/catalog";
import { CloseIcon } from "./Icons";
import { WatchPartyModal } from "./WatchPartyModal";

interface RoomLayout {
  /** Which side the chat sits on. */
  side: "left" | "right";
  /** Stack the chat under (or over) the player instead of beside it. */
  stacked: boolean;
  /** Share of the width the player keeps, in percent. */
  split: number;
}

const STORAGE_KEY = "ethioflix:watch-room";
const MIN_SPLIT = 38;
const MAX_SPLIT = 76;
const DEFAULT_LAYOUT: RoomLayout = { side: "right", stacked: false, split: 58 };

const clamp = (value: number) => Math.min(MAX_SPLIT, Math.max(MIN_SPLIT, Math.round(value)));

function readLayout(): RoomLayout {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_LAYOUT;
    const parsed = JSON.parse(raw) as Partial<RoomLayout>;
    return {
      side: parsed.side === "left" ? "left" : "right",
      stacked: parsed.stacked === true,
      split: clamp(typeof parsed.split === "number" ? parsed.split : DEFAULT_LAYOUT.split),
    };
  } catch {
    return DEFAULT_LAYOUT;
  }
}

interface Props {
  title: Title;
  open: boolean;
  onClose: () => void;
  /** The player column. */
  children: ReactNode;
}

/**
 * Player and diaspora chat side by side on the watch page, so the film keeps
 * playing while you type. The boxes can be rearranged: drag the divider to
 * resize, move the chat to either side, or stack it under the player.
 */
export function WatchRoom({ title, open, onClose, children }: Props) {
  const [layout, setLayout] = useState<RoomLayout>(readLayout);
  const [dragging, setDragging] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(layout));
    } catch {
      /* storage can be unavailable in private mode; the layout still works. */
    }
  }, [layout, open]);

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (layout.stacked || event.button !== 0) return;
    const wrap = wrapRef.current;
    if (!wrap) return;

    event.preventDefault();
    const rect = wrap.getBoundingClientRect();
    const side = layout.side;
    const grip = event.currentTarget;
    try {
      grip.setPointerCapture(event.pointerId);
    } catch {
      /* Some browsers refuse capture for a pointer that already left the page. */
    }
    setDragging(true);

    const move = (moveEvent: globalThis.PointerEvent) => {
      const playerPx = side === "left" ? rect.right - moveEvent.clientX : moveEvent.clientX - rect.left;
      const next = clamp((playerPx / rect.width) * 100);
      setLayout((current) => (current.split === next ? current : { ...current, split: next }));
    };

    const stop = () => {
      setDragging(false);
      grip.removeEventListener("pointermove", move);
      grip.removeEventListener("pointerup", stop);
      grip.removeEventListener("pointercancel", stop);
      if (grip.hasPointerCapture(event.pointerId)) {
        try {
          grip.releasePointerCapture(event.pointerId);
        } catch {
          /* already released */
        }
      }
    };

    grip.addEventListener("pointermove", move);
    grip.addEventListener("pointerup", stop);
    grip.addEventListener("pointercancel", stop);
  };

  const resizeWithKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (layout.stacked) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const step = event.shiftKey ? 8 : 4;
    const grow = layout.side === "left" ? event.key === "ArrowLeft" : event.key === "ArrowRight";
    setLayout((current) => ({ ...current, split: clamp(current.split + (grow ? step : -step)) }));
  };

  const className = [
    "watchroom",
    open ? "" : "is-closed",
    layout.stacked ? "is-stacked" : "",
    layout.side === "left" ? "is-chat-first" : "",
    dragging ? "is-dragging" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={wrapRef}
      className={className}
      style={{ "--watchroom-split": `${layout.split}%` } as CSSProperties}
    >
      <div className="watchroom-main">{children}</div>

      {open && !layout.stacked ? (
        <div
          className="watchroom-grip"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize the player and the chat"
          aria-valuemin={MIN_SPLIT}
          aria-valuemax={MAX_SPLIT}
          aria-valuenow={layout.split}
          aria-valuetext={`Player ${layout.split}%, chat ${100 - layout.split}%`}
          tabIndex={0}
          onPointerDown={startDrag}
          onKeyDown={resizeWithKeys}
        >
          <span aria-hidden="true" />
        </div>
      ) : null}

      {open ? (
        <aside className="watchroom-chat" aria-label="Diaspora chat while watching">
        <div className="watchroom-bar">
          <span className="watchroom-bar-label">Arrange</span>
          <div className="watchroom-tools">
            <button
              type="button"
              onClick={() =>
                setLayout((current) => ({ ...current, side: current.side === "left" ? "right" : "left" }))
              }
            >
              {layout.side === "left" ? "Chat right" : "Chat left"}
            </button>
            <button
              type="button"
              onClick={() => setLayout((current) => ({ ...current, stacked: !current.stacked }))}
            >
              {layout.stacked ? "Side by side" : "Stack"}
            </button>
            <button type="button" className="watchroom-close" onClick={onClose} aria-label="Close diaspora chat">
              <CloseIcon size={15} />
            </button>
          </div>
        </div>

        <WatchPartyModal title={title} open onClose={onClose} variant="dock" />
      </aside>
      ) : null}
    </div>
  );
}
