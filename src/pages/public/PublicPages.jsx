import { Link } from "react-router-dom";
import "./publicpages.css";

export default function PublicPages({ eyebrow, title, intro, children }) {
  return (
    <main className="bluesky-info">
      <Link className="bluesky-info__back" to="/">← Back to home</Link>
      <header className="bluesky-info__heading">
        <p className="bluesky-info__eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{intro}</p>
      </header>
      <div className="bluesky-info__body">{children}</div>
    </main>
  );
}