// AI composing, kept at app level (not in the Piano component) so switching tabs never interrupts it.
// The finished piece waits here as a draft, also across reloads, until it is saved or discarded.
import { useSyncExternalStore } from "react";
import { parseComposition, readSong, type Song } from "./piano";

const DRAFT_KEY = "ue.pianoDraft";

export interface ComposeState {
  busy: boolean;
  /** Bars written so far, counted off the stream. */
  bars: number;
  /** A server message, or one of parseComposition's codes: "no-json" | "bad-json" | "empty". */
  error: string | null;
  draft: Song | null;
  /** The last request, so the form keeps it when the tab is reopened. */
  request: { prompt: string; seconds: number; instruments: string[] } | null;
}

function loadDraft(): Song | null {
  try {
    return readSong(JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null"));
  } catch {
    return null;
  }
}

let state: ComposeState = { busy: false, bars: 0, error: null, draft: loadDraft(), request: null };
let controller: AbortController | null = null;
const listeners = new Set<() => void>();

function update(patch: Partial<ComposeState>) {
  state = { ...state, ...patch };
  if ("draft" in patch) {
    try {
      if (patch.draft) localStorage.setItem(DRAFT_KEY, JSON.stringify(patch.draft));
      else localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* storage full or blocked: the draft still lives in memory */
    }
  }
  listeners.forEach((l) => l());
}

export const composer = {
  subscribe(l: () => void) {
    listeners.add(l);
    return () => void listeners.delete(l);
  },
  get: () => state,

  stop() {
    controller?.abort();
  },

  setDraft(draft: Song | null) {
    update({ draft });
  },

  /** `instruments`: the ensemble they picked; empty lets the composer choose. */
  async compose(prompt: string, seconds: number, instruments: string[], lang: string) {
    if (state.busy) return;
    const ctrl = new AbortController();
    controller = ctrl;
    update({ busy: true, bars: 0, error: null, request: { prompt, seconds, instruments } });
    let text = "";
    try {
      const res = await fetch("/api/compose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: prompt, seconds, instruments, lang }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.error ?? `HTTP ${res.status}`);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
        // Every bar is an object of note lists, so it closes with "]}" followed by "," or "]".
        const bars = text.match(/\]\s*\}\s*[,\]]/g)?.length ?? 0;
        if (bars !== state.bars) update({ bars });
      }
      update({ busy: false, draft: parseComposition(text, { prompt, seconds }) });
    } catch (err) {
      update({ busy: false, error: (err as Error).name === "AbortError" ? null : (err as Error).message });
    } finally {
      controller = null;
    }
  },
};

export const useCompose = () => useSyncExternalStore(composer.subscribe, composer.get);
/** Re-renders only when composing starts or stops. */
export const useComposing = () => useSyncExternalStore(composer.subscribe, () => composer.get().busy);
