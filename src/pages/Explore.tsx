import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  CATEGORIES,
  COUNTRIES,
  GENRES_WITH_CONTENT,
  KINDS,
  LANGUAGES_WITH_CONTENT,
  TITLES,
  YEAR_RANGE,
  displayName,
  exploreTitles,
  viewsLabel,
  yearLabel,
  type Category,
  type ExploreSort,
  type Kind,
  type Title,
} from "../data/catalog";
import { useList } from "../lib/list";
import { usePageTitle } from "../lib/usePageTitle";
import {
  BookmarkIcon,
  CheckIcon,
  ChevronRightIcon,
  CloseIcon,
  GridIcon,
  LayersIcon,
  ListIcon,
  PlayIcon,
  SearchIcon,
  ShareIcon,
  SlidersIcon,
} from "../components/Icons";

const SORTS: { value: ExploreSort; label: string }[] = [
  { value: "views", label: "Most viewed" },
  { value: "newest", label: "Recently added" },
  { value: "oldest", label: "Oldest first" },
  { value: "az", label: "A – Z" },
  { value: "rating", label: "Maturity rating" },
  { value: "recommended", label: "Catalog order" },
];

const ERA_OPTIONS = [
  { value: "modern", label: `2020 – ${YEAR_RANGE.max}`, from: 2020, to: YEAR_RANGE.max },
  { value: "2010s", label: "2010 – 2019", from: 2010, to: 2019 },
  { value: "2000s", label: "2000 – 2009", from: 2000, to: 2009 },
  { value: "classic", label: `Before 2000`, from: YEAR_RANGE.min, to: 1999 },
];

const PAGE_SIZE = 24;
const OFFICIAL_COUNT = TITLES.filter((title) => title.rights?.startsWith("Official")).length;
const ARCHIVE_COUNT = TITLES.filter((title) => title.rights?.startsWith("Public domain")).length;
const LANGUAGE_COUNTS = new Map(
  LANGUAGES_WITH_CONTENT.map((language) => [
    language,
    TITLES.filter((title) => title.languages.includes(language)).length,
  ])
);

const splitList = (value: string | null): string[] =>
  (value ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);

const kindLabel = (kind: Kind) => (kind === "Film" ? "Films" : kind === "Series" ? "Series" : "Documentaries");

type ViewMode = "grid" | "list" | "compact";

