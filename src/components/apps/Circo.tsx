import { useRef } from 'react';
import { useIframeVolume } from '../utils/useIframeVolume';

/** Circo, a clip launcher deployed from its own repo (kylegothman/circo) and embedded as-is. */
export const CIRCO_URL = 'https://kylegothman.github.io/circo/';

export default function DisCirco() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  // Forwards the navbar volume as a window message (docs/embedded-audio.md). Circo does not
  // listen for it yet; once it does, the slider will work without a change here.
  useIframeVolume(iframeRef, new URL(CIRCO_URL).origin);

  return (
    // Circo's own background is #0B0B0B; the frame matches it so no lighter edge shows around it.
    <div className="h-full w-full bg-[#0B0B0B]">
      <iframe
        ref={iframeRef}
        src={CIRCO_URL}
        title="Circo"
        allow="autoplay; clipboard-write"
        style={{ border: 0, width: '100%', height: '100%', display: 'block' }}
      />
    </div>
  );
}
