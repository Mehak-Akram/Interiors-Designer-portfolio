"use client";

import { useSyncExternalStore } from "react";
import { isContactService, type ContactService } from "@/lib/contact-options";

/**
 * Tiny shared store for the service preselected from a Pricing CTA.
 *
 * Pricing writes to it right before the browser follows `#contact`; the
 * Contact form subscribes and highlights the matching chip. The selection is
 * mirrored to sessionStorage so it survives hash navigation and reloads,
 * while a window event keeps every subscriber in sync.
 */

const STORAGE_KEY = "contact:selected-service";
const CHANGE_EVENT = "contact:servicechange";

let current: ContactService | null = null;
let restored = false;

function restore() {
  if (restored || typeof window === "undefined") return;
  restored = true;
  try {
    const stored = window.sessionStorage.getItem(STORAGE_KEY);
    current = stored && isContactService(stored) ? stored : null;
  } catch {
    current = null;
  }
}

export function getSelectedContactService(): ContactService | null {
  restore();
  return current;
}

export function selectContactService(service: ContactService | null) {
  restore();
  if (current === service) return;

  current = service;
  try {
    if (service) {
      window.sessionStorage.setItem(STORAGE_KEY, service);
    } else {
      window.sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Storage can be unavailable (private mode); selection still lives in memory.
  }
  window.dispatchEvent(
    new CustomEvent<ContactService | null>(CHANGE_EVENT, { detail: service }),
  );
}

function subscribeContactService(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

/** Returns the service requested from Pricing, or `null` when none was chosen. */
export function useSelectedContactService(): ContactService | null {
  return useSyncExternalStore(
    subscribeContactService,
    getSelectedContactService,
    () => null,
  );
}
