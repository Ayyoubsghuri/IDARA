/** What the desktop app says about the agent's web page. */
export interface BrowserState {
  open: boolean;
  url?: string;
  title?: string;
  loading?: boolean;
  canGoBack?: boolean;
  tabs?: Array<{ title: string; active: boolean }>;
}

/** What the desktop app does outside its window. */
export interface Desk { keep: boolean; notify: boolean; quick: boolean; key: string; keys: string[]; problem: string; select: boolean }

declare global {
  /** API exposed by the desktop app (electron/preload.cjs); undefined in a normal browser. */
  interface Window {
    ordoDesktop?: {
      platform: string;
      setTheme: (dark: boolean, look?: string) => void;
      openWorkFolder: () => void;
      pathOf?: (file: File) => string;
      mic?: { status: () => Promise<string>; openSettings: () => void };
      desk?: {
        get: () => Promise<Desk>;
        set: (patch: Partial<Desk>) => Promise<Desk>;
        onAsk: (cb: (text: string) => void) => () => void;
        onFile?: (cb: (path: string) => void) => () => void;
      };
      browser?: {
        place: (rect: { x: number; y: number; width: number; height: number } | null) => void;
        nav: (what: string) => void;
        onState: (cb: (state: BrowserState) => void) => () => void;
      };
    };
  }
}
