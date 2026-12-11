import { useState, useCallback, useMemo, type MouseEvent } from 'react';
import SideBar from './SideBar';
import apps from '../../apps.config';
import Window from '../base/Window';
import GothApp from '../base/GothApp';
import ContextMenu from '../base/ContextMenu';
import { DesktopContext, type DesktopApi } from '../base/DesktopContext';
import ASCIIAnimation from '../ASCIIAnimation';
import { BACKGROUNDS, DEFAULT_BACKGROUND, loadSavedBackground, saveBackground, type Background } from '../../backgrounds';

type WindowFlags = Record<string, boolean>;

const initialFlags = (value: boolean): WindowFlags =>
  Object.fromEntries(apps.map((app) => [app.id, value]));

const desktopApps = apps.filter((app) => app.desktop_shortcut);
const appsById = new Map(apps.map((app) => [app.id, app]));

/** Below this viewport width an app with `smallScreenUrl` opens in a new tab instead of a window. */
const SMALL_SCREEN_PX = 700;

export default function Desktop() {
  const [closedWindows, setClosedWindows] = useState<WindowFlags>(() => initialFlags(true));
  const [minimizedWindows, setMinimizedWindows] = useState<WindowFlags>(() => initialFlags(false));
  const [focusedWindows, setFocusedWindows] = useState<WindowFlags>(() => initialFlags(false));
  const [overlappedWindows, setOverlappedWindows] = useState<WindowFlags>(() => initialFlags(false));
  const [sideBarHidden, setSideBarHidden] = useState(false);
  /** Open windows in the order they were opened. */
  const [appStack, setAppStack] = useState<string[]>([]);

  const [background, setBackground] = useState<Background>(loadSavedBackground);
  const [pendingBackground, setPendingBackground] = useState<Background | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);

  const focus = useCallback((objId: string) => {
    setFocusedWindows((prev) =>
      prev[objId] ? prev : Object.fromEntries(Object.keys(prev).map((key) => [key, key === objId]))
    );
  }, []);

  /** Focus the most recently opened window that is still open and not minimized. */
  const focusLastOpenApp = useCallback((stack: string[], minimized: WindowFlags) => {
    const last = [...stack].reverse().find((id) => !minimized[id]);
    if (last) focus(last);
  }, [focus]);

  const hideSideBar = (objId: string | null, hide: boolean) => {
    if (hide === sideBarHidden) return;

    if (objId === null) {
      if (!hide) {
        setSideBarHidden(false);
      } else if (Object.values(overlappedWindows).some(Boolean)) {
        setSideBarHidden(true);
      }
      return;
    }

    // A window may only un-hide the sidebar if no *other* window still overlaps it.
    if (!hide && Object.entries(overlappedWindows).some(([key, overlapped]) => overlapped && key !== objId)) {
      return;
    }

    setOverlappedWindows((prev) => ({ ...prev, [objId]: hide }));
    setSideBarHidden(hide);
  };

  const openApp = useCallback((objId: string) => {
    const externalUrl = appsById.get(objId)?.smallScreenUrl;
    if (externalUrl && window.innerWidth < SMALL_SCREEN_PX) {
      window.open(externalUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    if (minimizedWindows[objId]) {
      focus(objId);
      // Scoped to the desktop area: dock icons are inline SVGs whose exported ids can clash with window ids.
      const el = document.querySelector<HTMLElement>(`[data-context="desktop-area"] > [id="${objId}"]`);
      if (el) {
        const x = el.style.getPropertyValue('--window-transform-x');
        const y = el.style.getPropertyValue('--window-transform-y');
        el.style.transform = `translate(${x},${y}) scale(1)`;
      }
      setMinimizedWindows((prev) => ({ ...prev, [objId]: false }));
      return;
    }

    // Short delay so the dock icon reacts before the window appears.
    setTimeout(() => {
      setClosedWindows((prev) => ({ ...prev, [objId]: false }));
      focus(objId);
      setAppStack((prev) => (prev.includes(objId) ? prev : [...prev, objId]));
    }, 200);
  }, [minimizedWindows, focus]);

  const closeApp = (objId: string) => {
    const remaining = appStack.filter((id) => id !== objId);
    setAppStack(remaining);
    setClosedWindows((prev) => ({ ...prev, [objId]: true }));
    hideSideBar(null, false);
    focusLastOpenApp(remaining, minimizedWindows);
  };

  const minimizeApp = (objId: string) => {
    const minimized = { ...minimizedWindows, [objId]: true };
    setMinimizedWindows(minimized);
    setFocusedWindows((prev) => ({ ...prev, [objId]: false }));
    hideSideBar(null, false);
    focusLastOpenApp(appStack, minimized);
  };

  // Right-click on the desktop itself (not on a window or the dock) opens the background menu.
  const handleContextMenu = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('.main-window, .dock-scroll')) return;
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  const closeContextMenu = useCallback(() => setContextMenu(null), []);

  const chooseBackground = (next: Background) => {
    setContextMenu(null);
    if (next.id === background.id) return;
    setPendingBackground(next);
    setBackground(next);
    saveBackground(next.id);
  };

  const handleBackgroundLoaded = useCallback((id: string) => {
    setPendingBackground((pending) => (pending?.id === id ? null : pending));
  }, []);

  // A set that fails to load falls back to the default, once. If the default itself fails,
  // whatever is on screen stays (no retry loop).
  const handleBackgroundError = useCallback((id: string, error: unknown) => {
    console.error(`Could not load background "${id}"`, error);
    setPendingBackground(null);
    if (id === DEFAULT_BACKGROUND.id) return;
    setBackground(DEFAULT_BACKGROUND);
    saveBackground(DEFAULT_BACKGROUND.id);
  }, []);

  // What apps (the Terminal) may ask the desktop to do.
  const desktopApi = useMemo<DesktopApi>(() => ({
    apps: apps.map(({ id, title }) => ({ id, title })),
    openWindows: apps.filter((app) => !closedWindows[app.id]).map((app) => app.id),
    openApp,
    closeApp,
    background,
    backgrounds: BACKGROUNDS,
    setBackground: chooseBackground,
    // eslint-disable-next-line react-hooks/exhaustive-deps -- closeApp/chooseBackground close over current state by design
  }), [closedWindows, openApp, background, appStack, minimizedWindows]);

  return (
    <DesktopContext.Provider value={desktopApi}>
    <div
      className="h-full w-full flex flex-col items-end justify-start content-start flex-wrap-reverse pt-8 bg-transparent overflow-hidden overscroll-none window-parent"
      onContextMenu={handleContextMenu}
    >
      <div className="absolute h-full w-full bg-transparent" data-context="desktop-area">
        {apps
          .filter((app) => !closedWindows[app.id])
          .map((app) => (
            <Window
              key={app.id}
              title={app.title}
              id={app.id}
              screen={app.screen}
              defaultSize={app.defaultWindowSize}
              minSize={app.minWindowSize}
              closed={closeApp}
              focus={focus}
              isFocused={focusedWindows[app.id]}
              hideSideBar={hideSideBar}
              hasMinimized={minimizeApp}
            />
          ))}
      </div>

      <ASCIIAnimation
        background={background}
        onLoaded={handleBackgroundLoaded}
        onError={handleBackgroundError}
      />

      <SideBar
        apps={apps}
        hide={sideBarHidden}
        hideSideBar={hideSideBar}
        closed_windows={closedWindows}
        focused_windows={focusedWindows}
        openAppByAppId={openApp}
      />

      {desktopApps.map((app) => (
        <GothApp key={app.id} name={app.title} id={app.id} icon={app.icon} openApp={openApp} />
      ))}

      {pendingBackground && (
        <div className="fixed bottom-3 right-4 z-40 font-vt323 text-lg text-gray-300 pointer-events-none">
          Loading {pendingBackground.name}…
        </div>
      )}

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          title="Background"
          onClose={closeContextMenu}
          items={BACKGROUNDS.map((bg) => ({
            id: bg.id,
            label: bg.name,
            checked: bg.id === background.id,
            onSelect: () => chooseBackground(bg),
          }))}
        />
      )}
    </div>
    </DesktopContext.Provider>
  );
}
