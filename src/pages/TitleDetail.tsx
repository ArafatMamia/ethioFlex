import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { displayName, getTitle, similarTitles, viewsLabel, yearLabel } from "../data/catalog";
import { useList } from "../lib/list";
import { usePageTitle } from "../lib/usePageTitle";
import {
  CheckIcon,
  ChevronLeftIcon,
  DownloadIcon,
  ExternalIcon,
  GlobeIcon,
  PlayIcon,
  PlusIcon,
  SparkIcon,
} from "../components/Icons";
import { WatchPartyModal } from "../components/WatchPartyModal";

type Tab = "related" | "source";

export function TitleDetail() {
  const { id } = useParams();
  const title = getTitle(id);
  const { isSaved, toggle } = useList();
  const [tab, setTab] = useState<Tab>("related");
  const [partyOpen, setPartyOpen] = useState(false);
  usePageTitle(title?.name);

  useEffect(() => {
    setTab("related");
  }, [id]);

  if (!title) {
    return (
      <div className="page">
        <div className="empty-state">
          <h2>Title not found</h2>
          <p>This entry may have moved or has not been published yet.</p>
          <Link to="/browse" className="btn-primary">
            Back to the catalog
          </Link>
        </div>
      </div>
    );
  }

  const saved = isSaved(title.id);
  const playable = title.capabilities.streaming || title.capabilities.embedding;
  const externalUrl = title.playback.externalUrl ?? title.playback.url;
  const views = viewsLabel(title.views);
  const related = similarTitles(title, 4);
  const availability = playable
    ? "Plays on EthioFlex"
    : title.capabilities.externalPlayback
      ? "Opens at the source"
      : "Source-linked only";

  const watchAction = playable ? (
    <Link to={`/watch/${title.id}`} className="tbtn tbtn-primary">
      <PlayIcon size={20} />
      Watch free
    </Link>
  ) : title.capabilities.externalPlayback ? (
    <a className="tbtn tbtn-primary" href={externalUrl} target="_blank" rel="noreferrer">
      <ExternalIcon size={18} />
      Watch at source
    </a>
  ) : (
    <Link to={`/title/${title.id}`} className="tbtn tbtn-primary is-disabled">
      Not playable here
    </Link>
  );

  return (
    <>
    <article className="tpage">
      <div className="tcrumb-wrap">
        <nav className="tcrumb" aria-label="Breadcrumb">
          <Link to="/browse" className="tcrumb-link">
            <ChevronLeftIcon size={15} />
            Browse
          </Link>
          <span aria-hidden="true">/</span>
          <Link to={`/explore?categories=${encodeURIComponent(title.category)}`} className="tcrumb-link">
            {title.category}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="tcrumb-current">{displayName(title)}</span>
          <span className="tcrumb-spacer" />
          <span className="tbadge tbadge-green-dot">
            <span className="tdot" aria-hidden="true" />
            {title.rights ?? "Source-linked"}
          </span>
        </nav>
      </div>

      <section className="tstage" aria-labelledby="tstage-title">
        <div className="tstage-main">
          <div className="tframe">
            <img className="tframe-img" src={title.poster} alt={`${title.name} still`} />
            <span className="tframe-scrim" aria-hidden="true" />

            <div className="tframe-top">
              <span className="tbadge tbadge-red">
                <SparkIcon size={14} />
                Free to watch
              </span>
              <span className="tbadge">
                {title.sourceName && title.sourceName !== title.playback.provider
                  ? `${title.sourceName} · ${title.playback.provider}`
                  : title.playback.provider}
              </span>
            </div>

            {playable ? (
              <Link to={`/watch/${title.id}`} className="tplay" aria-label={`Watch ${title.name}`}>
                <PlayIcon size={40} />
              </Link>
            ) : title.capabilities.externalPlayback ? (
              <a className="tplay" href={externalUrl} target="_blank" rel="noreferrer" aria-label={`Watch ${title.name} at the source`}>
                <ExternalIcon size={34} />
              </a>
            ) : null}

            <div className="tframe-bottom">
              <span>{title.kind}</span>
              {title.runtime ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{title.runtime}</span>
                </>
              ) : null}
              <span aria-hidden="true">·</span>
              <span>{title.languages.join(" / ")}</span>
              {views ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{views} views</span>
                </>
              ) : null}
            </div>
          </div>

          <div className="tstrip">
            <span className="tstrip-icon">
              <SparkIcon size={20} />
            </span>
            <div className="tstrip-copy">
              <p>
                <strong>No subscription, no rental.</strong> This copy is published by{" "}
                {title.sourceName ?? title.playback.provider} and plays from {title.playback.provider}.
              </p>
              <p>
                {title.rights ?? "Linked to its original source"}.
                {views ? ` ${views} views on the publisher's channel.` : ""}
              </p>
            </div>
            <span className="tchip tchip-green">Free</span>
          </div>
        </div>

        <aside className="tpanel">
          <div className="tpanel-topline">
            <span className="tkicker">
              <span className="tdot" aria-hidden="true" />
              {title.kind === "Film" ? "Feature Film" : title.kind} • {title.category}
            </span>
            <span className="tchip">{title.rating}</span>
          </div>

          <h1 id="tstage-title">{displayName(title)}</h1>
          {title.amharic ? (
            <p className="tamharic" lang="am">
              {title.amharic}
            </p>
          ) : null}

          <div className="tchips">
            <span className="tchip">{yearLabel(title)}</span>
            {title.runtime ? <span className="tchip">{title.runtime}</span> : null}
            <span className="tchip tchip-green">{title.languages.join(" / ")}</span>
            <span className="tchip">{title.country}</span>
          </div>

          <div className="tactions">
            {watchAction}
            <div className="tactions-row">
              <button type="button" className="tbtn" onClick={() => toggle(title.id)}>
                {saved ? <CheckIcon size={18} /> : <PlusIcon size={18} />}
                {saved ? "In My List" : "My List"}
              </button>
              {title.capabilities.externalPlayback ? (
                <a className="tbtn" href={externalUrl} target="_blank" rel="noreferrer">
                  <ExternalIcon size={17} />
                  Source page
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
              <dt>Plays from</dt>
              <dd>{title.playback.provider}</dd>
            </div>
            <div>
              <dt>Availability</dt>
              <dd>{availability}</dd>
            </div>
            {title.director ? (
              <div>
                <dt>Director</dt>
                <dd>{title.director}</dd>
              </div>
            ) : null}
            {title.cast.length > 0 ? (
              <div>
                <dt>Cast</dt>
                <dd>{title.cast.join(", ")}</dd>
              </div>
            ) : null}
            <div>
              <dt>Rights</dt>
              <dd>{title.rights ?? "Linked to its original publisher"}</dd>
            </div>
          </dl>
        </aside>
      </section>

      <section className="tsection">
        <div className="tsplit">
          <div className="tpanel tpanel-flat">
            <div className="tsection-head">
              <SparkIcon size={20} />
              <h2>Synopsis</h2>
            </div>
            <p className="tsynopsis">{title.synopsis}</p>
            {title.synopsisIsGenerated ? (
              <p className="tnote">
                The publisher did not include a description, so this note was written from the film's listing.
              </p>
            ) : null}

            {title.amharic ? (
              <div className="toriginal">
                <span>Original title</span>
                <strong lang="am">{title.amharic}</strong>
              </div>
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
              <h2>Distribution &amp; source</h2>
            </div>
            <dl className="tmatrix">
              <div>
                <dt>Country</dt>
                <dd>{title.country}</dd>
              </div>
              <div>
                <dt>Category</dt>
                <dd>{title.category}</dd>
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
                <dt>Audio</dt>
                <dd>{title.languages.join(", ")}</dd>
              </div>
              <div>
                <dt>Subtitles</dt>
                <dd>{title.subtitles.length > 0 ? title.subtitles.join(", ") : "Not listed by source"}</dd>
              </div>
              <div>
                <dt>Source</dt>
                <dd>{title.sourceName ?? title.playback.provider}</dd>
              </div>
              <div>
                <dt>Audience</dt>
                <dd>{views ? `${views} views` : "Not reported"}</dd>
              </div>
            </dl>
            <p className="tnote">
              EthioFlex does not host or re-upload films. Playback happens on the publisher's own platform,
              under the rights recorded from that listing.
            </p>
          </aside>
        </div>
      </section>

      <section className="tsection">
        <div className="ttabs" role="tablist" aria-label="Title information">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "related"}
            className={`ttab${tab === "related" ? " is-active" : ""}`}
            onClick={() => setTab("related")}
          >
            More like this
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "source"}
            className={`ttab${tab === "source" ? " is-active" : ""}`}
            onClick={() => setTab("source")}
          >
            Playback &amp; rights
          </button>
        </div>

        {tab === "related" ? (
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
              <span>Where it plays</span>
              <strong>{title.playback.provider}</strong>
              {title.playback.note ? <p>{title.playback.note}</p> : null}
            </div>
            <div className="tsource-cell">
              <span>Rights recorded</span>
              <strong>{title.rights ?? "Source-linked"}</strong>
              <p>Recorded from the publisher's listing when this title was collected.</p>
            </div>
            <div className="tsource-cell">
              <span>What you can do</span>
              <strong>{availability}</strong>
              <p>
                {title.capabilities.download
                  ? "The source also offers its own download."
                  : "No download is offered or linked for this copy."}
              </p>
            </div>
            <div className="tsource-cell">
              <span>Publisher page</span>
              <strong>{title.sourceName ?? title.playback.provider}</strong>
              <a className="tsource-link" href={externalUrl} target="_blank" rel="noreferrer">
                <ExternalIcon size={14} />
                Open original listing
              </a>
            </div>
          </div>
        )}
      </section>
    </article>
    <WatchPartyModal title={title} open={partyOpen} onClose={() => setPartyOpen(false)} />
    </>
  );
}
