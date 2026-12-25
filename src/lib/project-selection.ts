"use client";

import { useSyncExternalStore } from "react";

/**
 * Tiny shared store for the active project.
 *
 * The Portfolio list writes to it when a project is clicked; the Project
 * Details section (Step 06) subscribes to it to activate the matching tab.
 * The selection is mirrored to sessionStorage so it survives a reload or a
 * hash navigation, and a window event keeps every subscriber in sync.
 */

const STORAGE_KEY = "portfolio:selected-project";
const CHANGE_EVENT = "portfolio:projectchange";

let current: string | null = null;
let restored = false;

function restore() {
  if (restored || typeof window === "undefined") return;
  restored = true;
  try {
    current = window.sessionStorage.getItem(STORAGE_KEY);
  } catch {
    current = null;
  }
}

export function getSelectedProject(): string | null {
  restore();
  return current;
}

export function selectProject(slug: string) {
  restore();
  if (current === slug) return;

  current = slug;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, slug);
  } catch {
    // Storage can be unavailable (private mode); selection still lives in memory.
  }
  window.dispatchEvent(new CustomEvent<string>(CHANGE_EVENT, { detail: slug }));
}

export function subscribeProject(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

/** Returns the active project slug, or `null` before any project was chosen. */
export function useSelectedProject(): string | null {
  return useSyncExternalStore(subscribeProject, getSelectedProject, () => null);
}
