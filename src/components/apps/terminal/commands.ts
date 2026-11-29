import type { DesktopApi } from '../../base/DesktopContext';
import { DEFAULT_BACKGROUND } from '../../../backgrounds';

export type LineKind = 'out' | 'err' | 'hint' | 'accent';
export interface Line {
  text: string;
  kind: LineKind;
}

export interface Shell {
  api: DesktopApi;
  /** id of the terminal's own app, so it can refuse to kill itself and `exit` can close it */
  selfId: string;
  history: string[];
  exit: () => void;
  clear: () => void;
  startedAt: number;
}

interface Command {
  name: string;
  usage: string;
  description: string;
  aliases?: string[];
  run: (args: string[], shell: Shell) => Line[];
}

const out = (text: string): Line => ({ text, kind: 'out' });
const err = (text: string): Line => ({ text, kind: 'err' });
const hint = (text: string): Line => ({ text, kind: 'hint' });
const accent = (text: string): Line => ({ text, kind: 'accent' });

const FORTUNES = [
  'Every window you close is a memory the desktop keeps for 300 ms.',
  'The dock remembers which apps you opened. It does not judge.',
  'An unused ASCII frame is just a sphere waiting for its turn.',
  'Somewhere a goldfish is swimming across 300 frames of text.',
  'This whole desktop ships from a laptop in Richardson, TX.',
  'There are 16 backgrounds. You have seen one.',
  'Pong has been waiting since 2023.',
];

/** Case-insensitive match on id or title, exact first, then prefix, then substring. */
function findApp(api: DesktopApi, query: string) {
  const q = query.toLowerCase();
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const pool = api.apps;
  return (
    pool.find((a) => a.id.toLowerCase() === q || a.title.toLowerCase() === q) ??
    pool.find((a) => norm(a.id).startsWith(norm(q)) || norm(a.title).startsWith(norm(q))) ??
    pool.find((a) => norm(a.id).includes(norm(q)) || norm(a.title).includes(norm(q)))
  );
}

function findBackground(api: DesktopApi, query: string) {
  const q = query.toLowerCase();
  return api.backgrounds.find((b) => b.id === q || b.name.toLowerCase() === q)
    ?? api.backgrounds.find((b) => b.id.startsWith(q) || b.name.toLowerCase().startsWith(q));
}

function uptime(startedAt: number): string {
  const s = Math.floor((Date.now() - startedAt) / 1000);
  const m = Math.floor(s / 60);
  return m ? `${m} min ${s % 60} sec` : `${s} sec`;
}

const LOGO = [
  '   ████████  ',
  '  ██      ██ ',
  '  ██         ',
  '  ██   █████ ',
  '  ██      ██ ',
  '   ████████  ',
];

export const COMMANDS: Command[] = [
  {
    name: 'help', usage: 'help', description: 'list the commands this shell understands',
    run: () => [
      accent('goth-os shell — commands'),
      ...COMMANDS.map((c) => out(`  ${c.usage.padEnd(22)} ${c.description}`)),
      hint('tip: Tab completes names, ↑/↓ walks history'),
    ],
  },
  {
    name: 'apps', usage: 'apps', description: 'list the apps on the dock and whether they are open', aliases: ['ls'],
    run: (_args, { api }) => api.apps.map((a) =>
      out(`  ${a.id.padEnd(16)} ${a.title.padEnd(20)} ${api.openWindows.includes(a.id) ? '[open]' : ''}`)),
  },
  {
    name: 'open', usage: 'open <app>', description: 'launch an app in a window', aliases: ['launch', 'run', 'start'],
    run: ([name], { api }) => {
      if (!name) return [err('usage: open <app>   (try: apps)')];
      const app = findApp(api, name);
      if (!app) return [err(`no such app: ${name}`), hint('type apps to see what is installed')];
      if (api.openWindows.includes(app.id)) return [out(`${app.title} is already open — bringing it up`), ...(api.openApp(app.id), [])];
      api.openApp(app.id);
      return [out(`launching ${app.title}…`)];
    },
  },
  {
    name: 'close', usage: 'close <app>', description: 'close an app window', aliases: ['kill', 'quit', 'stop'],
    run: ([name], { api, selfId, exit }) => {
      if (!name) return [err('usage: close <app>')];
      const app = findApp(api, name);
      if (!app) return [err(`no such app: ${name}`)];
      if (app.id === selfId) { exit(); return []; }
      if (!api.openWindows.includes(app.id)) return [err(`${app.title} is not running`)];
      api.closeApp(app.id);
      return [out(`${app.title} terminated`)];
    },
  },
  {
    name: 'bg', usage: 'bg <name> | bg list', description: 'change the desktop background (bg default resets it)', aliases: ['wallpaper', 'background'],
    run: ([name], { api }) => {
      if (!name || name === 'list') {
        return [
          accent('backgrounds'),
          ...api.backgrounds.map((b) => out(`  ${b.id.padEnd(12)} ${b.id === api.background.id ? '← current' : ''}`)),
        ];
      }
      const bg = name === 'default' ? DEFAULT_BACKGROUND : findBackground(api, name);
      if (!bg) return [err(`no such background: ${name}`), hint('bg list shows them all')];
      if (bg.id === api.background.id) return [out(`${bg.name} is already up`)];
      api.setBackground(bg);
      return [out(`background → ${bg.name}`)];
    },
  },
  {
    name: 'neofetch', usage: 'neofetch', description: 'system information, the vanity kind', aliases: ['about', 'sysinfo'],
    run: (_args, { api, startedAt }) => {
      const info = [
        `kyle@goth-os`,
        `----------------`,
        `OS:         Goth OS v${__APP_VERSION__}`,
        `Host:       GitHub Pages`,
        `Kernel:     React 18 on Vite`,
        `Shell:      gsh 1.0`,
        `Resolution: ${window.innerWidth}x${window.innerHeight}`,
        `Background: ${api.background.name}`,
        `Apps:       ${api.openWindows.length} open / ${api.apps.length} installed`,
        `Uptime:     ${uptime(startedAt)}`,
      ];
      return LOGO.map((logoLine, i): Line => ({ text: `${logoLine}   ${info[i] ?? ''}`, kind: i < 2 ? 'accent' : 'out' }))
        .concat(info.slice(LOGO.length).map((l) => out(`${' '.repeat(LOGO[0].length)}   ${l}`)));
    },
  },
  {
    name: 'fortune', usage: 'fortune', description: 'a random line of questionable wisdom',
    run: () => [out(FORTUNES[Math.floor(Math.random() * FORTUNES.length)])],
  },
  {
    name: 'echo', usage: 'echo <text>', description: 'print text',
    run: (args) => [out(args.join(' '))],
  },
  {
    name: 'date', usage: 'date', description: 'current date and time',
    run: () => [out(new Date().toString())],
  },
  {
    name: 'whoami', usage: 'whoami', description: 'who you are, as far as this desktop knows',
    run: () => [out('visitor — level: human (unverified)')],
  },
  {
    name: 'uname', usage: 'uname', description: 'kernel identification',
    run: () => [out(`GothOS ${__APP_VERSION__} react-18 x86_64 browser`)],
  },
  {
    name: 'history', usage: 'history', description: 'commands you have typed',
    run: (_args, { history }) => history.map((h, i) => out(`  ${String(i + 1).padStart(3)}  ${h}`)),
  },
  {
    name: 'tutorial', usage: 'tutorial', description: 'restart the guided tour',
    run: () => [], // handled by the terminal component
  },
  {
    name: 'clear', usage: 'clear', description: 'clear the screen',
    run: (_args, { clear }) => { clear(); return []; },
  },
  {
    name: 'exit', usage: 'exit', description: 'close this terminal',
    run: (_args, { exit }) => { exit(); return []; },
  },
];

