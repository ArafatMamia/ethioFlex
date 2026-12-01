import { useEffect, useState } from "react";
import { displayName, type Title } from "../data/catalog";
import { saveFromSource } from "../lib/download";
import { DownloadIcon } from "./Icons";

type Status = "idle" | "busy" | "done";

/**
 * One download control, always in the same place in the action column.
 * It saves the file straight to disk when the publisher offers a download,
 * and states plainly that this copy has none when it does not.
 */
export function DownloadButton({ title }: { title: Title }) {
  const [status, setStatus] = useState<Status>("idle");
  const url = title.capabilities.download ? title.downloadUrl : undefined;

  useEffect(() => {
    setStatus("idle");
  }, [title.id]);

  useEffect(() => {
    if (status !== "done") return;
    const timer = window.setTimeout(() => setStatus("idle"), 4000);
    return () => window.clearTimeout(timer);
  }, [status]);

  if (!url) {
    return (
      <button
        type="button"
        className="tbtn tbtn-download"
        disabled
        title="This publisher does not offer a download of this copy"
      >
        <DownloadIcon size={17} />
        Download not offered
      </button>
    );
  }

  const label = status === "busy" ? "Preparing download…" : status === "done" ? "Saved to downloads" : "Download";

  return (
    <button
      type="button"
      className="tbtn tbtn-download"
      disabled={status === "busy"}
      onClick={() => {
        setStatus("busy");
        void saveFromSource(url, displayName(title)).then(() => setStatus("done"));
      }}
    >
      <DownloadIcon size={17} />
      {label}
    </button>
  );
}
