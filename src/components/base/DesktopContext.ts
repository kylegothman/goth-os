import { createContext } from 'react';
import { BACKGROUNDS, DEFAULT_BACKGROUND, type Background } from '../../backgrounds';

/** What an app may ask the desktop to do (used by the Terminal). Provided by Desktop. */
export interface DesktopApi {
  apps: { id: string; title: string }[];
  /** ids of windows currently open (minimized ones included) */
  openWindows: string[];
  openApp: (id: string) => void;
  closeApp: (id: string) => void;
  background: Background;
  backgrounds: Background[];
  setBackground: (background: Background) => void;
}

export const DesktopContext = createContext<DesktopApi>({
  apps: [],
  openWindows: [],
  openApp: () => {},
  closeApp: () => {},
  background: DEFAULT_BACKGROUND,
  backgrounds: BACKGROUNDS,
  setBackground: () => {},
});
