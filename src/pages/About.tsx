import { Link } from "react-router-dom";
import { usePWA } from "../lib/pwa";
import { usePageTitle } from "../lib/usePageTitle";
import {
  DownloadIcon,
  GlobeIcon,
  PlayIcon,
  SearchIcon,
  SparkIcon,
} from "../components/Icons";

const FEATURES = [
  {
    title: "Free sources only",
    body: "EthioFlex collects from free, publicly accessible platforms — today official YouTube movie channels and the Internet Archive, with more free sources added over time — never paid streaming services.",
  },
  {
    title: "One catalog",
    body: "Films and video content scattered across apps and channels are organized in a single, searchable place.",
  },
  {
    title: "Smart categories",
    body: "Explore Ethiopian, Hollywood and Bollywood cinema — then narrow by language, genre, country, release year and popularity.",
  },
  {
    title: "Search that respects context",
    body: "Search by title, filmmaker, channel, language or genre, and combine filters to narrow the whole catalog.",
  },
  {
    title: "Watch at the source",
    body: "Playback opens or embeds the original video on its source platform, where that platform permits embedding.",
  },
  {
    title: "No re-uploading",
    body: "EthioFlex does not host or mirror films. Views, ads and credit stay with the channel or publisher that made them available.",
  },
  {
    title: "Your own list",
    body: "Save favorites and build a personal watchlist that stays on your device, ready for the next free evening.",
  },
  {
    title: "Free to use",
    body: "No subscription and no paywall. Discovery on EthioFlex is supported by advertising and partnerships.",
  },
  {
    title: "Installable PWA",
    body: "Browse on phone, tablet or desktop, and install EthioFlex straight from the browser — no app store required.",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Collect",
    body: "Find full films published free on platforms such as YouTube and the Internet Archive, then record who published them and where they play.",
  },
  {
    number: "02",
    title: "Organize",
    body: "Tag every entry by language, genre, country, release year and popularity so the catalog is easy to navigate.",
  },
  {
    number: "03",
    title: "Discover",
    body: "Search and browse everything in one place, with filters that follow how viewers actually choose something to watch.",
  },
  {
    number: "04",
    title: "Watch",
    body: "Open or embed the original video from its source platform, where the platform and the publisher allow it.",
  },
];

const SOURCES = [
  "YouTube channels that publish their own full films and permit embedding",
  "Internet Archive, limited to films that are public domain by age",
  "Filmmaker, studio and film-festival channels",
];

const LISTING_RULES = [
  "100,000 views or more on YouTube (25,000 downloads on the Internet Archive, which counts downloads rather than views)",
  "45 minutes or longer, so the record is an actual full film rather than a clip",
  "Likes checked as an engagement signal, and the video must still be publicly playable",
  "Embedding enabled by the publisher, so EthioFlex can play it from the source",
  "A stated language and an official publisher channel with a public, authorized upload",
];

/** Each platform defines what EthioFlex may offer; no source is treated like another. */
const SOURCE_CAPABILITIES = [
  {
    source: "YouTube channels",
    streaming: "Streams in EthioFlex when embedding is enabled",
    download: "Not offered — no download action is shown",
    external: "Opens at the publisher’s watch page",
  },
  {
    source: "Internet Archive",
    streaming: "Streams in EthioFlex through the Archive player",
    download: "Offered — the Archive hosts a downloadable public-domain file",
    external: "Opens at the Archive item page",
  },
  {
    source: "Telegram",
    streaming: "Not streamed",
    download: "Not offered",
    external: "Not linked as a source — discovery only",
  },
];

const DISCOVERY_SOURCES = [
  "Ethiopian movie sites and directories such as Videobet, ETHMDb, Ethiepic, Feta Cinema and Kana Cinema — used to find titles and channels, not treated as free sources",
  "Social platforms where publishers post films themselves (Facebook Watch, TikTok, Vimeo, Dailymotion, Telegram) — listed only once an official publisher upload is confirmed",
  "Telegram film channels — checked, but the large Ethiopian movie channels there distribute copies they do not own, so they are not indexed",
];

const AUDIENCE = [
  "Viewers looking for free movies",
  "Ethiopian and diaspora audiences",
  "People who do not want another subscription",
  "Filmmakers and channels that publish free content",
  "Anyone exploring African and independent cinema",
];

