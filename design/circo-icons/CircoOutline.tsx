import './circo-icons.css';

/**
 * Concept A — "Outline": the Circo logo (a hand-drawn face on a square tile) redrawn the way
 * the Terminal and Calculator icons are drawn: a white outlined tile, two tall eyes, a wide open
 * smile, all slightly wobbly single strokes. Monochrome; the hover rainbow is the only colour.
 */
export default function CircoOutline() {
  return (
    <div className="circo-outline">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
        <path
          className="co-tile"
          d="M30 24 C 60 22, 100 22, 130 24 C 136 25, 138 28, 138 34 C 139 64, 139 100, 137 128 C 137 134, 134 137, 128 137 C 96 139, 60 139, 32 137 C 26 137, 23 134, 23 128 C 21 100, 21 64, 22 34 C 22 28, 25 25, 30 24 Z"
        />
        <path className="co-eye" d="M60 53 C 66 53, 69 60, 68 69 C 67 78, 63 83, 59 83 C 54 83, 51 76, 52 67 C 53 59, 56 53, 60 53 Z" />
        <path className="co-eye" d="M100 51 C 106 51, 109 59, 108 67 C 107 76, 103 81, 99 81 C 94 81, 91 74, 92 65 C 93 57, 95 51, 100 51 Z" />
        <path className="co-mouth" d="M48 96 C 64 102, 98 102, 114 94 M48 96 C 58 124, 104 122, 114 94" />
      </svg>
    </div>
  );
}
