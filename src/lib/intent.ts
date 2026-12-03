/* Metagrid reading memory.
 *
 * Remembers which pages a visitor read on this device, and for how long, so the
 * contact form can pre-select the inquiry type and keep an unsent message.
 *
 * Privacy rules, enforced here:
 *  - localStorage only. No network, no cookies, nothing written to the URL.
 *  - Only the seven site pages are recorded; any other path is ignored.
 *  - Name and email are never stored; the browser's own autofill covers them.
 *  - Entries expire after RETENTION_DAYS. Turning memory off deletes every key.
 *
 * Pure module: no React and no DOM beyond localStorage, so it runs under Node
 * in tests/t4-intent.test.js with a storage shim. Every storage access is
 * wrapped, so blocked or full storage degrades to "nothing remembered".
 */

export const READING_KEY = "mg-reading-v1";
export const PREFS_KEY = "mg-prefs-v1";
export const DRAFT_KEY = "mg-contact-draft-v1";

/** Window event the UI dispatches after memory is cleared or toggled. */
export const MEMORY_EVENT = "metagrid:memory";

export const TRACKED_PAGES = [
  "/",
  "/technology",
  "/roadmap",
  "/safety",
  "/team",
  "/faq",
  "/contact",
] as const;
export type TrackedPage = (typeof TRACKED_PAGES)[number];

export type InquiryType = "investor" | "researcher" | "press" | "other";
export type Audience = "investor" | "researcher";

export const PAGE_LABELS: Record<TrackedPage, string> = {
  "/": "Home",
  "/technology": "Technology",
  "/roadmap": "Roadmap",
  "/safety": "Safety",
  "/team": "Team",
  "/faq": "FAQ",
  "/contact": "Get Involved",
};

const DAY_MS = 86_400_000;
const RETENTION_DAYS = 30;
/** Stored active time per page stops growing here. */
const SECONDS_CAP = 3_600;
/** Inference counts at most this much time per page, so one long read cannot decide alone. */
const SECONDS_COUNTED = 300;
/** Weighted seconds the leading audience needs before anything is suggested. */
const MIN_SCORE = 40;
/** The leading audience must beat the runner-up by this factor. */
const LEAD_RATIO = 1.5;
export const MESSAGE_MAX = 5_000;

/** Which pages signal which audience. Home, FAQ and Get Involved are mostly neutral. */
const AUDIENCE_WEIGHTS: Record<Audience, Partial<Record<TrackedPage, number>>> = {
  investor: { "/roadmap": 1, "/team": 0.7, "/faq": 0.3 },
  researcher: { "/technology": 1, "/safety": 1 },
};

interface PageEntry {
  visits: number;
  seconds: number;
  last: number;
}
type PageMap = Partial<Record<TrackedPage, PageEntry>>;

export interface ContactDraft {
  type: InquiryType;
  message: string;
  saved: number;
}

export interface AudienceSuggestion {
  audience: Audience;
  /** Labels of the pages that drove the suggestion, strongest first. */
  pages: string[];
}

export interface ContactSnapshot {
  draft: ContactDraft | null;
  suggestion: AudienceSuggestion | null;
}

export const EMPTY_CONTACT_SNAPSHOT: ContactSnapshot = Object.freeze({
  draft: null,
  suggestion: null,
});

const INQUIRY_TYPES: ReadonlyArray<InquiryType> = ["investor", "researcher", "press", "other"];

// ── Storage ────────────────────────────────────────────────────────────────

function storage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function readJson(key: string): unknown {
  try {
    const raw = storage()?.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    storage()?.setItem(key, JSON.stringify(value));
  } catch {
    /* full or blocked: memory is best effort */
  }
}

