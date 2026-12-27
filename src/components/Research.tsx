import Link from "next/link";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export function pageMeta(path: string, title: string, description: string): Metadata {
  const url = "https://davehomeassist.github.io/metagrid/" + path + "/";
  const social = { title: title + " | Metagrid", description };
  return { title, description, alternates: { canonical: url },
    openGraph: { ...social, url }, twitter: social };
}

export function Intro({ label, title, lead, children }: {
  label: string; title: ReactNode; lead: string; children?: ReactNode;
}) {
  return (
    <header className="mg-intro">
      <div className="mg-label">{label} <span>Concept stage</span></div>
      <h1>{title}</h1>
      <p>{lead}</p>
      {children}
    </header>
  );
}

export function IndexRows({ rows, next, href }: {
  rows: [string, string, string, string][]; next: string; href: string;
}) {
  return (
    <>
      <div className="mg-rows">
        {rows.map(([title, body, label, note], index) => (
          <section className="mg-row" key={title}>
            <h2><span aria-hidden="true">0{index + 1} /</span>{title}</h2>
            <p>{body}</p>
            <p className="mg-note"><strong>{label}</strong>{note}</p>
          </section>
        ))}
      </div>
      <Link className="mg-action" href={href}>{next} <span aria-hidden="true">→</span></Link>
    </>
  );
}

// Illustrative geometry only. No measured or simulated field data.
export function LinkStudy() {
  return (
    <figure className="mg-study">
      <div className="mg-label">Fig. 01 / Link study <span>Conceptual</span></div>
      <svg viewBox="0 0 520 360" aria-hidden="true" fill="none">
        <defs>
          <pattern id="mesh" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M0 24V0H24" stroke="#87dfdd" strokeOpacity=".17" />
          </pattern>
          <linearGradient id="beam">
            <stop stopColor="#50ffcd" />
            <stop offset=".55" stopColor="#a1efff" />
            <stop offset="1" stopColor="#92aaff" />
          </linearGradient>
        </defs>
        <rect width="520" height="360" fill="url(#mesh)" />
        <path d="M1 17V1H17M503 1H519V17M1 343V359H17M503 359H519V343" stroke="#7194a5" />
        <g transform="rotate(-13 260 170)">
          {Array.from({ length: 5 }, (_, i) => (
            <ellipse key={i} cx={174+i*43} cy="170" rx={7+i*.9} ry={57-i*4}
              stroke="#84e9dc" strokeDasharray="3 5" opacity=".28" />
          ))}
          {Array.from({ length: 25 }, (_, i) => (
            <path key={i} d={`M118 ${106+i*5.3} C224 ${100+i*5.7} 300 ${156+i*1.1} 411 ${122+i*4}`}
              stroke="url(#beam)" strokeOpacity={i % 6 ? .36 : .94} />
          ))}
          {[98, 422].map((x, i) => (
            <g key={x} transform={`translate(${x} 170) skewY(20)`} color={i ? "#aec7ff" : "#70f9d3"} stroke="currentColor">
              <path d="M-37 -89L-49 -81V98L-37 89M-49 98L23 98L37 89H-37Z" fill="#112c36" strokeOpacity=".6" />
              <rect x="-37" y="-89" width="74" height="178" rx="2" fill="#0b222d" />
              {Array.from({ length: 50 }, (_, j) => (
                <g key={j} transform={`translate(${-33+(j%5)*14.5} ${-83+Math.floor(j/5)*17})`}>
                  <rect width="10.6" height="12.7" rx="1" fill="currentColor" fillOpacity=".1" strokeWidth=".75" />
                  <circle cx="5.3" cy="6.3" r="1.2" opacity=".7" />
                </g>
              ))}
            </g>
          ))}
        </g>
        <g fontFamily="monospace" fontSize="13" fill="#b4c5d6">
          <path d="M78 111V65H31" stroke="#6af5cb" />
          <text x="30" y="43" fill="#6af5cb">A / TX</text>
          <text x="30" y="59">TRANSMITTER</text>
          <path d="M444 225V275H490" stroke="#aec7ff" />
          <text x="490" y="294" textAnchor="end" fill="#aec7ff">B / RX</text>
          <text x="490" y="310" textAnchor="end">RECEIVER</text>
          <path d="M171 290H350M171 285v10M350 285v10" stroke="#668393" />
          <text x="260" y="310" textAnchor="middle">PROPOSED PATH</text>
        </g>
      </svg>
      <figcaption><b>A transmitter array (A)</b> would direct energy toward a receiver (B). The lines illustrate the idea. They do not represent measured fields.</figcaption>
    </figure>
  );
}
