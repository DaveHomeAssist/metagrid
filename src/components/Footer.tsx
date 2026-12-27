import MemoryControl from "@/components/MemoryControl";

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-[#1f2533] py-10 px-6">
      <div className="max-w-[1200px] mx-auto flex justify-between items-center flex-wrap gap-4">
        <div className="font-[var(--font-display)] font-extrabold text-sm text-[#a6b3c3] tracking-tight">
          METAGRID
        </div>
        <div className="font-[var(--font-mono)] text-[11px] text-[#a6b3c3] flex gap-4 flex-wrap">
          <span>&copy; {new Date().getFullYear()} Metagrid. All rights reserved.</span>
          <span className="text-[#a6b3c3]">&middot;</span>
          <span>Research concept</span>
        </div>
        <MemoryControl />
      </div>
    </footer>
  );
}
