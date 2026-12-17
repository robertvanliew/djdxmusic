import { Link } from 'react-router-dom';

// Cross-link to the wedding song finders from the wedding pages.
// Reuses the .ppromo styles from src/poll.css.
export default function SongFinderPromo() {
  return (
    <aside className="ppromo" aria-label="Free wedding song finders">
      <div className="ppromo-inner">
        <span className="ppromo-tag">Free tool</span>
        <div className="ppromo-copy">
          <strong>Still picking songs for the big moments?</strong>
          <span>Entrance, cake cutting and last dance finders, plus a do-not-play list you can send to your DJ.</span>
        </div>
        <Link to="/wedding-entrance-songs" className="ppromo-btn">Entrance songs &rarr;</Link>
        <Link to="/cake-cutting-songs" className="ppromo-btn">Cake cutting &rarr;</Link>
        <Link to="/last-dance-songs-wedding" className="ppromo-btn">Last dance &rarr;</Link>
        <Link to="/wedding-do-not-play-list" className="ppromo-btn">Do-not-play &rarr;</Link>
      </div>
    </aside>
  );
}
