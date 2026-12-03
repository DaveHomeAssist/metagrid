"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  MEMORY_EVENT,
  addActiveSeconds,
  recordVisit,
  refreshContactSnapshot,
} from "@/lib/intent";

const TICK_SECONDS = 5;
/** Time only counts while the tab is visible and the visitor did something recently. */
const IDLE_AFTER_MS = 60_000;

/**
 * Records which site pages a visitor reads and for how long, on this device
 * only (see src/lib/intent.ts). Renders nothing.
 */
export default function ReadingTracker() {
  const pathname = usePathname();
  const lastActivity = useRef(0);

  useEffect(() => {
    const mark = () => {
      lastActivity.current = Date.now();
    };
    mark();
    const events = ["scroll", "pointerdown", "pointermove", "keydown", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, mark, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, mark));
  }, []);

  useEffect(() => {
    recordVisit(pathname);
    // A new arrival on the contact page should see reading done since the last one.
    refreshContactSnapshot();
    window.dispatchEvent(new Event(MEMORY_EVENT));
    lastActivity.current = Date.now();

    const timer = window.setInterval(() => {
      const active = Date.now() - lastActivity.current < IDLE_AFTER_MS;
      if (document.visibilityState === "visible" && active) {
        addActiveSeconds(pathname, TICK_SECONDS);
      }
    }, TICK_SECONDS * 1000);
    return () => window.clearInterval(timer);
  }, [pathname]);

  return null;
}