const ROADMAP = [
  {
    phase: "Phase 1",
    title: "Collect",
    body: "Build the first catalog from free Ethiopian, Hollywood and Bollywood sources, with full language and genre tags.",
  },
  {
    phase: "Phase 2",
    title: "Organize",
    body: "Strengthen country, release-year and popularity signals, improve unified search, and grow source partnerships.",
  },
  {
    phase: "Phase 3",
    title: "Reach",
    body: "Expand language coverage and make EthioFlex the default starting point for free movies worldwide.",
  },
];

const BRAND = [
  ["Name", "EthioFlex"],
  ["Category", "Free movie aggregator and discovery"],
  ["Platform", "Progressive Web App"],
  ["Business model", "Free, ad-supported, source-linked"],
  ["Primary market", "Ethiopia and the diaspora"],
  ["Catalog scope", "Ethiopian, Hollywood, Bollywood"],
  ["Core value", "Every free movie, one search away"],
];

export function About() {
  usePageTitle("About");
  const { canInstall, installed, install } = usePWA();

  return (
    <div className="about">
      <section className="about-hero">
        <span className="eyebrow">
          <SparkIcon size={14} />
          About EthioFlex
        </span>
        <h1>Your world of free movies.</h1>
        <p className="about-tagline">Discover. Explore. Watch.</p>
        <p className="about-lede">
          EthioFlex is a free movie aggregation and discovery platform. It brings films from multiple free
          online sources — YouTube, free movie apps, public video sites and online film archives — into one
          convenient destination. One destination. Multiple sources. Unlimited discovery.
        </p>
        <div className="about-actions">
          <Link to="/browse" className="btn-primary">
            <PlayIcon size={18} />
            Browse free movies
          </Link>
          <a href="#how" className="btn-secondary">
            How it works
          </a>
        </div>
        <div className="about-stats">
          <div>
            <strong>0</strong>
            <span>birr to watch</span>
          </div>
          <div>
            <strong>1</strong>
            <span>place to search free films</span>
          </div>
          <div>
            <strong>0</strong>
            <span>re-uploads or mirrors</span>
          </div>
          <div>
            <strong>PWA</strong>
            <span>installs from the browser</span>
          </div>
        </div>
      </section>

      <section className="about-section">
        <div className="section-heading">
          <span className="eyebrow">What is EthioFlex?</span>
          <h2>A library card for the free web.</h2>
        </div>
        <div className="about-two-col">
          <div className="prose">
            <p>
              Free movies are everywhere — YouTube channels, public archives, filmmaker pages — but they are
              hard to find and harder to compare. EthioFlex gathers the listings, not the files, and puts them
              behind one clear, modern catalog.
            </p>
            <p>
              Every entry keeps its source: the platform and publisher behind it. When you press play, EthioFlex
              opens or embeds that original video where the platform permits it. The publisher keeps the view,
              the advertising and the credit; EthioFlex makes it discoverable.
            </p>
          </div>
          <div className="about-cards">
            <article className="about-card">
              <GlobeIcon size={22} />
              <h3>Vision</h3>
              <p>
                Make free cinema as easy to browse as paid streaming — Ethiopian, Hollywood and Bollywood
                films, all in one catalog.
              </p>
            </article>
            <article className="about-card">
              <SparkIcon size={22} />
              <h3>Mission</h3>
              <p>
                To make free entertainment easier to discover and accessible to everyone by connecting movie
                lovers with content available across the internet.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="about-section">
        <div className="section-heading">
          <span className="eyebrow">Core features</span>
          <h2>Built for discovery, not re-hosting.</h2>
        </div>
        <div className="feature-grid">
          {FEATURES.map((feature) => (
            <article className="feature-card" key={feature.title}>
              <h3>{feature.title}</h3>
              <p>{feature.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about-section" id="how">
        <div className="section-heading">
          <span className="eyebrow">How it works</span>
          <h2>Collect. Organize. Discover. Watch.</h2>
          <p className="section-note">
            Four steps, one goal: make free entertainment easier to find and easier to trust.
          </p>
        </div>
        <div className="steps">
          {STEPS.map((step) => (
            <article className="step" key={step.number}>
              <span className="step-number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
          ))}
        </div>
        <div className="sources-block">
          <h3>Where the catalog comes from</h3>
          <ul className="check-list">
            {SOURCES.map((source) => (
              <li key={source}>{source}</li>
            ))}
          </ul>
          <h3>What we require before listing a film</h3>
          <ul className="check-list">
            {LISTING_RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
          <h3>What each source is allowed to do</h3>
          <p className="section-note">
            Sources differ, so EthioFlex records their capabilities instead of assuming they all behave alike:
            streaming, download, external playback and embedding are granted per source, and a download button
            appears only where the platform itself offers the file.
          </p>
          <dl className="brand-table">
            {SOURCE_CAPABILITIES.map((entry) => (
              <div key={entry.source}>
                <dt>{entry.source}</dt>
                <dd>
                  {entry.streaming} · {entry.download} · {entry.external}
                </dd>
              </div>
            ))}
          </dl>
          <h3>Directories we watch, not sources we stream</h3>
          <ul className="check-list is-muted">
            {DISCOVERY_SOURCES.map((source) => (
              <li key={source}>{source}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="about-section" id="business">
        <div className="section-heading">
          <span className="eyebrow">Business model</span>
          <h2>Free for viewers. Fair to publishers.</h2>
          <p className="section-note">
            EthioFlex is ad-supported. Playback happens on the source platform, so its ads and terms still
            apply; EthioFlex earns from its own sponsorships and discovery placements.
          </p>
        </div>
        <div className="split-list">
          <div className="panel">
            <h3>Revenue streams</h3>
            <ul className="check-list">
              <li>Display advertising on discovery pages</li>
              <li>Sponsored collections and placements</li>
              <li>Promotions for free channels and film catalogues</li>
              <li>Partnerships with festivals, studios and distributors</li>
              <li>Referral and affiliate programmes where offered</li>
            </ul>
          </div>
          <div className="panel">
            <h3>Who it is for</h3>
            <ul className="dot-list">
              {AUDIENCE.map((group) => (
                <li key={group}>{group}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="about-section">
        <div className="section-heading">
          <span className="eyebrow">Platform strategy</span>
          <h2>Start with free cinema. Grow the catalog.</h2>
        </div>
        <div className="roadmap">
          {ROADMAP.map((phase) => (
            <article className="roadmap-card" key={phase.phase}>
              <span className="roadmap-phase">{phase.phase}</span>
              <h3>{phase.title}</h3>
              <p>{phase.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about-section" id="creators">
        <div className="creator-band">
          <div>
            <span className="eyebrow">For filmmakers &amp; channels</span>
            <h2>Your video stays yours. We send viewers to it.</h2>
            <p>
              If you publish full films or series free on YouTube, Vimeo or your own site, EthioFlex can list
              the title with its poster, synopsis, language and source link. We do not re-upload, mirror or
              strip the source platform&apos;s advertising.
            </p>
          </div>
          <div className="creator-actions">
            <span className="badge badge-gold">Free source listings open at launch</span>
            <Link to="/about#install" className="btn-secondary">
              Explore the platform
            </Link>
          </div>
        </div>
      </section>

      <section className="about-section" id="brand">
        <div className="section-heading">
          <span className="eyebrow">Brand identity</span>
          <h2>Every free movie, one search away.</h2>
        </div>
        <dl className="brand-table">
          {BRAND.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="about-section" id="install">
        <div className="install-band">
          <div>
            <span className="eyebrow">Progressive Web App</span>
            <h2>Install EthioFlex like an app — no store, no download size.</h2>
            <p>
              EthioFlex runs in your browser and installs to your home screen. It opens full screen, keeps the
              catalog available when the connection drops, and updates itself.
            </p>
            <div className="about-actions">
              {canInstall && !installed ? (
                <button type="button" className="btn-primary" onClick={() => void install()}>
                  <DownloadIcon size={18} />
                  Install EthioFlex
                </button>
              ) : (
                <span className="install-state">
                  {installed ? "EthioFlex is installed on this device." : "Use your browser's install option below."}
                </span>
              )}
            </div>
          </div>
          <ol className="install-steps">
            <li>
              <strong>Android / Chrome</strong>
              <span>Open the menu and choose “Install app” or “Add to Home screen”.</span>
            </li>
            <li>
              <strong>iPhone / iPad</strong>
              <span>In Safari, tap Share, then “Add to Home Screen”.</span>
            </li>
            <li>
              <strong>Desktop</strong>
              <span>Use the install icon in the address bar, or the Install button in the header.</span>
            </li>
          </ol>
        </div>
      </section>

      <section className="about-close">
        <SearchIcon size={22} />
        <h2>Stop searching ten apps for one movie.</h2>
        <p>
          EthioFlex brings free films and video content into one catalog, then sends you to the source to watch.
          No subscription, no re-uploads, no guesswork.
        </p>
        <Link to="/browse" className="btn-primary">
          Find something free
        </Link>
      </section>
    </div>
  );
}
