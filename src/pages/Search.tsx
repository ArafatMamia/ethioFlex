import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { LANGUAGES_WITH_CONTENT, TITLES, searchTitles } from "../data/catalog";
import { TitleCard } from "../components/TitleCard";
import { usePageTitle } from "../lib/usePageTitle";
import { SearchIcon, CloseIcon } from "../components/Icons";

const SUGGESTIONS = ["Comedy", "Drama", "Documentary", "Amharic", "2024", "Action"];
const TRENDING = TITLES.slice(0, 6).map((title) => title.id);

export function Search() {
  const [params, setParams] = useSearchParams();
  const initial = params.get("q") ?? "";
  const [query, setQuery] = useState(initial);

  usePageTitle(initial ? `Search “${initial}”` : "Search");

  useEffect(() => {
    setQuery(params.get("q") ?? "");
  }, [params]);

  const results = useMemo(() => searchTitles(query), [query]);
  const active = query.trim().length > 0;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const term = query.trim();
    setParams(term ? { q: term } : {}, { replace: true });
  };

  const runSuggestion = (term: string) => {
    setQuery(term);
    setParams({ q: term });
  };

  return (
    <div className="page search-page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Search</span>
          <h1>What do you want to watch?</h1>
          <p className="page-lede">
            Search the Amharic catalog by title, actor, director, channel, genre or language. Amharic script and
            English transliterations both work — or open <Link to="/explore">Explore</Link> to combine filters.
          </p>
        </div>
      </header>

      <form className="search-box" role="search" onSubmit={submit}>
        <SearchIcon size={22} />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Try “Selam”, “documentary”, “Gondar”…"
          aria-label="Search titles, people, genres and languages"
          autoFocus
        />
        {query ? (
          <button type="button" className="search-clear" onClick={() => setQuery("")} aria-label="Clear search">
            <CloseIcon size={18} />
          </button>
        ) : null}
      </form>

      <div className="search-suggestions">
        <span>Try</span>
        {SUGGESTIONS.map((term) => (
          <button key={term} type="button" className="chip" onClick={() => runSuggestion(term)}>
            {term}
          </button>
        ))}
      </div>

      {active ? (
        <section className="search-results" aria-live="polite">
          <div className="results-bar">
            <p>
              <strong>{results.length}</strong> {results.length === 1 ? "result" : "results"} for “{query.trim()}”
            </p>
            <Link to={`/explore?q=${encodeURIComponent(query.trim())}`} className="link-btn">
              Advanced filters
            </Link>
          </div>
          {results.length > 0 ? (
            <div className="poster-grid">
              {results.map((title) => (
                <TitleCard key={title.id} title={title} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h2>No matches yet</h2>
              <p>Check the spelling, or browse by genre and language instead.</p>
              <div className="empty-actions">
                <Link to="/explore?genres=Comedy" className="btn-secondary">
                  Comedy
                </Link>
                <Link to="/explore?languages=Amharic" className="btn-secondary">
                  Amharic titles
                </Link>
              </div>
            </div>
          )}
        </section>
      ) : (
        <>
          <section className="search-section">
            <h2>Browse by language</h2>
            <div className="chip-row">
              {LANGUAGES_WITH_CONTENT.map((language) => (
                <Link key={language} to={`/explore?languages=${encodeURIComponent(language)}`} className="chip">
                  {language}
                </Link>
              ))}
            </div>
          </section>
          <section className="search-section">
            <h2>Popular right now</h2>
            <div className="poster-grid">
              {TRENDING.map((id) => {
                const title = TITLES.find((entry) => entry.id === id);
                return title ? <TitleCard key={title.id} title={title} /> : null;
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
