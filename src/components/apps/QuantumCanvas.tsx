/** Quantum circuit composer and simulator, deployed from its own repo and embedded as-is. */
const APP_URL = 'https://kylegothman.github.io/Quantum-Canvas/';

export default function DisQuantumCanvas() {
  return (
    <div className="h-full w-full bg-ub-cool-grey">
      <iframe
        src={APP_URL}
        title="Quantum Canvas"
        className="block h-full w-full"
        frameBorder="0"
        allow="fullscreen; clipboard-write"
      />
    </div>
  );
}
