import './circo-icons.css';

/**
 * Concept B — "Glitch": the face alone, no tile, drawn large like the Pong and Invaders icons,
 * with the logo's chromatic-offset shadow kept as a pink copy and a cyan copy behind the white
 * strokes. Idle: the two shadows drift a pixel or two, like a misaligned print.
 */
const EYE_L = 'M52 40 C 61 40, 66 51, 64 64 C 62 77, 56 84, 50 84 C 42 84, 38 73, 40 60 C 42 48, 46 40, 52 40 Z';
const EYE_R = 'M108 36 C 117 36, 122 47, 120 60 C 118 73, 112 80, 106 80 C 98 80, 94 69, 96 56 C 98 44, 102 36, 108 36 Z';
const MOUTH = 'M34 100 C 56 108, 104 108, 126 96 M34 100 C 48 136, 112 134, 126 96';

function Face({ className }: { className: string }) {
  return (
    <g className={className}>
      <path className="cg-eye" d={EYE_L} />
      <path className="cg-eye" d={EYE_R} />
      <path className="cg-mouth" d={MOUTH} />
    </g>
  );
}

export default function CircoGlitch() {
  return (
    <div className="circo-glitch">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
        <Face className="cg-pink" />
        <Face className="cg-cyan" />
        <Face className="cg-white" />
      </svg>
    </div>
  );
}
