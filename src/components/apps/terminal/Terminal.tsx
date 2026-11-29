import { useContext, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { DesktopContext } from '../../base/DesktopContext';
import { WindowFocusContext } from '../../base/WindowContext';
import { COMMANDS, LESSONS, completions, execute, type Line } from './commands';

export const TERMINAL_APP_ID = 'terminal';
const PROMPT_USER = 'visitor@goth-os';
const LESSON_KEY = 'terminal-lessons-done';
const MAX_LINES = 400;

const BANNER: Line[] = [
  { text: '┌──────────────────────────────────────────────┐', kind: 'accent' },
  { text: '│  GOTH OS  ·  gsh 1.0  ·  off-world edition    │', kind: 'accent' },
  { text: '│  more human than terminal                    │', kind: 'accent' },
  { text: '└──────────────────────────────────────────────┘', kind: 'accent' },
  { text: 'a few commands run this desktop. the tour below walks you through them;', kind: 'out' },
  { text: 'type tutorial any time to start it over.', kind: 'out' },
];

/**
 * A small shell that drives the desktop: launches and closes apps, switches backgrounds,
 * and walks first-time visitors through a six-step tour. Retro Ubuntu chrome, amber phosphor,
 * a little rain on the neon.
 */
export default function Terminal() {
  const api = useContext(DesktopContext);
  const focused = useContext(WindowFocusContext);
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const [lesson, setLesson] = useState<number>(() => {
    try { return localStorage.getItem(LESSON_KEY) === '1' ? LESSONS.length : 0; } catch { return 0; }
  });
  const startedAt = useRef(Date.now());
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef(api);
  apiRef.current = api;

  const lessonLine = (step: number): Line[] =>
    step < LESSONS.length
      ? [{ text: `» lesson ${step + 1}/${LESSONS.length}: ${LESSONS[step].prompt}`, kind: 'hint' }]
      : [{ text: '» tour complete. the desktop is yours.', kind: 'hint' }];

  // Banner + first lesson on mount
  useEffect(() => {
    setLines([...BANNER, { text: '', kind: 'out' }, ...lessonLine(lesson)]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the newest line in view
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  // Take the keyboard when this window is front-most
  useEffect(() => {
    if (focused) inputRef.current?.focus({ preventScroll: true });
  }, [focused]);

  const append = (more: Line[]) => setLines((prev) => [...prev, ...more].slice(-MAX_LINES));

  const run = (raw: string) => {
    const text = raw.trim();
    append([{ text: `${PROMPT_USER}:~$ ${raw}`, kind: 'out' }]);
    if (!text) return;
    setHistory((h) => [...h, text]);
    setHistoryIndex(null);

    if (/^tutorial\b/.test(text)) {
      try { localStorage.removeItem(LESSON_KEY); } catch { /* ignore */ }
      setLesson(0);
      append(lessonLine(0));
      return;
    }

    const result = execute(text, {
      api: apiRef.current,
      selfId: TERMINAL_APP_ID,
      history,
      startedAt: startedAt.current,
      exit: () => apiRef.current.closeApp(TERMINAL_APP_ID),
      clear: () => setLines([]),
    });
    append(result);

    // Advance the tour when the step's command ran without an error line
    if (lesson < LESSONS.length && LESSONS[lesson].matches(text) && !result.some((l) => l.kind === 'err')) {
      const next = lesson + 1;
      setLesson(next);
      if (next === LESSONS.length) { try { localStorage.setItem(LESSON_KEY, '1'); } catch { /* ignore */ } }
      append(lessonLine(next));
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      run(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!history.length) return;
      const i = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(i);
      setInput(history[i]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === null) return;
      const i = historyIndex + 1;
      if (i >= history.length) { setHistoryIndex(null); setInput(''); } else { setHistoryIndex(i); setInput(history[i]); }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const options = completions(input, api);
      if (options.length === 1) {
        const parts = input.split(/\s+/);
        parts[parts.length - 1] = options[0];
        setInput(parts.join(' ') + ' ');
      } else if (options.length > 1) {
        append([{ text: options.join('   '), kind: 'hint' }]);
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    } else if (e.key === 'c' && e.ctrlKey) {
      e.preventDefault();
      append([{ text: `${PROMPT_USER}:~$ ${input}^C`, kind: 'out' }]);
      setInput('');
    }
  };

  const colorFor = useMemo(() => ({
    out: 'text-[#ffb347]',
    err: 'text-[#ff5c8a]',
    hint: 'text-[#5ff6ff]',
    accent: 'text-[#5ff6ff]',
  }), []);

  return (
    <div
      className="relative h-full w-full bg-[#0c0b09] font-vt323 text-xl leading-tight select-text cursor-text overflow-hidden"
      onClick={() => inputRef.current?.focus({ preventScroll: true })}
    >
      {/* phosphor scanlines + vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 1px, transparent 1px, transparent 3px)',
          boxShadow: 'inset 0 0 120px rgba(0,0,0,0.6)',
        }}
      />
      <div ref={scrollRef} className="h-full w-full overflow-y-auto windowMainScreen px-4 py-3 whitespace-pre-wrap break-words"
        style={{ textShadow: '0 0 6px rgba(255,179,71,0.45)' }}>
        {lines.map((line, i) => (
          <div key={i} className={colorFor[line.kind]}>{line.text || ' '}</div>
        ))}
        <div className="flex">
          <span className="text-[#5ff6ff]">{PROMPT_USER}</span>
          <span className="text-[#ffb347]">:~$&nbsp;</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            aria-label="terminal input"
            className="flex-1 bg-transparent outline-none text-[#ffb347] caret-[#5ff6ff] font-vt323 text-xl"
          />
        </div>
      </div>
    </div>
  );
}

export const COMMAND_COUNT = COMMANDS.length;