export function Explore() {
  const [params, setParams] = useSearchParams();
  const [panelOpen, setPanelOpen] = useState(true);
  const [view, setView] = useState<ViewMode>("grid");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [sharedId, setSharedId] = useState<string | null>(null);
  const { isSaved, toggle } = useList();

  const q = params.get("q") ?? "";
  const categories = splitList(params.get("categories")) as Category[];
  const kinds = splitList(params.get("kinds")) as Kind[];
  const genres = splitList(params.get("genres"));
  const languages = splitList(params.get("languages"));
  const countries = splitList(params.get("countries"));
  const yearFrom = Number(params.get("from")) || undefined;
  const yearTo = Number(params.get("to")) || undefined;
  const source = params.get("source") ?? "";
  const sort = (params.get("sort") ?? "views") as ExploreSort;

  usePageTitle(q ? `Explore “${q}”` : "Explore");

  const write = (mutate: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(params);
    mutate(next);
    setParams(next, { replace: true });
  };

  const setValue = (key: string, value: string) => {
    write((next) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
  };

  const setSingle = (key: string, value: string) => {
    write((next) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
  };

  const toggleLanguage = (language: string) => {
    write((next) => {
      if (languages.includes(language)) next.delete("languages");
      else next.set("languages", language);
    });
  };

  const setEra = (value: string) => {
    const era = ERA_OPTIONS.find((option) => option.value === value);
    write((next) => {
      if (!era) {
        next.delete("from");
        next.delete("to");
      } else {
        next.set("from", String(era.from));
        next.set("to", String(era.to));
      }
    });
  };

  const currentEra =
    ERA_OPTIONS.find((option) => option.from === yearFrom && option.to === yearTo)?.value ??
    (yearFrom || yearTo ? "custom" : "");

  const baseResults = useMemo(
    () =>
      exploreTitles({
        q,
        categories,
        kinds,
        genres,
        languages,
        countries,
        yearFrom,
        yearTo,
        sort,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      q,
      categories.join(","),
      kinds.join(","),
      genres.join(","),
      languages.join(","),
      countries.join(","),
      yearFrom,
      yearTo,
      sort,
    ]
  );

  const results = useMemo(() => {
    if (source === "official") return baseResults.filter((title) => title.rights?.startsWith("Official"));
    if (source === "public") return baseResults.filter((title) => title.rights?.startsWith("Public domain"));
    return baseResults;
  }, [baseResults, source]);

  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [q, categories.join(","), kinds.join(","), genres.join(","), languages.join(","), countries.join(","), yearFrom, yearTo, sort, source]);

  const hasFilters =
    Boolean(q) ||
    categories.length > 0 ||
    kinds.length > 0 ||
    genres.length > 0 ||
    languages.length > 0 ||
    countries.length > 0 ||
    Boolean(yearFrom) ||
    Boolean(yearTo) ||
    Boolean(source);

  const filterCount =
    categories.length +
    kinds.length +
    genres.length +
    languages.length +
    countries.length +
    (yearFrom || yearTo ? 1 : 0) +
    (source ? 1 : 0);

  const reset = () => setParams({}, { replace: true });

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
  };

  const share = async (title: Title) => {
    const url = `${window.location.origin}/title/${title.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: displayName(title), url });
      } else {
        await navigator.clipboard.writeText(url);
        setSharedId(title.id);
        window.setTimeout(() => setSharedId(null), 1600);
      }
    } catch {
      // sharing can be dismissed; nothing else to do
    }
  };

  const shown = results.slice(0, visible);

  return (
    <div className="x-page">
      <div className="x-glow" aria-hidden="true" />

      <div className="x-wrap">
        <h1 className="x-sr-only">Explore and advanced search</h1>

        <section className="x-search-block">
          <form className="x-search-row" role="search" onSubmit={submitSearch}>
            <div className="x-search-field">
              <SearchIcon size={22} />
              <input
                type="search"
                value={q}
                onChange={(event) => setValue("q", event.target.value)}
                placeholder="Search by title, director, actor, Ge'ez name, or language…"
                aria-label="Search the catalog"
              />
              {q ? (
                <button
                  type="button"
                  className="x-search-clear"
                  aria-label="Clear search"
                  onClick={() => setValue("q", "")}
                >
                  <CloseIcon size={18} />
                </button>
              ) : null}
            </div>
            <button
              type="button"
              className={`x-filter-toggle${panelOpen ? " is-open" : ""}`}
              aria-expanded={panelOpen}
              onClick={() => setPanelOpen((open) => !open)}
            >
              <SlidersIcon size={19} />
              <span>Advanced filters</span>
              {filterCount > 0 ? <span className="x-filter-count">{filterCount}</span> : null}
            </button>
          </form>

          <div className="x-languages">
            <button
              type="button"
              className={`x-lang-pill${languages.length === 0 ? " is-active" : ""}`}
              onClick={() => setSingle("languages", "")}
            >
              All languages
              <span className="x-lang-count">{TITLES.length}</span>
            </button>
            {LANGUAGES_WITH_CONTENT.map((language) => {
              const active = languages.includes(language);
              return (
                <button
                  key={language}
                  type="button"
                  className={`x-lang-pill${active ? " is-active" : ""}`}
                  aria-pressed={active}
                  onClick={() => toggleLanguage(language)}
                >
                  {active ? <span className="x-lang-dot" aria-hidden="true" /> : null}
                  {language}
                  <span className="x-lang-count">{LANGUAGE_COUNTS.get(language) ?? 0}</span>
                </button>
              );
            })}
          </div>
        </section>

        {panelOpen ? (
          <section className="x-panel" aria-label="Advanced filters">
            <div className="x-facets">
              <label className="x-facet">
                <span>Genre</span>
                <div className="x-select">
                  <select value={genres[0] ?? ""} onChange={(event) => setSingle("genres", event.target.value)}>
                    <option value="">All genres</option>
                    {GENRES_WITH_CONTENT.map((genre) => (
                      <option key={genre} value={genre}>
                        {genre}
                      </option>
                    ))}
                  </select>
                  <ChevronRightIcon size={16} />
                </div>
              </label>

              <label className="x-facet">
                <span>Release era</span>
                <div className="x-select">
                  <select value={currentEra} onChange={(event) => setEra(event.target.value)}>
                    <option value="">All eras</option>
                    {ERA_OPTIONS.map((era) => (
                      <option key={era.value} value={era.value}>
                        {era.label}
                      </option>
                    ))}
                  </select>
                  <ChevronRightIcon size={16} />
                </div>
              </label>

              <label className="x-facet">
                <span>Source</span>
                <div className="x-select">
                  <select value={source} onChange={(event) => setValue("source", event.target.value)}>
                    <option value="">All sources</option>
                    <option value="official">Official uploads ({OFFICIAL_COUNT})</option>
                    <option value="public">Public-domain archive ({ARCHIVE_COUNT})</option>
                  </select>
                  <ChevronRightIcon size={16} />
                </div>
              </label>

              <label className="x-facet">
                <span>Sort order</span>
                <div className="x-select">
                  <select value={sort} onChange={(event) => setValue("sort", event.target.value)}>
                    {SORTS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ChevronRightIcon size={16} />
                </div>
              </label>
            </div>

            <div className="x-facets x-facets-secondary">
              <label className="x-facet">
                <span>Category</span>
                <div className="x-select">
                  <select
                    value={categories[0] ?? ""}
                    onChange={(event) => setSingle("categories", event.target.value)}
                  >
                    <option value="">All categories</option>
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                  <ChevronRightIcon size={16} />
                </div>
              </label>

              <label className="x-facet">
                <span>Format</span>
                <div className="x-select">
                  <select value={kinds[0] ?? ""} onChange={(event) => setSingle("kinds", event.target.value)}>
                    <option value="">All formats</option>
                    {KINDS.map((kind) => (
                      <option key={kind} value={kind}>
                        {kindLabel(kind)}
                      </option>
                    ))}
                  </select>
                  <ChevronRightIcon size={16} />
                </div>
              </label>

              <label className="x-facet">
                <span>Country</span>
                <div className="x-select">
                  <select value={countries[0] ?? ""} onChange={(event) => setSingle("countries", event.target.value)}>
                    <option value="">All countries</option>
                    {COUNTRIES.map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                  <ChevronRightIcon size={16} />
                </div>
              </label>

              <div className="x-reset-wrap">
                <button type="button" className="x-reset" onClick={reset} disabled={!hasFilters}>
                  <CloseIcon size={15} />
                  Reset all filters
                </button>
              </div>
            </div>
          </section>
        ) : null}

        <section className="x-results-head">
          <div className="x-results-copy">
            <h2>
              Showing <span>{results.length}</span> {results.length === 1 ? "title" : "titles"}
              {q ? (
                <>
                  {" "}
                  for <em>“{q}”</em>
                </>
              ) : null}
            </h2>
            <div className="x-chips">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className="x-chip"
                  onClick={() => setSingle("categories", "")}
                  aria-label={`Remove ${category} filter`}
                >
                  <b>Category:</b> {category}
                  <CloseIcon size={13} />
                </button>
              ))}
              {kinds.map((kind) => (
                <button
                  key={kind}
                  type="button"
                  className="x-chip"
                  onClick={() => setSingle("kinds", "")}
                  aria-label={`Remove ${kind} filter`}
                >
                  <b>Format:</b> {kindLabel(kind)}
                  <CloseIcon size={13} />
                </button>
              ))}
              {genres.map((genre) => (
                <button
                  key={genre}
                  type="button"
                  className="x-chip"
                  onClick={() => setSingle("genres", "")}
                  aria-label={`Remove ${genre} filter`}
                >
                  <b>Genre:</b> {genre}
                  <CloseIcon size={13} />
                </button>
              ))}
              {languages.map((language) => (
                <button
                  key={language}
                  type="button"
                  className="x-chip"
                  onClick={() => setSingle("languages", "")}
                  aria-label={`Remove ${language} filter`}
                >
                  <b>Language:</b> {language}
                  <CloseIcon size={13} />
                </button>
              ))}
              {countries.map((country) => (
                <button
                  key={country}
                  type="button"
                  className="x-chip"
                  onClick={() => setSingle("countries", "")}
                  aria-label={`Remove ${country} filter`}
                >
                  <b>Country:</b> {country}
                  <CloseIcon size={13} />
                </button>
              ))}
              {yearFrom || yearTo ? (
                <button type="button" className="x-chip" onClick={() => setEra("")} aria-label="Remove era filter">
                  <b>Era:</b> {yearFrom ?? "Any"}–{yearTo ?? "Any"}
                  <CloseIcon size={13} />
                </button>
              ) : null}
              {source ? (
                <button
                  type="button"
                  className="x-chip"
                  onClick={() => setValue("source", "")}
                  aria-label="Remove source filter"
                >
                  <b>Source:</b> {source === "official" ? "Official uploads" : "Public-domain archive"}
                  <CloseIcon size={13} />
                </button>
              ) : null}
              {q ? (
                <button type="button" className="x-chip" onClick={() => setValue("q", "")} aria-label="Clear search">
                  <b>Search:</b> “{q}”
                  <CloseIcon size={13} />
                </button>
              ) : null}
            </div>
          </div>

          <div className="x-view-switch" role="group" aria-label="Layout">
            <span>Layout</span>
            <div className="x-view-buttons">
              <button
                type="button"
                className={view === "grid" ? "is-active" : ""}
                aria-pressed={view === "grid"}
                title="Poster grid"
                onClick={() => setView("grid")}
              >
                <GridIcon size={17} />
              </button>
              <button
                type="button"
                className={view === "list" ? "is-active" : ""}
                aria-pressed={view === "list"}
                title="Detailed list"
                onClick={() => setView("list")}
              >
                <ListIcon size={18} />
              </button>
              <button
                type="button"
                className={view === "compact" ? "is-active" : ""}
                aria-pressed={view === "compact"}
                title="Compact shelf"
                onClick={() => setView("compact")}
              >
                <LayersIcon size={18} />
              </button>
            </div>
          </div>
        </section>

        {results.length > 0 ? (
          <>
            <section className={`x-grid is-${view}`} aria-live="polite">
              {shown.map((title) => {
                const saved = isSaved(title.id);
                const badge = title.rights?.startsWith("Official") ? "Official source" : "Public domain";
                const views = viewsLabel(title.views);
                return (
                  <article className="x-card" key={title.id}>
                    <div className="x-art">
                      <Link to={`/title/${title.id}`} className="x-art-link" aria-label={title.name}>
                        <img src={title.poster} alt={`${title.name} key art`} loading="lazy" decoding="async" />
                      </Link>
                      <span className="x-badge">{badge}</span>
                      <span className="x-free">Free</span>

                      <div className="x-hover">
                        <Link to={`/watch/${title.id}`} className="x-play">
                          <PlayIcon size={19} />
                          Play free
                        </Link>
                        <div className="x-hover-row">
                          <button
                            type="button"
                            className="x-save"
                            onClick={() => toggle(title.id)}
                            aria-label={saved ? `Remove ${title.name} from My List` : `Save ${title.name} to My List`}
                          >
                            {saved ? <CheckIcon size={16} /> : <BookmarkIcon size={16} />}
                            {saved ? "Saved" : "Save"}
                          </button>
                          <button
                            type="button"
                            className="x-share"
                            onClick={() => void share(title)}
                            aria-label={`Share ${title.name}`}
                          >
                            {sharedId === title.id ? <CheckIcon size={16} /> : <ShareIcon size={16} />}
                          </button>
                        </div>
                      </div>

                      <div className="x-art-foot">
                        <span>{views ? `${views} views` : title.kind}</span>
                        <span>{title.runtime || yearLabel(title)}</span>
                      </div>
                    </div>

                    <div className="x-body">
                      <h3>
                        <Link to={`/title/${title.id}`}>{displayName(title)}</Link>
                      </h3>
                      <p className="x-sub">
                        {title.amharic
                          ? title.amharic
                          : title.genres.length > 0
                            ? title.genres.slice(0, 2).join(" · ")
                            : title.kind}
                      </p>
                      <div className="x-tags">
                        {title.languages[0] ? <span>{title.languages[0]}</span> : null}
                        <span>{yearLabel(title)}</span>
                        <span>{title.rating}</span>
                      </div>
                      <div className="x-list-actions">
                        <Link to={`/watch/${title.id}`} className="x-list-play">
                          <PlayIcon size={15} />
                          Play free
                        </Link>
                        <button type="button" onClick={() => toggle(title.id)}>
                          {saved ? <CheckIcon size={15} /> : <BookmarkIcon size={15} />}
                          {saved ? "Saved" : "Save"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>

            {visible < results.length ? (
              <section className="x-more">
                <span>
                  Loaded {shown.length} of {results.length} titles
                </span>
                <div className="x-progress" aria-hidden="true">
                  <span style={{ width: `${Math.round((shown.length / results.length) * 100)}%` }} />
                </div>
                <button type="button" className="x-more-btn" onClick={() => setVisible((count) => count + PAGE_SIZE)}>
                  Load more films
                </button>
              </section>
            ) : (
              <p className="x-end-note">
                That is all {results.length} {results.length === 1 ? "title" : "titles"} for this search.
              </p>
            )}
          </>
        ) : (
          <div className="empty-state">
            <h2>No titles match</h2>
            <p>Try fewer filters, another language, or a wider era. The catalog grows every week.</p>
            <button type="button" className="btn-primary" onClick={reset}>
              Reset search
            </button>
          </div>
        )}

        <section className="x-band">
          <div>
            <span className="x-band-kicker">Free, source-linked catalog</span>
            <p>
              Every result plays from the publisher's own platform. No subscription, no rental, and no
              re-uploads — EthioFlex links to the source.
            </p>
          </div>
          <div className="x-band-actions">
            <Link to="/about#how" className="x-band-secondary">
              How playback works
            </Link>
            <Link to="/about#creators" className="x-band-primary">
              For filmmakers
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
