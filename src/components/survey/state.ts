import type { SurveyLang } from './i18n';
import type { Answers } from './questions';

export const DRAFT_KEY = 'nanotest-tim-survey-draft-v1';

export interface ContactState {
  email: string;
  name: string;
  company: string;
  country: string;
  launch: boolean;
}

export interface AppState {
  screen: string;
  answers: Answers;
  skipped: Record<string, boolean>;
  shuffles: Record<string, string[]>;
  lang: SurveyLang;
  rid: string;
  startTime: number;
  activeMs: number; // active time so far (spec 7.1): pauses > 5 min count as 5 min
  exitAt: string | null;
  g2: Record<string, boolean>;
  contact: ContactState; // in-memory only — never written to the draft (spec 5.5)
  submitted: boolean;
}

// The local draft must never contain personal data (spec 5.5 / acceptance 25).
export interface Draft extends Omit<AppState, 'contact'> {
  version: 1;
}

const RID_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function genRid(): string {
  let s = '';
  const buf = new Uint32Array(8);
  crypto.getRandomValues(buf);
  for (let i = 0; i < 8; i++) s += RID_CHARS[buf[i] % RID_CHARS.length];
  return `${s.slice(0, 4)}-${s.slice(4)}`;
}

export function shuffleExceptLast<T>(items: T[]): T[] {
  const head = items.slice(0, -1);
  const buf = new Uint32Array(head.length);
  crypto.getRandomValues(buf);
  for (let i = head.length - 1; i > 0; i--) {
    const j = buf[i] % (i + 1);
    [head[i], head[j]] = [head[j], head[i]];
  }
  return [...head, items[items.length - 1]];
}

export function initialLang(urlLang: string | null, navLang: string | null): SurveyLang {
  if (urlLang === 'zh' || urlLang === 'ja' || urlLang === 'ko' || urlLang === 'en') return urlLang;
  const nav = (navLang ?? '').toLowerCase();
  if (nav.startsWith('zh')) return 'zh';
  if (nav.startsWith('ja')) return 'ja';
  if (nav.startsWith('ko')) return 'ko';
  return 'en';
}

export function emptyContact(): ContactState {
  return { email: '', name: '', company: '', country: '', launch: false };
}

export function initialState(lang: SurveyLang): AppState {
  return {
    screen: 'intro',
    answers: {},
    skipped: {},
    shuffles: {},
    lang,
    rid: genRid(),
    startTime: 0,
    activeMs: 0,
    exitAt: null,
    g2: { '1': false, '2': false, '3': false },
    contact: emptyContact(),
    submitted: false,
  };
}

export function saveDraft(state: AppState): void {
  try {
    if (state.submitted) return;
    if (Object.keys(state.answers).length === 0 && state.screen === 'intro') return;
    const copy = { ...state } as Partial<AppState>;
    delete copy.contact; // never store email/name/company/country in the browser (spec 5.5)
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ version: 1, ...copy } as Draft));
  } catch {
    // storage may be blocked — fail silently (spec 5.5)
  }
}

export function loadDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as Draft;
    if (d?.version !== 1 || typeof d !== 'object' || !d.answers || !d.rid) return null;
    return d;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function hasAnyAnswer(answers: Answers): boolean {
  return Object.keys(answers).length > 0;
}
