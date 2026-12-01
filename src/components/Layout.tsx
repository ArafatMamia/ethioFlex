import { useEffect, useState, type FormEvent } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { usePWA } from "../lib/pwa";
import { useLang } from "../lib/i18n";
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
  { to: "/", key: "nav.home" },
  { to: "/explore", key: "nav.explore" },
  { to: "/creators", key: "nav.creators" },
  { to: "/creators#diaspora", key: "nav.diaspora" },
];

export function Layout() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const { online, updateReady, applyUpdate } = usePWA();
  const { lang, setLang, t } = useLang();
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
                    {t(item.key)}
                  </Link>
                );
              }
              return (
                <NavLink key={item.to} to={item.to} end={item.to === "/"} className="topnav-link">
                  {t(item.key)}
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
                placeholder={t("search.placeholder")}
                aria-label={t("search.aria")}
              />
            </form>
            <Link to="/submit" className="header-submit">
              <span aria-hidden="true">☁</span>
              <span>{t("nav.submit")}</span>
            </Link>
            <button
              type="button"
              className="lang-toggle"
              onClick={() => setLang(lang === "en" ? "am" : "en")}
              aria-label={t("lang.toggle")}
            >
              {lang === "en" ? "EN" : "አማ"}
            </button>
            <Link to="/explore" className="icon-btn mobile-only" aria-label="Search the catalog">
              <SearchIcon size={21} />
            </Link>
            <Link to="/list" className="profile" aria-label={t("nav.myList")}>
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
          <span>{t("footer.offline")}</span>
        </div>
      ) : null}

      {updateReady ? (
        <div className="status-banner is-update" role="status">
                      <span>{t("footer.update")}</span>
            <button type="button" onClick={applyUpdate}>
              {t("footer.refresh")}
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
            <p className="footer-tagline">{t("footer.tagline")}</p>
            <span className="free-pill">{t("footer.free")}</span>
          </div>
          <div className="footer-col">
            <h3>{t("footer.explore")}</h3>
            <Link to="/browse">{t("footer.browse")}</Link>
            <Link to="/explore">{t("footer.search")}</Link>
            <Link to="/explore?languages=Amharic">{t("footer.amharic")}</Link>
            <Link to="/explore?languages=Amharic&sort=views">{t("footer.top10")}</Link>
          </div>
          <div className="footer-col">
            <h3>{t("footer.creators")}</h3>
            <Link to="/creators">{t("footer.filmmakers")}</Link>
            <Link to="/submit">{t("footer.submit")}</Link>
            <Link to="/creators#how">{t("footer.indexing")}</Link>
            <Link to="/creators#diaspora">{t("footer.diaspora")}</Link>
            <Link to="/about#source-policy">{t("footer.sourcePolicy")}</Link>
          </div>
          <div className="footer-col">
            <h3>{t("footer.policy")}</h3>
            <Link to="/about">{t("footer.about")}</Link>
            <Link to="/about#how">{t("footer.how")}</Link>
            <Link to="/about#install">{t("footer.install")}</Link>
            <Link to="/creators">{t("footer.filmmakers")}</Link>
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
