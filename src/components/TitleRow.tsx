import { useRef } from "react";
import { Link } from "react-router-dom";
import type { Title } from "../data/catalog";
import { TitleCard } from "./TitleCard";
import { ChevronLeftIcon, ChevronRightIcon } from "./Icons";

interface Props {
  heading: string;
  subtitle?: string;
  titles: Title[];
  ranked?: boolean;
  href?: string;
  id?: string;
}

export function TitleRow({ heading, subtitle, titles, ranked, href, id }: Props) {
  const scroller = useRef<HTMLDivElement>(null);

  if (titles.length === 0) return null;

  const rowId = id ?? `row-${heading.replace(/\s+/g, "-").toLowerCase()}`;

  const scroll = (direction: 1 | -1) => {
    const node = scroller.current;
    if (!node) return;
    node.scrollBy({ left: direction * Math.round(node.clientWidth * 0.8), behavior: "smooth" });
  };

  return (
    <section className={`row${ranked ? " is-ranked" : ""}`} aria-labelledby={rowId}>
      <div className="row-head">
        <div className="row-title">
          <h2 id={rowId}>{heading}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        <div className="row-tools">
          {href ? (
            <Link to={href} className="row-more">
              Explore all
              <ChevronRightIcon size={14} />
            </Link>
          ) : null}
          <div className="row-arrows">
            <button type="button" onClick={() => scroll(-1)} aria-label={`Scroll ${heading} back`}>
              <ChevronLeftIcon size={18} />
            </button>
            <button type="button" onClick={() => scroll(1)} aria-label={`Scroll ${heading} forward`}>
              <ChevronRightIcon size={18} />
            </button>
          </div>
        </div>
      </div>
      <div className="row-track" ref={scroller}>
        {titles.map((title, index) => (
          <div className="row-item" key={title.id}>
            <TitleCard
              title={title}
              rank={ranked ? index + 1 : undefined}
              compact={ranked}
              variant={ranked ? "poster" : "landscape"}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
