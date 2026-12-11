import './circo-icons.css';

/**
 * Concept B — "Grid": a row pair of six pads, as in Circo's grid, drawn as rings with one lit.
 * The lit pad is a pink disc with a short white hand; the others are white outlines.
 * Idle: the lit pad breathes. Hover: the empty rings take the dock's rainbow stroke.
 */
const COLS = [34, 80, 126];
const ROWS = [54, 106];
const LIT = { col: 1, row: 0 };

export default function CircoGrid() {
  return (
    <div className="circo-grid">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
        {ROWS.map((cy, row) =>
          COLS.map((cx, col) => {
            const lit = row === LIT.row && col === LIT.col;
            return lit ? (
              <g key={`${row}-${col}`} className="cg-lit">
                <circle className="cg-lit-disc" cx={cx} cy={cy} r="17" />
                <line className="cg-lit-hand" x1={cx} y1={cy} x2={cx} y2={cy - 12} />
              </g>
            ) : (
              <circle key={`${row}-${col}`} className="cg-pad" cx={cx} cy={cy} r="17" />
            );
          }),
        )}
      </svg>
    </div>
  );
}
