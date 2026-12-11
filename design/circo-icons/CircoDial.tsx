import './circo-icons.css';

/**
 * Concept A — "Dial": one ring with a clock hand and a trailing yellow arc, like a Circo pad
 * while its loop plays. Four ticks at the quarter hours so it reads as a dial at 72 px.
 * Idle: the hand sweeps once every 8 s. Hover: the ring takes the dock's rainbow stroke.
 */
export default function CircoDial() {
  return (
    <div className="circo-dial">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
        <circle className="cd-ring" cx="80" cy="80" r="50" />
        <g className="cd-ticks">
          <line x1="80" y1="36" x2="80" y2="44" />
          <line x1="124" y1="80" x2="116" y2="80" />
          <line x1="80" y1="124" x2="80" y2="116" />
          <line x1="36" y1="80" x2="44" y2="80" />
        </g>
        <g className="cd-sweep">
          <circle className="cd-arc" cx="80" cy="80" r="50" transform="rotate(-90 80 80)" />
          <line className="cd-hand" x1="80" y1="80" x2="127" y2="97.1" />
        </g>
        <circle className="cd-pivot" cx="80" cy="80" r="4.5" />
      </svg>
    </div>
  );
}
