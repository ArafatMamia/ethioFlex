import { useEffect, useState, type FormEvent } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { usePWA } from "../lib/pwa";
import {
  BookmarkIcon,
  CompassIcon,
  GridIcon,
  HomeIcon,
  LogoMark,
  OfflineIcon,
  SearchIcon,
} from "./Icons";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/explore", label: "Explore & Search" },
  { to: "/creators", label: "Filmmaker Portal" },
  { to: "/creators#diaspora", label: "Diaspora Community" },
];

export function Layout() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const { online, updateReady, applyUpdate } = usePWA();
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (hash) {
      const timer = window.setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: "instant" as ScrollBehavior });
      }, 60);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    const term = query.trim();
    navigate(term ? `/explore?q=${encodeURIComponent(term)}` : "/explore");
  };

  return (
    <div className="app-shell">
      <header className={`topbar${scrolled ? " is-scrolled" : ""}`}>
        <div className="topbar-inner">
          <Link to="/" className="brand" aria-label="EthioFlex home">
            <LogoMark size={30} />
            <span className="brand-word">EthioFlex</span>
          </Link>

          <nav className="topnav" aria-label="Primary">
            {NAV.map((item) => {
              if (item.to.startsWith("/creators")) {
                const active =
                  pathname === "/creators" &&
                  (item.to.includes("#diaspora") ? hash === "#diaspora" : hash !== "#diaspora");
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`topnav-link${active ? " active" : ""}`}
                  >
                    {item.label}
                  </Link>
                );
              }
              return (
                <NavLink key={item.to} to={item.to} end={item.to === "/"} className="topnav-link">
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <div className="topbar-actions">
            <form className="header-search" role="search" onSubmit={submitSearch}>
              <SearchIcon size={18} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search films, creators, actors..."
                aria-label="Search EthioFlex"
              />
            </form>
            <Link to="/submit" className="header-submit">
              <span aria-hidden="true">☁</span>
              <span>Submit Film</span>
            </Link>
            <Link to="/explore" className="icon-btn mobile-only" aria-label="Search the catalog">
              <SearchIcon size={21} />
            </Link>
            <Link to="/list" className="profile" aria-label="My List">
              <span className="profile-avatar" aria-hidden="true">
                E
              </span>
              <span className="profile-caret" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      {!online ? (
        <div className="status-banner" role="status">
          <OfflineIcon size={17} />
          <span>You are offline. Saved pages still work — playback needs a connection.</span>
        </div>
      ) : null}

      {updateReady ? (
        <div className="status-banner is-update" role="status">
          <span>A new version of EthioFlex is ready.</span>
          <button type="button" onClick={applyUpdate}>
            Refresh
          </button>
        </div>
      ) : null}

      <main className="app-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <Link to="/" className="brand">
              <LogoMark size={26} />
              <span className="brand-word">EthioFlex</span>
            </Link>
            <p>
              EthioFlex brings free Amharic cinema from Ethiopian publishers into one catalog — discover here
              and watch at the source.
            </p>
            <p className="footer-tagline">One destination. Multiple sources. Unlimited discovery.</p>
            <span className="free-pill">Free · Source-linked</span>
          </div>
          <div className="footer-col">
            <h3>Explore</h3>
            <Link to="/browse">Browse discovery</Link>
            <Link to="/explore">Search catalogue</Link>
            <Link to="/explore?languages=Amharic">Amharic films</Link>
            <Link to="/explore?languages=Amharic&sort=views">Top 10 today</Link>
          </div>
          <div className="footer-col">
            <h3>Creators &amp; Ads</h3>
            <Link to="/creators">Filmmaker portal</Link>
            <Link to="/submit">Submit a film</Link>
            <Link to="/creators#how">Indexing rules</Link>
            <Link to="/creators#diaspora">Diaspora community</Link>
            <Link to="/about#source-policy">Source &amp; usage policy</Link>
          </div>
          <div className="footer-col">
            <h3>Policy &amp; Trust</h3>
            <Link to="/about">About EthioFlex</Link>
            <Link to="/about#how">How it works</Link>
            <Link to="/about#install">Install the app</Link>
            <Link to="/creators">For filmmakers</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} EthioFlex. Films are collected from free public sources and play at the
            original platform.
          </span>
          <span>Made in Ethiopia · Addis Ababa</span>
        </div>
      </footer>

      <nav className="tabbar" aria-label="Mobile">
        <NavLink to="/" end className="tab">
          <HomeIcon size={22} />
          <span>Home</span>
        </NavLink>
        <NavLink to="/browse" className="tab">
          <GridIcon size={21} />
          <span>Browse</span>
        </NavLink>
        <NavLink to="/explore" className="tab">
          <CompassIcon size={22} />
          <span>Explore</span>
        </NavLink>
        <NavLink to="/list" className="tab">
          <BookmarkIcon size={21} />
          <span>My List</span>
        </NavLink>
      </nav>
    </div>
  );
}
