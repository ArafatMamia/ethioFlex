import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FEATURED, TITLES, displayName, getTitle, viewsLabel, yearLabel } from "../data/catalog";
import { useList } from "../lib/list";
import {
  PROGRESS_EVENT,
  getResumeProgress,
  minutesLeft,
  progressPercent,
  type WatchProgress,
} from "../lib/progress";
import { usePWA } from "../lib/pwa";
import { usePageTitle } from "../lib/usePageTitle";
import {
  CheckIcon,
  DownloadIcon,
  GlobeIcon,
  InfoIcon,
  PlayIcon,
  PlusIcon,
} from "../components/Icons";

export function Home() {
  usePageTitle();
  const { isSaved, toggle } = useList();
  const { canInstall, installed, install } = usePWA();
  const [resume, setResume] = useState<WatchProgress | undefined>(() => getResumeProgress());
  const [heroIndex, setHeroIndex] = useState(0);
  const [sliding, setSliding] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const refresh = () => setResume(getResumeProgress());
    window.addEventListener(PROGRESS_EVENT, refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, refresh);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  const resumeTitle = resume ? getTitle(resume.id) : undefined;
  const amharic = TITLES.filter((title) => title.languages.includes("Amharic"));

  const heroSlides =
    [...amharic]
      .filter((title) => title.views !== undefined)
      .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
      .slice(0, 6);
  const slides = heroSlides.length > 0 ? heroSlides : [FEATURED];
  const hero = slides[heroIndex % slides.length] ?? FEATURED;
  const heroSaved = isSaved(hero.id);
  const heroGenres = hero.genres.length > 0 ? hero.genres.slice(0, 2).join(" / ") : hero.kind;
  const heroViews = viewsLabel(hero.views);
  const heroSynopsis = hero.synopsisIsGenerated
    ? "A complete Amharic feature, free to watch from its original publisher."
    : hero.synopsis.replace(/\s+/g, " ").slice(0, 260);

  const goToHero = useCallback((index: number) => {
    setSliding(true);
    window.setTimeout(() => {
      setHeroIndex(((index % slides.length) + slides.length) % slides.length);
      setSliding(false);
    }, 320);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = window.setInterval(() => {
      if (!document.hidden && !paused) {
        setSliding(true);
        window.setTimeout(() => {
          setHeroIndex((prev) => (prev + 1) % slides.length);
          setSliding(false);
        }, 320);
      }
    }, 8000);
    return () => window.clearInterval(timer);
  }, [slides.length, paused]);

  const byViews = (list: typeof TITLES) =>
    [...list].sort((a, b) => (b.views ?? 0) - (a.views ?? 0) || a.name.localeCompare(b.name));
  const byNewest = (list: typeof TITLES) =>
    [...list].sort(
      (a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "") || b.year - a.year
    );

  const drama = amharic.filter((title) => title.genres.includes("Drama"));
  const music = amharic.filter((title) => title.genres.includes("Music"));
  // Full features from Sodere's free collection; kept in the order the publisher lists them.
  const freeFull = amharic.filter((title) => title.sourceName === "Sodere");

  const shelves = [
    {
      id: "trending-amharic",
      title: "Trending in Amharic cinema",
      ranked: true,
      href: "/explore?languages=Amharic&sort=views",
      titles: byViews(amharic).slice(0, 10),
      total: amharic.length,
    },
    {
      id: "amharic-drama",
      title: "Beloved Amharic dramas",
      ranked: false,
      href: "/explore?languages=Amharic&genres=Drama",
      titles: byViews(drama).slice(0, 5),
      total: drama.length,
    },
    {
      id: "new-amharic",
      title: "New in Amharic cinema",
      ranked: false,
      href: "/explore?languages=Amharic&sort=newest",
      titles: byNewest(amharic).slice(0, 5),
      total: amharic.length,
    },
    {
      id: "amharic-music",
      title: "Amharic music & performance",
      ranked: false,
      href: "/explore?languages=Amharic&genres=Music",
      titles: byViews(music).slice(0, 5),
      total: music.length,
    },
    {
      id: "free-full",
      title: "Full films, no account needed",
      ranked: false,
      href: "/explore?languages=Amharic&sort=newest",
      titles: freeFull.slice(0, 5),
      total: freeFull.length,
    },
  ];

  return (
    <div className="home-v2">
      <section
        className={`hero-v2${sliding ? " is-sliding" : ""}`}
        aria-labelledby="hero-v2-title"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          className="hero-v2-bg"
          style={{ backgroundImage: `url(${hero.poster})` }}
          aria-hidden="true"
        />
        <div className="hero-v2-scrim" aria-hidden="true" />

        {slides.length > 1 ? (
          <>
            <button
              type="button"
              className="hero-nav hero-nav-prev"
              aria-label="Previous featured film"
              onClick={() => goToHero(heroIndex - 1)}
            >
              ‹
            </button>
            <button
              type="button"
              className="hero-nav hero-nav-next"
              aria-label="Next featured film"
              onClick={() => goToHero(heroIndex + 1)}
            >
              ›
            </button>
          </>
        ) : null}

        <div className="hero-v2-inner">
          <div className="hero-v2-copy">
            <div className="hero-badges">
              <span className="hero-badge hero-badge-license">
                <CheckIcon size={13} />
                {hero.rights ?? "Free to watch"}
              </span>
              <span className="hero-badge hero-badge-free">100% Free</span>
              <span className="hero-badge hero-badge-plain">{hero.category}</span>
              <span className="hero-badge hero-badge-plain">{hero.rating}</span>
            </div>

            <div className="hero-title-block">
              <div className="hero-eyebrow-row">
                <span className="hero-premiere">Spotlight Premiere</span>
                {hero.amharic ? (
                  <span className="hero-amharic" lang="am">
                    {hero.amharic}
                  </span>
                ) : null}
              </div>
              <h1 id="hero-v2-title">{displayName(hero)}</h1>
            </div>

            <div className="hero-meta">
              <span>{yearLabel(hero)}</span>
              <span>{hero.runtime}</span>
              <span>{heroGenres}</span>
              {heroViews ? <span className="hero-views">{heroViews} views</span> : null}
            </div>

            <p className="hero-synopsis">{heroSynopsis}</p>

            <div className="hero-audio">
              <span>
                <strong>{hero.languages.join(" & ")}</strong> original audio
              </span>
              <span className="hero-audio-dot" aria-hidden="true">
                •
              </span>
              <span>
                {hero.subtitles.length > 0
                  ? `${hero.subtitles.join(", ")} subtitles`
                  : "Streaming from the original publisher"}
              </span>
            </div>

            <div className="hero-actions">
              <Link to={`/watch/${hero.id}`} className="btn-primary hero-play">
                <PlayIcon size={22} />
                Watch Free Now
              </Link>
              <button type="button" className="btn-secondary hero-list" onClick={() => toggle(hero.id)}>
                {heroSaved ? <CheckIcon size={18} /> : <PlusIcon size={18} />}
                {heroSaved ? "In My List" : "Add to My List"}
              </button>
              <Link to={`/title/${hero.id}`} className="hero-details">
                <InfoIcon size={18} />
                More Details
              </Link>
            </div>
          </div>

          {slides.length > 1 ? (
            <div className="hero-dots" role="tablist" aria-label="Featured films">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={i === heroIndex}
                  aria-label={`Show ${displayName(s)}`}
                  className={`hero-dot${i === heroIndex ? " is-active" : ""}`}
                  onClick={() => goToHero(i)}
                />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <div className="home-v2-pills">
        <div className="home-pills-row">
          <div className="home-pills-scroll">
            <Link to="/explore?languages=Amharic" className="filter-pill is-active">
              All Amharic cinema
            </Link>
            <Link to="/explore?languages=Amharic&sort=views" className="filter-pill">
              Top viewed
            </Link>
            <Link to="/explore?languages=Amharic&sort=newest" className="filter-pill">
              New releases
            </Link>
            <Link to="/explore?languages=Amharic&genres=Drama" className="filter-pill">
              Drama
            </Link>
            <Link to="/explore?languages=Amharic&genres=Comedy" className="filter-pill">
              Comedy
            </Link>
            <Link to="/explore?languages=Amharic&genres=Music" className="filter-pill">
              Music
            </Link>
            <Link to="/explore?languages=Amharic&genres=Family" className="filter-pill">
              Family
            </Link>
          </div>
          <Link to="/explore?languages=Amharic" className="home-pills-filter">
            <span aria-hidden="true">☰</span>
            Filter catalogue
          </Link>
        </div>
      </div>

      {resume && resumeTitle ? (
        <section className="resume-strip" aria-label="Continue watching">
          <div className="resume-main">
            <Link to={`/watch/${resumeTitle.id}`} className="resume-thumb" aria-hidden="true" tabIndex={-1}>
              <img src={resumeTitle.poster} alt="" />
              <span className="resume-play">
                <PlayIcon size={18} />
              </span>
            </Link>
            <div className="resume-copy">
              <span className="resume-kicker">Continue watching</span>
              <Link to={`/watch/${resumeTitle.id}`} className="resume-name">
                {displayName(resumeTitle)}
              </Link>
            </div>
          </div>
          <div className="resume-progress">
            <div className="resume-meta">
              <span>
                {minutesLeft(resume)} min left of {Math.max(1, Math.round(resume.duration / 60))} min
              </span>
              <strong>{progressPercent(resume)}% completed</strong>
            </div>
            <div className="resume-bar" aria-hidden="true">
              <span style={{ width: `${progressPercent(resume)}%` }} />
            </div>
          </div>
          <Link to={`/watch/${resumeTitle.id}`} className="resume-btn">
            <PlayIcon size={17} />
            Resume
          </Link>
        </section>
      ) : null}

      <div className="home-v2-body">
        {shelves.map((collection) => {
          const titles = collection.titles;
          if (titles.length === 0) return null;
          return (
            <section className="shelf" key={collection.id} aria-labelledby={`shelf-${collection.id}`}>
              <div className="shelf-head">
                <div className="shelf-title">
                  <span className="shelf-bar" aria-hidden="true" />
                  <h2 id={`shelf-${collection.id}`}>{collection.title}</h2>
                  {collection.ranked ? <span className="shelf-chip">Top 10</span> : null}
                </div>
                <Link to={collection.href} className="shelf-more">
                  {collection.ranked ? "See all" : `Explore all ${collection.total}`}
                  <span aria-hidden="true">›</span>
                </Link>
              </div>

              <div className="shelf-grid">
                {titles.map((title, index) => (
                  <Link
                    key={title.id}
                    to={`/title/${title.id}`}
                    className="shelf-card"
                    aria-label={`${title.name}, ${title.year} ${title.kind}`}
                  >
                    <div className="shelf-art">
                      <img src={title.poster} alt={`${title.name} artwork`} loading="lazy" decoding="async" />
                      <span className="shelf-art-scrim" aria-hidden="true" />
                      <span className="shelf-free">
                        <CheckIcon size={11} />
                        Free
                      </span>
                      <span className="shelf-play" aria-hidden="true">
                        <PlayIcon size={22} />
                      </span>
                      {collection.ranked ? (
                        <span className="shelf-rank" aria-hidden="true">
                          {index + 1}
                        </span>
                      ) : null}
                    </div>
                    <div className="shelf-meta">
                      <span className="shelf-kicker">
                        {title.languages[0] ?? title.category}
                        {title.genres[0] ? ` • ${title.genres[0]}` : ` • ${title.kind}`}
                      </span>
                      <h3>{displayName(title)}</h3>
                      <div className="shelf-sub">
                        <span>
                          {yearLabel(title)} • {title.runtime}
                        </span>
                        {title.views ? <span className="shelf-views">{viewsLabel(title.views)}</span> : null}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}

        <section className="home-band" aria-labelledby="home-band-title">
          <div className="home-band-icon" aria-hidden="true">
            <GlobeIcon size={26} />
          </div>
          <div className="home-band-copy">
            <span className="home-band-eyebrow">Free, source-linked catalog</span>
            <h2 id="home-band-title">Every Amharic film, still free at its source.</h2>
            <p>
              {amharic.length} Amharic features collected from the Ethiopian publisher channels that host
              them. Every title links back to its original upload — no subscription, no re-uploads, no
              paywall.
            </p>
            <div className="home-band-actions">
              <Link to="/explore?languages=Amharic" className="btn-primary">
                Browse all {amharic.length} films
              </Link>
              {canInstall && !installed ? (
                <button type="button" className="btn-secondary" onClick={() => void install()}>
                  <DownloadIcon size={17} />
                  Install the app
                </button>
              ) : (
                <Link to="/about#install" className="btn-secondary">
                  Install the app
                </Link>
              )}
            </div>
          </div>
          <ul className="home-band-facts">
            <li>
              <strong>{amharic.length}</strong>
              <span>films indexed</span>
            </li>
            <li>
              <strong>0 birr</strong>
              <span>to watch</span>
            </li>
          </ul>
        </section>

        <section className="home-cta" aria-labelledby="home-cta-title">
          <div className="home-cta-icon" aria-hidden="true">
            <PlayIcon size={28} />
          </div>
          <div className="home-cta-copy">
            <span className="home-cta-eyebrow">For creators</span>
            <h2 id="home-cta-title">Are you an Ethiopian filmmaker or diaspora creator?</h2>
            <p>
              Your film already lives on your own channel. EthioFlex indexes it, links viewers to your
              upload, and keeps playback and credit with you — no re-uploading, no revenue split.
            </p>
          </div>
          <div className="home-cta-actions">
            <Link to="/creators" className="btn-primary">
              How indexing works
            </Link>
            <Link to="/creators#how" className="btn-secondary">
              Creator guide
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