const EASTER_EGGS: Record<string, (args: string[]) => Line[]> = {
  sudo: () => [err('visitor is not in the sudoers file. This incident will be reported.')],
  rm: (args) => (args.join(' ').includes('-rf') ? [err('nice try. the desktop is read-only from here.')] : [err('rm: nothing to remove in a browser')]),
  vim: () => [out('vim: opened. there is no escape. (just kidding — type exit)')],
  nano: () => [out('nano: who hurt you')],
  ls: () => [],
};

export function findCommand(name: string): Command | undefined {
  return COMMANDS.find((c) => c.name === name || c.aliases?.includes(name));
}

export function execute(input: string, shell: Shell): Line[] {
  const [name, ...args] = input.trim().split(/\s+/);
  if (!name) return [];
  const cmd = findCommand(name);
  if (cmd) return cmd.run(args, shell);
  const egg = EASTER_EGGS[name];
  if (egg) return egg(args);
  return [err(`${name}: command not found`), hint('help lists what works here')];
}

/** Names Tab can complete for a partial first or second word. */
export function completions(input: string, api: DesktopApi): string[] {
  const parts = input.split(/\s+/);
  if (parts.length <= 1) {
    const names = COMMANDS.flatMap((c) => [c.name, ...(c.aliases ?? [])]);
    return names.filter((n) => n.startsWith(parts[0] ?? ''));
  }
  const [cmd, partial = ''] = parts;
  const c = findCommand(cmd);
  if (!c) return [];
  if (['open', 'close'].includes(c.name)) return api.apps.map((a) => a.id).filter((id) => id.startsWith(partial));
  if (c.name === 'bg') return ['list', 'default', ...api.backgrounds.map((b) => b.id)].filter((id) => id.startsWith(partial));
  return [];
}

/** The guided tour: each step is satisfied when the matching command runs successfully. */
export interface Lesson {
  prompt: string;
  matches: (input: string) => boolean;
}

export const LESSONS: Lesson[] = [
  { prompt: 'type help to see every command', matches: (s) => /^help\b/.test(s) },
  { prompt: 'type apps to list what is installed', matches: (s) => /^(apps|ls)\b/.test(s) },
  { prompt: 'launch something: open pong', matches: (s) => /^(open|launch|run|start)\s+\S/.test(s) },
  { prompt: 'change the scenery: bg goldfish', matches: (s) => /^(bg|wallpaper|background)\s+(?!list)\S/.test(s) },
  { prompt: 'and clean up: close pong', matches: (s) => /^(close|kill|quit|stop)\s+\S/.test(s) },
  { prompt: 'last one, for the vanity: neofetch', matches: (s) => /^(neofetch|about|sysinfo)\b/.test(s) },
];
