import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center px-6 justify-between">
        <Link
          href="/"
          aria-label="Liberty. home"
          className="font-display text-2xl font-bold text-slate-900"
        >
          Liberty<span className="text-sky-600">.</span>
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}