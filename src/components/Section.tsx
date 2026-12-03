import { ReactNode } from "react";

export function Section({
  id,
  children,
  className = "",
}: {
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={`relative z-10 py-24 px-6 max-w-[1100px] mx-auto ${className}`}
    >
      {children}
    </section>
  );
}

export function SectionLabel({ text }: { text: string }) {
  return (
    <div className="font-[var(--font-mono)] text-[11px] tracking-[0.18em] uppercase text-[#00d4aa] mb-3 flex items-center gap-2.5">
      <span className="w-5 h-px bg-[#00d4aa] inline-block" />
      {text}
    </div>
  );
}

/** Section heading. `level={1}` marks the page title on pages whose hero is a section. */
export function SectionTitle({
  children,
  level = 2,
}: {
  children: ReactNode;
  level?: 1 | 2;
}) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <Heading className="font-[var(--font-display)] text-[clamp(28px,4vw,42px)] font-bold text-white mb-5 leading-[1.15] tracking-tight">
      {children}
    </Heading>
  );
}

export function SectionBody({ children }: { children: ReactNode }) {
  return (
    <p className="font-[var(--font-body)] text-base text-[#8892a4] leading-relaxed max-w-[600px] mb-12">
      {children}
    </p>
  );
}
