"use client";

import { useState, useSyncExternalStore } from "react";
import { MEMORY_EVENT, clearAll, isRemembering, memoryAvailable, setRemember } from "@/lib/intent";

function subscribe(onChange: () => void) {
  window.addEventListener(MEMORY_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(MEMORY_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

// Hidden in the static HTML (no storage there) and in browsers that block storage,
// where there is nothing to remember or clear.
const readState = () => (!memoryAvailable() ? "unknown" : isRemembering() ? "on" : "off");
const serverState = () => "unknown";

const buttonClass =
  "inline-block py-1 underline underline-offset-2 text-[#8892a4] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d4aa] rounded-sm px-1 cursor-pointer";

/** Footer notice and controls for the on-device reading memory. */
export default function MemoryControl() {
  const state = useSyncExternalStore(subscribe, readState, serverState);
  const [status, setStatus] = useState("");

  if (state === "unknown") return null;

  const notify = (message: string) => {
    window.dispatchEvent(new Event(MEMORY_EVENT));
    setStatus(message);
  };

  return (
    <div className="w-full font-[var(--font-mono)] text-[11px] text-[#7a8494] leading-relaxed">
      {state === "on" ? (
        <>
          On-device memory is on: this browser remembers which pages you read and any
          unsent message, to fill in the contact form for you. Nothing is sent anywhere.{" "}
          <button
            type="button"
            className={buttonClass}
            onClick={() => {
              setRemember(false);
              notify("Memory turned off and cleared.");
            }}
          >
            Turn off
          </button>{" "}
          ·{" "}
          <button
            type="button"
            className={buttonClass}
            onClick={() => {
              clearAll();
              notify("Reading history and draft cleared.");
            }}
          >
            Clear
          </button>
        </>
      ) : (
        <>
          On-device memory is off.{" "}
          <button
            type="button"
            className={buttonClass}
            onClick={() => {
              setRemember(true);
              notify("Memory turned on.");
            }}
          >
            Turn on
          </button>
        </>
      )}
      <span role="status" aria-live="polite" className="ml-2 text-[#00d4aa]">
        {status}
      </span>
    </div>
  );
}
