"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/technology", label: "Technology" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/safety", label: "Safety" },
  { href: "/team", label: "Team" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export default function Nav() {
  const path = usePathname().replace(/\/$/, "") || "/";
  return <Navigation key={path} path={path} />;
}

function Navigation({ path }: { path: string }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 60rem)");
    const close = () => setOpen(false);
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !nav.current?.contains(event.target)) close();
    };
    wide.addEventListener("change", close);
    document.addEventListener("pointerdown", outside);
    return () => {
      wide.removeEventListener("change", close);
      document.removeEventListener("pointerdown", outside);
    };
  }, []);

  return (
    <nav ref={nav} aria-label="Primary" className="mg-nav"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <div className="mg-wrap">
        <Link className="mg-brand" href="/" onClick={() => setOpen(false)}>
          <svg width="29" height="30" viewBox="0 0 29 30" aria-hidden="true">
            <path d="M2 28V9l6-4v19M14 26V7l6-4v19M26 26V8" stroke="currentColor" strokeWidth="3" fill="none" />
          </svg>
          METAGRID
        </Link>
        <button ref={trigger} type="button" aria-expanded={open}
          aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
          {open ? "Close ×" : "Menu ☰"}
        </button>
        <div id="mobile-menu" data-open={open}>
          {links.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
              onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
