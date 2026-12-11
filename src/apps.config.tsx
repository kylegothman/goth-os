import { lazy, Suspense, type ReactNode } from 'react';
import DisMusicPlayer from './components/apps/MusicPlayer';
import DisWebBrowser from './components/apps/WebBrowser';
import DisCirco, { CIRCO_URL } from './components/apps/Circo';
import DisAboot from './components/apps/aboot/Aboot';
import DisPong from './components/apps/pong/Pong';
import DisQuantumCanvas from './components/apps/QuantumCanvas';
import DisTerminal, { TERMINAL_APP_ID } from './components/apps/terminal/Terminal';
import Terminal from './components/icons/Terminal';
import QuantumCanvas from './components/icons/QuantumCanvas';
import WebBrowser from './components/icons/WebBrowser';
import MusicPlayer from './components/icons/MusicPlayer';
import Circo from './components/icons/Circo';
import Calculator from './components/icons/Calculator';
import Aboot from './components/icons/Aboot';
import Pong from './components/icons/Pong';
import SpaceInvaders from './components/icons/SpaceInvaders';
import type { WindowPixelSize } from './components/base/Window';

// The calculator pulls in mathjs (~600 KB minified), so it is loaded on first open
// instead of being bundled into the initial page load.
const DisCalculator = lazy(() => import('./components/apps/Calculator'));
// Three.js is similarly heavy, so the Space Invaders port loads when its window opens.
const DisSpaceInvaders = lazy(() => import('./components/apps/spaceInvaders/SpaceInvaders'));

export interface AppConfig {
  id: string;
  title: string;
  icon: ReactNode;
  /** Reserved for greying out a dock icon; not implemented yet. */
  disabled: boolean;
  /** Also render a shortcut on the desktop, not just in the dock. */
  desktop_shortcut: boolean;
  /** Window size when opened (CSS px). Omit for the viewport-relative default. */
  defaultWindowSize?: WindowPixelSize;
  /** Smallest size the window may be resized to (CSS px). Defaults to 320 x 240. */
  minWindowSize?: WindowPixelSize;
  /**
   * On small screens (narrower than Desktop's SMALL_SCREEN_PX) the icon opens this URL in a new
   * tab instead of a window — for embedded apps too cramped to use inside a phone-sized frame.
   */
  smallScreenUrl?: string;
  screen: ReactNode;
}

const apps: AppConfig[] = [
  {
    id: "Aboot",
    title: "Aboot",
    icon: <Aboot/>,
    disabled: false,
    desktop_shortcut: false,
    screen: <DisAboot/>,
  },
  {
    id: TERMINAL_APP_ID,
    title: "Terminal",
    icon: <Terminal/>,
    disabled: false,
    desktop_shortcut: false,
    defaultWindowSize: { width: 780, height: 500 },
    screen: <DisTerminal/>,
  },
  {
    id: "web-browser",
    title: "Web Browser",
    icon: <WebBrowser/>,
    disabled: false,
    desktop_shortcut: false,
    screen: <DisWebBrowser/>,
  },
  {
    id: "music-player",
    title: "Music Player",
    icon: <MusicPlayer/>,
    disabled: false,
    desktop_shortcut: false,
    screen: <DisMusicPlayer/>,
  },
  {
    id: "Pong",
    title: "Pong",
    icon: <Pong/>,
    disabled: false,
    desktop_shortcut: false,
    screen: <DisPong/>,
  },
  {
    id: "space-invaders",
    title: "3D Space Invaders",
    icon: <SpaceInvaders/>,
    disabled: false,
    desktop_shortcut: false,
    defaultWindowSize: { width: 1000, height: 790 },
    screen: (
      <Suspense fallback={<div className="h-full w-full bg-[#08080f]" />}>
        <DisSpaceInvaders/>
      </Suspense>
    ),
  },
  {
    id: "quantum-canvas",
    title: "Quantum Canvas",
    icon: <QuantumCanvas/>,
    disabled: false,
    desktop_shortcut: false,
    defaultWindowSize: { width: 1280, height: 820 },
    screen: <DisQuantumCanvas/>,
  },
  {
    id: "Calculator",
    title: "Calculator",
    icon: <Calculator/>,
    disabled: false,
    desktop_shortcut: false,
    defaultWindowSize: { width: 400, height: 600 },
    screen: (
      <Suspense fallback={null}>
        <DisCalculator/>
      </Suspense>
    ),
  },
  {
    id: "circo",
    title: "Circo",
    icon: <Circo/>,
    disabled: false,
    desktop_shortcut: false,
    // Circo switches to its two-column layout at 900 px wide and needs at least 420 px.
    defaultWindowSize: { width: 960, height: 760 },
    minWindowSize: { width: 420, height: 320 },
    smallScreenUrl: CIRCO_URL,
    screen: <DisCirco/>,
  },
];

export default apps;
