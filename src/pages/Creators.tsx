import { Link } from "react-router-dom";
import { TITLES, displayName, viewsLabel, yearLabel } from "../data/catalog";
import { usePWA } from "../lib/pwa";
import { usePageTitle } from "../lib/usePageTitle";
import {
  CheckIcon,
  DownloadIcon,
  ExternalIcon,
  GlobeIcon,
  PlayIcon,
  SparkIcon,
} from "../components/Icons";

const ETHIOPIAN = TITLES.filter((title) => title.category === "Ethiopian");
const BOLLYWOOD = TITLES.filter((title) => title.category === "Bollywood");
const HOLLYWOOD = TITLES.filter((title) => title.category === "Hollywood");
const OFFICIAL = TITLES.filter((title) => title.rights?.startsWith("Official"));
const ARCHIVE = TITLES.filter((title) => title.rights?.startsWith("Public domain"));
const AMHARIC = TITLES.filter((title) => title.languages.includes("Amharic"));

const HERO_FILM =
  [...ETHIOPIAN]
    .filter((title) => title.views !== undefined)
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))[0] ?? TITLES[0];

const STEPS = [
  {
    number: "01",
    title: "Publish it free",
    body: "The film stays on your own YouTube channel, Vimeo page or website. EthioFlex does not host, mirror or re-upload video files.",
    note: "You keep copyright and any monetization",
  },
  {
    number: "02",
    title: "We record the listing",
    body: "Title, language, runtime, year, rights statement and source are taken from the publisher's public page — not invented or scraped from re-uploads.",
    note: "Non-exclusive, source-linked listing",
  },
  {
    number: "03",
    title: "Viewers watch at the source",
    body: "Playback stays on your platform, with your channel credited. The catalog sends viewers to the original stream and adds no paywall of its own.",
    note: "No subscription, no rental, no re-host",
  },
];

const ELIGIBLE = [
  "A complete film, episode or documentary — not a trailer or highlight clip.",
  "Free to watch from the publisher, with no rental or subscription wall.",
  "Published by the filmmaker, production company, distributor or a cultural archive.",
  "A public source page that can be linked, and embedded when the platform allows it.",
];

const NOT_ELIGIBLE = [
  "Re-uploads by third parties who do not hold the rights.",
  "Cam rips, mirrored copies or paywalled streams.",
  "Trailer-only, teaser or incomplete uploads.",
];

const FAQS = [
  {
    question: "Do I lose rights or exclusivity by being listed?",
    answer:
      "No. EthioFlex lists and links to films that are already public; it does not take ownership, an exclusive licence or control of your channel. You can keep distributing the film anywhere else.",
  },
  {
    question: "Will EthioFlex re-upload my film?",
    answer:
      "No. The platform does not host or mirror video files. Where the publisher permits it, the original player is embedded; otherwise the listing opens the source page.",
  },
  {
    question: "How does free playback work?",
    answer:
      "Every listed title is already free at its source. EthioFlex adds no subscription, rental or extra advertising layer; the publisher's own player and monetization stay in place.",
  },
  {
    question: "Can I submit a film through this page?",
    answer:
      "This build does not include an upload or submission inbox. The catalog currently grows from complete films that are already free on official publisher channels, with the listing details recorded from that public page.",
  },
  {
    question: "Does the catalog work outside Ethiopia?",
    answer:
      "Yes. EthioFlex is a browser-based PWA, so the catalog and search work worldwide. Actual playback depends on the source platform's availability in your country.",
  },
  {
    question: "What about older and public-domain films?",
    answer:
      `The catalog includes ${ARCHIVE.length} public-domain archive titles alongside ${OFFICIAL.length} official publisher uploads. Archive downloads are linked only when the archive itself offers them.`,
  },
];

