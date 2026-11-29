import '../svg.css';

/**
 * Dock icon for Quantum Canvas: a radial cloud of dots — a probability distribution
 * fanning out from a centre — rather than the usual orbiting-electrons atom.
 * The three rings breathe outward in sequence (CSS in svg.css).
 */
const CENTER = 80;
const RINGS = [
  { radius: 18, dot: 2.6, count: 8, offsetDeg: 0 },
  { radius: 34, dot: 4.2, count: 8, offsetDeg: 22.5 },
  { radius: 52, dot: 6.2, count: 8, offsetDeg: 0 },
];

function ringDots(radius: number, dot: number, count: number, offsetDeg: number) {
  return Array.from({ length: count }, (_, i) => {
    const angle = ((offsetDeg + (360 / count) * i) * Math.PI) / 180;
    return (
      <circle
        key={i}
        className="qc-dot"
        cx={(CENTER + radius * Math.cos(angle)).toFixed(2)}
        cy={(CENTER + radius * Math.sin(angle)).toFixed(2)}
        r={dot}
      />
    );
  });
}

export default function QuantumCanvas() {
  return (
    <div className="quantum-canvas">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
        <circle id="qc-core" className="qc-dot" cx={CENTER} cy={CENTER} r="5.5" />
        {RINGS.map((ring, i) => (
          <g key={i} id={`qc-ring-${i + 1}`} className="qc-ring">
            {ringDots(ring.radius, ring.dot, ring.count, ring.offsetDeg)}
          </g>
        ))}
      </svg>
    </div>
  );
}
