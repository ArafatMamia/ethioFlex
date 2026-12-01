import { Link } from "react-router-dom";
import {
  CATEGORIES,
  COLLECTIONS,
  GENRES_WITH_CONTENT,
  LANGUAGES_WITH_CONTENT,
  TITLES,
  titlesById,
  type Category,
} from "../data/catalog";
import { TitleRow } from "../components/TitleRow";
import { usePageTitle } from "../lib/usePageTitle";
import { CompassIcon, SearchIcon } from "../components/Icons";

const TILE_TONES = [
  "linear-gradient(135deg, #3a0d10, #120607)",
  "linear-gradient(135deg, #1d2a3a, #0a0d12)",
  "linear-gradient(135deg, #2f2410, #0e0b06)",
  "linear-gradient(135deg, #0f2c25, #06100d)",
  "linear-gradient(135deg, #2c1230, #0d0610)",
  "linear-gradient(135deg, #2b1a12, #100906)",
  "linear-gradient(135deg, #122a38, #060d12)",
  "linear-gradient(135deg, #33131c, #100609)",
];

const countByGenre = (genre: string) => TITLES.filter((title) => title.genres.includes(genre)).length;
const countByLanguage = (language: string) =>
  TITLES.filter((title) => title.languages.includes(language)).length;
const countByCategory = (category: Category) => TITLES.filter((title) => title.category === category).length;

export function Browse() {
  usePageTitle("Browse");
  const hero = COLLECTIONS.find((collection) => collection.id === "popular") ?? COLLECTIONS[0];
  const rows = COLLECTIONS.filter((collection) => collection.id !== hero.id);

  return (
    <div className="browse-page">
      <header className="hub-hero">
        <div className="hub-hero-inner">
          <span className="eyebrow">Discover. Explore. Watch.</span>
          <h1>Your world of free movies.</h1>
          <p className="hub-lede">
            Ethiopian, Hollywood and Bollywood films gathered from free public sources — official
            YouTube movie channels and the Internet Archive — then organized by category, language and year. No
            subscription, no re-uploads.
          </p>
          <p className="hub-source-note">
            Collected live from YouTube channels · Internet Archive · 100k+ views · 45 min+
          </p>
          <div className="hub-actions">
            <Link to="/explore" className="btn-primary">
              <CompassIcon size={18} />
              Explore the catalog
            </Link>
            <Link to="/search" className="btn-secondary">
              <SearchIcon size={17} />
              Search a title
            </Link>
          </div>
        </div>
      </header>

      <div className="hub-body">
        <TitleRow
          id="top10"
          heading={hero.title}
          subtitle={hero.subtitle}
          titles={titlesById(hero.ids)}
          ranked
        />

        <section className="hub-section" id="categories" aria-labelledby="categories-title">
          <div className="hub-head">
            <div>
              <h2 id="categories-title">Browse by category</h2>
              <p>Ethiopian, Hollywood, Bollywood and cinema from around the world.</p>
            </div>
            <Link to="/explore" className="hub-link">
              Advanced search
            </Link>
          </div>
          <div className="genre-grid category-grid">
            {CATEGORIES.map((category, index) => (
              <Link
                key={category}
                to={`/explore?categories=${encodeURIComponent(category)}`}
                className="genre-tile"
                style={{ backgroundImage: TILE_TONES[(index + 2) % TILE_TONES.length] }}
              >
                <span className="genre-name">{category}</span>
                <span className="genre-count">{countByCategory(category)} titles</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="hub-section" id="genres" aria-labelledby="genres-title">
          <div className="hub-head">
            <div>
              <h2 id="genres-title">Browse by genre</h2>
              <p>Comedy, drama, documentaries and everything in between.</p>
            </div>
            <Link to="/explore" className="hub-link">
              Advanced search
            </Link>
          </div>
          <div className="genre-grid">
            {GENRES_WITH_CONTENT.map((genre, index) => (
              <Link
                key={genre}
                to={`/explore?genres=${encodeURIComponent(genre)}`}
                className="genre-tile"
                style={{ backgroundImage: TILE_TONES[index % TILE_TONES.length] }}
              >
                <span className="genre-name">{genre}</span>
                <span className="genre-count">{countByGenre(genre)} titles</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="hub-section" id="languages" aria-labelledby="languages-title">
          <div className="hub-head">
            <div>
              <h2 id="languages-title">Browse by language</h2>
              <p>Watch in the language a story was made in, with subtitles where available.</p>
            </div>
          </div>
          <div className="language-grid">
            {LANGUAGES_WITH_CONTENT.map((language) => {
              const sample = TITLES.filter((title) => title.languages.includes(language))
                .slice(0, 3)
                .map((title) => title.name)
                .join(" · ");
              return (
                <Link
                  key={language}
                  to={`/explore?languages=${encodeURIComponent(language)}`}
                  className="language-tile"
                >
                  <span className="language-name">{language}</span>
                  <span className="language-count">{countByLanguage(language)} titles</span>
                  <span className="language-sample">{sample}</span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="hub-section" aria-labelledby="collections-title">
          <div className="hub-head">
            <div>
              <h2 id="collections-title">Curated for tonight</h2>
              <p>Hand-picked collections from across the free catalog.</p>
            </div>
            <Link to="/explore" className="hub-link">
              See everything
            </Link>
          </div>
          <div className="hub-rows">
            {rows.map((collection) => (
              <TitleRow
                key={collection.id}
                heading={collection.title}
                subtitle={collection.subtitle}
                titles={titlesById(collection.ids)}
                href={`/explore`}
              />
            ))}
          </div>
        </section>

        <section className="hub-cta">
          <div>
            <span className="eyebrow">Advanced search</span>
            <h2>Still scrolling? Search the whole free catalog.</h2>
            <p>
              Combine category, format, genre, language, country and release year in one search — then sort
              the results however you like. Every entry links back to its source.
            </p>
          </div>
          <Link to="/explore" className="btn-primary">
            Open Explore
          </Link>
        </section>
      </div>
    </div>
  );
}