function remove(key: string): void {
  try {
    storage()?.removeItem(key);
  } catch {
    /* blocked: nothing was stored */
  }
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

let available: boolean | null = null;

/** Whether this browser lets the site store anything. Checked once per page load. */
export function memoryAvailable(): boolean {
  if (available === null) {
    try {
      const store = storage();
      if (!store) throw new Error("no storage");
      store.setItem("mg-probe", "1");
      store.removeItem("mg-probe");
      available = true;
    } catch {
      available = false;
    }
  }
  return available;
}

// ── Preferences ────────────────────────────────────────────────────────────

/** Memory is on unless the visitor turned it off. */
export function isRemembering(): boolean {
  const prefs = readJson(PREFS_KEY);
  return !(isRecord(prefs) && prefs.remember === false);
}

export function setRemember(on: boolean): void {
  if (!on) clearAll();
  writeJson(PREFS_KEY, { v: 1, remember: on });
  refreshContactSnapshot();
}

/** Deletes reading history and the draft. The on/off preference stays. */
export function clearAll(): void {
  remove(READING_KEY);
  remove(DRAFT_KEY);
  refreshContactSnapshot();
}

// ── Reading history ────────────────────────────────────────────────────────

/** Maps a router path (with or without trailing slash) to a tracked page, else null. */
export function normalizePath(path: string | null | undefined): TrackedPage | null {
  if (!path) return null;
  const trimmed = path.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  return (TRACKED_PAGES as ReadonlyArray<string>).includes(trimmed)
    ? (trimmed as TrackedPage)
    : null;
}

/** Valid, unexpired entries only. Anything malformed or foreign is dropped. */
export function readPages(now: number = Date.now()): PageMap {
  const raw = readJson(READING_KEY);
  const pages: PageMap = {};
  if (!isRecord(raw) || raw.v !== 1 || !isRecord(raw.pages)) return pages;
  for (const page of TRACKED_PAGES) {
    const e = raw.pages[page];
    if (!isRecord(e)) continue;
    const visits = Number(e.visits);
    const seconds = Number(e.seconds);
    const last = Number(e.last);
    if (![visits, seconds, last].every(Number.isFinite)) continue;
    if (now - last > RETENTION_DAYS * DAY_MS) continue;
    pages[page] = {
      visits: Math.max(0, Math.floor(visits)),
      seconds: Math.min(SECONDS_CAP, Math.max(0, seconds)),
      last,
    };
  }
  return pages;
}

function updatePage(
  path: string,
  now: number,
  change: (entry: PageEntry) => PageEntry
): void {
  const page = normalizePath(path);
  if (!page || !isRemembering()) return;
  const pages = readPages(now);
  pages[page] = change(pages[page] ?? { visits: 0, seconds: 0, last: now });
  writeJson(READING_KEY, { v: 1, pages });
}

export function recordVisit(path: string, now: number = Date.now()): void {
  updatePage(path, now, (e) => ({ ...e, visits: e.visits + 1, last: now }));
}

export function addActiveSeconds(path: string, seconds: number, now: number = Date.now()): void {
  if (!(seconds > 0)) return;
  updatePage(path, now, (e) => ({
    ...e,
    seconds: Math.min(SECONDS_CAP, e.seconds + seconds),
    last: now,
  }));
}

// ── Audience inference ─────────────────────────────────────────────────────

/** Suggests an audience only when the reading pattern clearly leans one way. */
export function inferAudience(now: number = Date.now()): AudienceSuggestion | null {
  const pages = readPages(now);
  const scored = (Object.keys(AUDIENCE_WEIGHTS) as Audience[]).map((audience) => {
    const parts = (Object.entries(AUDIENCE_WEIGHTS[audience]) as Array<[TrackedPage, number]>)
      .map(([page, weight]) => ({
        page,
        value: weight * Math.min(SECONDS_COUNTED, pages[page]?.seconds ?? 0),
      }))
      .filter((p) => p.value > 0)
      .sort((a, b) => b.value - a.value);
    return { audience, score: parts.reduce((sum, p) => sum + p.value, 0), parts };
  });
  scored.sort((a, b) => b.score - a.score);
  const [lead, next] = scored;
  if (!lead || lead.score < MIN_SCORE || lead.score < LEAD_RATIO * (next?.score ?? 0)) {
    return null;
  }
  return {
    audience: lead.audience,
    pages: lead.parts.slice(0, 2).map((p) => PAGE_LABELS[p.page]),
  };
}

// ── Contact draft ──────────────────────────────────────────────────────────

export function loadDraft(now: number = Date.now()): ContactDraft | null {
  const raw = readJson(DRAFT_KEY);
  if (!isRecord(raw) || raw.v !== 1) return null;
  const type = INQUIRY_TYPES.includes(raw.type as InquiryType) ? (raw.type as InquiryType) : null;
  const message = typeof raw.message === "string" ? raw.message.slice(0, MESSAGE_MAX) : "";
  const saved = Number(raw.saved);
  if (!type || !message.trim() || !Number.isFinite(saved)) return null;
  if (now - saved > RETENTION_DAYS * DAY_MS) return null;
  return { type, message, saved };
}

/** Keeps the inquiry type and message only. An empty message clears the draft. */
export function saveDraft(type: InquiryType, message: string, now: number = Date.now()): void {
  if (!isRemembering()) return;
  if (!message.trim()) {
    remove(DRAFT_KEY);
    return;
  }
  writeJson(DRAFT_KEY, { v: 1, type, message: message.slice(0, MESSAGE_MAX), saved: now });
}

export function clearDraft(): void {
  remove(DRAFT_KEY);
}

// ── Contact snapshot ───────────────────────────────────────────────────────
// Read once per arrival on the contact page and then held, so the suggestion
// cannot change under a visitor while they fill in the form.

let contactCache: ContactSnapshot | null = null;

export function contactSnapshot(): ContactSnapshot {
  if (!contactCache) {
    contactCache = isRemembering()
      ? { draft: loadDraft(), suggestion: inferAudience() }
      : EMPTY_CONTACT_SNAPSHOT;
  }
  return contactCache;
}

export function refreshContactSnapshot(): void {
  contactCache = null;
}
