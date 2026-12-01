import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { displayName, getTitle, similarTitles, viewsLabel, yearLabel } from "../data/catalog";
import { VideoPlayer } from "../components/VideoPlayer";
import { YouTubeEmbed } from "../components/YouTubeEmbed";
import { useList } from "../lib/list";
import { usePageTitle } from "../lib/usePageTitle";
import {
  CheckIcon,
  ChevronLeftIcon,
  DownloadIcon,
  ExternalIcon,
  GlobeIcon,
  InfoIcon,
  PlayIcon,
  PlusIcon,
  SparkIcon,
} from "../components/Icons";
import { WatchPartyModal } from "../components/WatchPartyModal";

type Tab = "next" | "source";

export function Watch() {
  const { id } = useParams();
  const title = getTitle(id);
  const { isSaved, toggle } = useList();
  const [tab, setTab] = useState<Tab>("next");
  const [partyOpen, setPartyOpen] = useState(false);
  usePageTitle(title ? `Watch ${title.name}` : "Player");

  useEffect(() => {
    setTab("next");
  }, [id]);

  if (!title) {
    return (
      <div className="page">
        <div className="empty-state">
          <h2>Nothing to play</h2>
          <p>This title is no longer available.</p>
          <Link to="/browse" className="btn-primary">
            Browse the catalog
          </Link>
        </div>
      </div>
    );
  }

  const saved = isSaved(title.id);
  const externalUrl = title.playback.externalUrl ?? title.playback.url;
  const views = viewsLabel(title.views);
  const embeddingAllowed = title.playback.mode === "embed" && title.capabilities.embedding;
  const youtubeId = title.playback.url.match(
    /(?:youtube\.com\/embed\/|youtu\.be\/|youtube\.com\/watch\?v=)([\w-]{6,})/
  )?.[1];
  const related = similarTitles(title, 4);

  return (
    <>
    <div className="tpage twatch">
      <div className="tcrumb-wrap">
        <nav className="tcrumb" aria-label="Breadcrumb">
          <Link to={`/title/${title.id}`} className="tcrumb-link">
            <ChevronLeftIcon size={15} />
            {displayName(title)}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="tcrumb-current">Watch</span>
          <span className="tcrumb-spacer" />
          <Link to={`/title/${title.id}`} className="tcrumb-link is-end">
            <InfoIcon size={15} />
            Details
          </Link>
        </nav>
      </div>

      <section className="tstage twatch-stage" aria-labelledby="watch-title">
        <div className="tstage-main">
          <div className="twatch-badges">
            <span className="tbadge tbadge-red">
              <PlayIcon size={13} />
              Free stream
            </span>
            <span className="tbadge">
              {title.sourceName && title.sourceName !== title.playback.provider
                ? `${title.sourceName} · ${title.playback.provider}`
                : title.playback.provider}
            </span>
            <span className="tbadge tbadge-green-dot">
              <span className="tdot" aria-hidden="true" />
              {title.rights ?? "Source-linked"}
            </span>
          </div>

          <div className="twatch-player">
            {embeddingAllowed ? (
              <>
                {youtubeId ? (
                  <YouTubeEmbed
                    videoId={youtubeId}
                    titleId={title.id}
                    src={title.playback.url}
                    title={title.name}
                  />
                ) : (
                  <iframe
                    src={title.playback.url}
                    title={title.name}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                )}
                {title.playback.externalUrl ? (
                  <a
                    className="tembed-fallback"
                    href={title.playback.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Player not loading? Open on {title.playback.provider}
                  </a>
                ) : null}
              </>
            ) : title.playback.mode === "embed" ? (
              <div className="tembed-blocked">
                <img src={title.poster} alt="" />
                <div className="tembed-blocked-copy">
                  <p>
                    This publisher does not allow embedding, so {displayName(title)} plays at its original
                    source.
                  </p>
                  {title.capabilities.externalPlayback ? (
                    <a className="tbtn tbtn-primary" href={externalUrl} target="_blank" rel="noreferrer">
                      <ExternalIcon size={18} />
                      Open on {title.playback.provider}
                    </a>
                  ) : null}
                </div>
              </div>
            ) : (
              <VideoPlayer
                src={title.playback.url}
                poster={title.poster}
                title={title.name}
                note={title.playback.note}
              />
            )}
          </div>

          <div className="tstrip">
            <span className="tstrip-icon">
              <SparkIcon size={20} />
            </span>
            <div className="tstrip-copy">
              <p>
                <strong>100% free. No account required to watch.</strong> Streaming directly from{" "}
                {title.playback.provider}.
              </p>
              <p>
                {views ? `${views} views on the publisher's channel. ` : ""}
                {title.rights ?? "Linked to its original source"}. EthioFlex never re-uploads films.
              </p>
            </div>
            <span className="tchip tchip-green">No subscription</span>
          </div>
        </div>

        <aside className="tpanel">
          <div className="tpanel-topline">
            <span className="tkicker">
              <span className="tdot" aria-hidden="true" />
              Now playing • {title.category}
            </span>
            <span className="tchip">{title.rating}</span>
          </div>

          <h1 id="watch-title">{displayName(title)}</h1>
          {title.amharic ? (
            <p className="tamharic" lang="am">
              {title.amharic}
            </p>
          ) : null}

          <div className="tchips">
            <span className="tchip">{yearLabel(title)}</span>
            {title.runtime ? <span className="tchip">{title.runtime}</span> : null}
            <span className="tchip tchip-green">{title.languages.join(" / ")}</span>
            <span className="tchip">{title.kind}</span>
          </div>

          <div className="tactions">
            <button type="button" className="tbtn tbtn-primary" onClick={() => toggle(title.id)}>
              {saved ? <CheckIcon size={20} /> : <PlusIcon size={20} />}
              {saved ? "In My List" : "Add to My List"}
            </button>
            <div className="tactions-row">
              <Link to={`/title/${title.id}`} className="tbtn">
                <InfoIcon size={18} />
                Details
              </Link>
              {title.capabilities.externalPlayback ? (
                <a className="tbtn" href={externalUrl} target="_blank" rel="noreferrer">
                  <ExternalIcon size={17} />
                  Open source
                </a>
              ) : null}
            </div>
            <button type="button" className="tbtn tbtn-party" onClick={() => setPartyOpen(true)}>
              <GlobeIcon size={18} />
              Watch party &amp; diaspora chat
              <span className="tbtn-party-dot" aria-hidden="true" />
            </button>
            {title.capabilities.download && title.downloadUrl ? (
              <a className="tbtn tbtn-quiet" href={title.downloadUrl} target="_blank" rel="noreferrer">
                <DownloadIcon size={17} />
                Download from source
              </a>
            ) : null}
          </div>

          <dl className="tfact-list">
            <div>
              <dt>Publisher</dt>
              <dd>{title.sourceName ?? title.playback.provider}</dd>
            </div>
            <div>
              <dt>Platform</dt>
              <dd>{title.playback.provider}</dd>
            </div>
            <div>
              <dt>Rights</dt>
              <dd>{title.rights ?? "Source-linked"}</dd>
            </div>
            <div>
              <dt>Downloads</dt>
              <dd>{title.capabilities.download ? "Offered by the source" : "Not offered for this copy"}</dd>
            </div>
          </dl>
        </aside>
      </section>

      <section className="tsection">
        <div className="tsplit">
          <div className="tpanel tpanel-flat">
            <div className="tsection-head">
              <SparkIcon size={20} />
              <h2>About this film</h2>
            </div>
            <p className="tsynopsis">{title.synopsis}</p>
            {title.synopsisIsGenerated ? (
              <p className="tnote">
                The publisher did not include a description, so this note was written from the film's listing.
              </p>
            ) : null}
            {title.genres.length > 0 ? (
              <div className="tthemes">
                <span className="tthemes-label">Genres:</span>
                {title.genres.map((genre) => (
                  <Link
                    key={genre}
                    to={`/explore?genres=${encodeURIComponent(genre)}`}
                    className="tchip tchip-link"
                  >
                    {genre}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>

          <aside className="tpanel tpanel-flat">
            <div className="tsection-head">
              <PlayIcon size={18} />
              <h2>Playback details</h2>
            </div>
            <dl className="tmatrix">
              <div>
                <dt>Country</dt>
                <dd>{title.country}</dd>
              </div>
              <div>
                <dt>Language</dt>
                <dd>{title.languages.join(", ")}</dd>
              </div>
              <div>
                <dt>Subtitles</dt>
                <dd>{title.subtitles.length > 0 ? title.subtitles.join(", ") : "Not listed by source"}</dd>
              </div>
              <div>
                <dt>Year</dt>
                <dd>{yearLabel(title)}</dd>
              </div>
              <div>
                <dt>Runtime</dt>
                <dd>{title.runtime || "Not stated"}</dd>
              </div>
              <div>
                <dt>Audience</dt>
                <dd>{views ? `${views} views` : "Not reported"}</dd>
              </div>
            </dl>
            <p className="tnote">
              Playback is handled by {title.playback.provider}. If the stream is removed by its publisher, use
              the source page to check availability.
            </p>
          </aside>
        </div>
      </section>

      <section className="tsection">
        <div className="ttabs" role="tablist" aria-label="Watch information">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "next"}
            className={`ttab${tab === "next" ? " is-active" : ""}`}
            onClick={() => setTab("next")}
          >
            Up next
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "source"}
            className={`ttab${tab === "source" ? " is-active" : ""}`}
            onClick={() => setTab("source")}
          >
            Source &amp; rights
          </button>
        </div>

        {tab === "next" ? (
          <div className="tgrid" role="tabpanel">
            {related.map((entry) => (
              <Link key={entry.id} to={`/title/${entry.id}`} className="tcard">
                <div className="tcard-art">
                  <img src={entry.poster} alt={`${entry.name} key art`} loading="lazy" decoding="async" />
                  <span className="tcard-vignette" aria-hidden="true" />
                  <span className="tbadge tbadge-small">
                    {entry.rights?.startsWith("Official") ? "Official source" : "Public domain"}
                  </span>
                  <span className="tcard-play" aria-hidden="true">
                    <PlayIcon size={18} />
                  </span>
                </div>
                <span className="tcard-name">{displayName(entry)}</span>
                <span className="tcard-meta">
                  {yearLabel(entry)}
                  {entry.runtime ? ` · ${entry.runtime}` : ""}
                  {entry.languages[0] ? ` · ${entry.languages[0]}` : ""}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="tsource-grid" role="tabpanel">
            <div className="tsource-cell">
              <span>Stream provider</span>
              <strong>{title.playback.provider}</strong>
              {title.playback.note ? <p>{title.playback.note}</p> : null}
            </div>
            <div className="tsource-cell">
              <span>Publisher</span>
              <strong>{title.sourceName ?? title.playback.provider}</strong>
              <p>Original channel or archive this copy was collected from.</p>
            </div>
            <div className="tsource-cell">
              <span>Rights recorded</span>
              <strong>{title.rights ?? "Source-linked"}</strong>
              <p>Recorded from the publisher's listing, not asserted by EthioFlex.</p>
            </div>
            <div className="tsource-cell">
              <span>Original page</span>
              <strong>{title.playback.provider}</strong>
              <a className="tsource-link" href={externalUrl} target="_blank" rel="noreferrer">
                <ExternalIcon size={14} />
                Open source listing
              </a>
            </div>
          </div>
        )}
      </section>
    </div>
    <WatchPartyModal title={title} open={partyOpen} onClose={() => setPartyOpen(false)} />
    </>
  );
}
