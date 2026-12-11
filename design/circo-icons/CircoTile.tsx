import './circo-icons.css';

/**
 * Concept C — "Tile": a fluorescent-yellow square with a hand-drawn open loop in Circo's black,
 * finished with a pink dot where the pen lifts. The one solid block of colour in the dock.
 * Idle: still. Hover: the tile tilts a few degrees, like a sticker being peeled.
 */
export default function CircoTile() {
  return (
    <div className="circo-tile">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
        <rect className="ct-tile" x="26" y="26" width="108" height="108" rx="16" />
        <path
          className="ct-mark"
          d="M100 56 C 86 40, 54 44, 48 68 C 42 94, 62 118, 88 112 C 108 108, 118 92, 114 78"
        />
        <circle className="ct-dot" cx="118" cy="62" r="6.5" />
      </svg>
    </div>
  );
}
