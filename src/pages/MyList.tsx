import { Link } from "react-router-dom";
import { titlesById } from "../data/catalog";
import { TitleCard } from "../components/TitleCard";
import { useList } from "../lib/list";
import { usePageTitle } from "../lib/usePageTitle";
import { BookmarkIcon, SearchIcon } from "../components/Icons";

export function MyList() {
  const { saved } = useList();
  const titles = titlesById(saved);
  usePageTitle("My List");

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Your shelf</span>
          <h1>My List</h1>
          <p className="page-lede">
            Titles you saved on this device. Keep them for the evening, the weekend, or the next power cut.
          </p>
        </div>
      </header>

      {titles.length > 0 ? (
        <div className="poster-grid">
          {titles.map((title) => (
            <TitleCard key={title.id} title={title} />
          ))}
        </div>
      ) : (
        <div className="empty-state tall">
          <span className="empty-icon">
            <BookmarkIcon size={26} />
          </span>
          <h2>Your list is empty</h2>
          <p>Tap “My List” on any title to keep it here. Your list is stored on this device.</p>
          <div className="empty-actions">
            <Link to="/explore" className="btn-primary">
              Browse the catalog
            </Link>
            <Link to="/search" className="btn-secondary">
              <SearchIcon size={17} />
              Search titles
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
