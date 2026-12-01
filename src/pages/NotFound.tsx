import { Link } from "react-router-dom";
import { usePageTitle } from "../lib/usePageTitle";

export function NotFound() {
  usePageTitle("Page not found");

  return (
    <div className="page">
      <div className="empty-state tall">
        <h2>This page is off the map</h2>
        <p>The link may be old, or the title has not been published yet.</p>
        <div className="empty-actions">
          <Link to="/" className="btn-primary">
            Go home
          </Link>
          <Link to="/browse" className="btn-secondary">
            Browse titles
          </Link>
        </div>
      </div>
    </div>
  );
}
