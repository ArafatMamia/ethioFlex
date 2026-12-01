import { Link } from "react-router-dom";
import { yearLabel, type Title } from "../data/catalog";
import { PlayIcon } from "./Icons";

interface Props {
  title: Title;
  rank?: number;
  compact?: boolean;
  variant?: "poster" | "landscape";
}

export function TitleCard({ title, rank, compact, variant }: Props) {
  const shape = variant ?? (title.landscape ? "landscape" : "poster");
  return (
    <Link
      to={`/title/${title.id}`}
      className={`title-card${compact ? " is-compact" : ""}${shape === "landscape" ? " is-landscape" : ""}`}
      aria-label={`${title.name}, ${title.year} ${title.kind}`}
    >
      <div className="card-poster">
        <img src={title.poster} alt={`${title.name} key art`} loading="lazy" decoding="async" />
        <span className="card-vignette" aria-hidden="true" />
        {title.badge ? <span className="card-badge">{title.badge}</span> : null}
        <span className="card-play" aria-hidden="true">
          <PlayIcon size={20} />
        </span>
        <div className="card-caption">
          <span className="card-name">{title.name}</span>
          <span className="card-meta">
            {yearLabel(title)} · {title.kind === "Documentary" ? "Documentary" : title.kind}
            {title.sourceName ? ` · ${title.sourceName}` : ` · ${title.rating}`}
          </span>
        </div>
      </div>
      {rank ? (
        <span className="rank-num" aria-hidden="true">
          {rank}
        </span>
      ) : null}
    </Link>
  );
}
