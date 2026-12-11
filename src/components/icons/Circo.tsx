import '../svg.css';

/** Placeholder dock icon for Circo: a plain ring, until a final icon is chosen (see design/circo-icons/). */
export default function Circo() {
  return (
    <div className="circo-icon">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
        <circle className="circo-ring" cx="80" cy="80" r="46" />
      </svg>
    </div>
  );
}