export function Creators() {
  usePageTitle("Filmmakers & diaspora");
  const { canInstall, installed, install } = usePWA();
  const heroViews = viewsLabel(HERO_FILM.views);

  return (
    <div className="c-page">
      <div className="c-glow" aria-hidden="true" />

      <div className="c-wrap">
        <section className="c-hero">
          <div className="c-hero-copy">
            <span className="c-eyebrow">
              <span className="c-dot" aria-hidden="true" />
              Filmmaker &amp; diaspora hub
              <span className="c-eyebrow-alt" lang="am">
                የፊልም ባለሙያዎች
              </span>
            </span>

            <h1>
              Your film stays yours.
              <br />
              <span>We send viewers to it.</span>
            </h1>

            <p className="c-lede">
              EthioFlex is a free discovery catalog for Ethiopian, Hollywood and Bollywood cinema. If you
              publish a complete film free on your own channel, it can be listed with your title, language and
              source link — no rights transfer, no paywall, no re-upload.
            </p>

            <div className="c-actions">
              <a className="c-btn c-btn-primary" href="#how">
                <SparkIcon size={19} />
                See how listing works
              </a>
              <Link className="c-btn" to="/browse">
                <PlayIcon size={17} />
                Browse the catalog
              </Link>
            </div>

            <dl className="c-stats">
              <div>
                <dt>Free titles</dt>
                <dd>{TITLES.length}</dd>
              </div>
              <div>
                <dt>Ethiopian cinema</dt>
                <dd>{ETHIOPIAN.length}</dd>
              </div>
              <div>
                <dt>Official uploads</dt>
                <dd>{OFFICIAL.length}</dd>
              </div>
            </dl>
          </div>

          <div className="c-hero-visual">
            <div className="c-frame">
              <img src={HERO_FILM.poster} alt={`Still from ${HERO_FILM.name}`} />
              <span className="c-frame-scrim" aria-hidden="true" />

              <span className="c-frame-badge">
                <CheckIcon size={14} />
                Source-linked listing
              </span>

              <div className="c-frame-card">
                <div className="c-frame-icon">
                  <PlayIcon size={22} />
                </div>
                <div className="c-frame-copy">
                  <Link to={`/title/${HERO_FILM.id}`}>{displayName(HERO_FILM)}</Link>
                  <p>
                    {HERO_FILM.languages.join(" / ")} · {HERO_FILM.runtime} · {yearLabel(HERO_FILM)}
                    {heroViews ? ` · ${heroViews} views` : ""}
                  </p>
                </div>
                <span className="c-frame-tag">Free</span>
              </div>
            </div>
            <p className="c-frame-note">
              Example of a real catalog listing — artwork and details come from the publisher's own page.
            </p>
          </div>
        </section>

        <section className="c-section c-how" id="how">
          <div className="c-section-head">
            <div>
              <span className="c-kicker">Non-exclusive by design</span>
              <h2>How listing works</h2>
            </div>
            <p>
              A transparent, link-first catalog for filmmakers and channels that already publish free cinema.
              No contract, no transfer of rights, no advertising injected by EthioFlex.
            </p>
          </div>

          <div className="c-steps">
            {STEPS.map((step) => (
              <article className="c-step" key={step.number}>
                <span className="c-step-num">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                <span className="c-step-note">
                  <CheckIcon size={16} />
                  {step.note}
                </span>
              </article>
            ))}
          </div>
        </section>

        <section className="c-section c-eligibility">
          <div className="c-eligibility-main">
            <span className="c-kicker">What belongs in the catalog</span>
            <h2>Complete, free and published by the rights holder.</h2>
            <p>
              The catalog is curated for full-length viewing, not clips. Every record is checked against the
              publisher's page before it is listed.
            </p>

            <ul className="c-list c-list-good">
              {ELIGIBLE.map((item) => (
                <li key={item}>
                  <CheckIcon size={17} />
                  {item}
                </li>
              ))}
            </ul>

            <h3 className="c-subhead">Not listed</h3>
            <ul className="c-list c-list-bad">
              {NOT_ELIGIBLE.map((item) => (
                <li key={item}>
                  <span aria-hidden="true">×</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <aside className="c-archive-card">
            <span className="c-archive-icon">
              <GlobeIcon size={26} />
            </span>
            <span className="c-kicker">Cultural archives</span>
            <strong>{ARCHIVE.length}</strong>
            <p>
              Public-domain films are included from open archives, with the original archive page credited and
              downloaded only when the archive itself offers it.
            </p>
            <Link className="c-text-link" to="/explore?source=public">
              Explore the archive
              <ExternalIcon size={14} />
            </Link>
            <div className="c-archive-rule" />
            <span className="c-mini">
              {AMHARIC.length} Amharic titles · {ETHIOPIAN.length} Ethiopian titles
            </span>
          </aside>
        </section>

        <section className="c-section c-diaspora" id="diaspora">
          <div className="c-section-head">
            <div>
              <span className="c-kicker">Diaspora hub</span>
              <h2>One catalog, wherever you watch from.</h2>
            </div>
            <p>
              The same free catalog works in Addis Ababa, Washington, Toronto, London or Dubai. No account, no
              subscription, and an installable app shell.
            </p>
          </div>

          <div className="c-region-grid">
            <Link className="c-region" to="/explore?categories=Ethiopian">
              <span>Ethiopian</span>
              <strong>{ETHIOPIAN.length}</strong>
              <em>Amharic cinema and more</em>
            </Link>
            <Link className="c-region" to="/explore?categories=Bollywood">
              <span>Bollywood</span>
              <strong>{BOLLYWOOD.length}</strong>
              <em>Hindi films, free at source</em>
            </Link>
            <Link className="c-region" to="/explore?categories=Hollywood">
              <span>Hollywood</span>
              <strong>{HOLLYWOOD.length}</strong>
              <em>Classics and open archives</em>
            </Link>
            <Link className="c-region" to="/explore?source=public">
              <span>Public archive</span>
              <strong>{ARCHIVE.length}</strong>
              <em>Pre-1929 open films</em>
            </Link>
          </div>

          <div className="c-install">
            <span className="c-install-icon">
              <DownloadIcon size={24} />
            </span>
            <div>
              <h3>Keep the catalog on your home screen</h3>
              <p>
                EthioFlex installs as a PWA: full-screen browsing, a cached catalog and no app-store download.
              </p>
            </div>
            {canInstall && !installed ? (
              <button type="button" className="c-btn c-btn-primary" onClick={() => void install()}>
                <DownloadIcon size={17} />
                Install EthioFlex
              </button>
            ) : (
              <Link className="c-btn" to="/about#install">
                {installed ? "Installed on this device" : "How to install"}
              </Link>
            )}
          </div>
        </section>

        <section className="c-section c-faq">
          <div className="c-faq-head">
            <span className="c-kicker">Clear terms</span>
            <h2>Filmmaker questions</h2>
            <p>Rights, playback and what a listing on EthioFlex actually means.</p>
          </div>

          <div className="c-faq-list">
            {FAQS.map((item) => (
              <details className="c-faq-item" key={item.question}>
                <summary>
                  <span>{item.question}</span>
                  <span className="c-faq-plus" aria-hidden="true" />
                </summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="c-cta">
          <div>
            <span className="c-kicker">Start watching</span>
            <h2>Free cinema from Ethiopia and beyond.</h2>
            <p>Browse by language, genre or release era — every title links back to its publisher.</p>
          </div>
          <div className="c-cta-actions">
            <Link className="c-btn c-btn-primary" to="/browse">
              Browse films
            </Link>
            <Link className="c-btn" to="/about#how">
              How playback works
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
