import './circo-icons.css';

/**
 * Concept C — "Playing": the outlined tile and smile from the logo, but the eyes are two Circo
 * pads mid-loop: rings with a clock hand and a trailing yellow arc, pink pivots. The face tells
 * you what the app does. Idle: the hands sweep. Hover: the tile and smile take the rainbow stroke.
 */
export default function CircoPlaying() {
  return (
    <div className="circo-playing">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
        <path
          className="cp-tile"
          d="M30 24 C 60 22, 100 22, 130 24 C 136 25, 138 28, 138 34 C 139 64, 139 100, 137 128 C 137 134, 134 137, 128 137 C 96 139, 60 139, 32 137 C 26 137, 23 134, 23 128 C 21 100, 21 64, 22 34 C 22 28, 25 25, 30 24 Z"
        />
        <g className="cp-eye">
          <circle className="cp-ring" cx="58" cy="66" r="14" />
          <g className="cp-sweep">
            <circle className="cp-arc" cx="58" cy="66" r="14" transform="rotate(-90 58 66)" />
            <line className="cp-hand" x1="58" y1="66" x2="68.5" y2="56.7" />
          </g>
          <circle className="cp-pivot" cx="58" cy="66" r="2.6" />
        </g>
        <g className="cp-eye">
          <circle className="cp-ring" cx="102" cy="64" r="14" />
          <g className="cp-sweep cp-sweep-late">
            <circle className="cp-arc" cx="102" cy="64" r="14" transform="rotate(-90 102 64)" />
            <line className="cp-hand" x1="102" y1="64" x2="112.5" y2="54.7" />
          </g>
          <circle className="cp-pivot" cx="102" cy="64" r="2.6" />
        </g>
        <path className="cp-mouth" d="M48 96 C 64 102, 98 102, 114 94 M48 96 C 58 124, 104 122, 114 94" />
      </svg>
    </div>
  );
}
