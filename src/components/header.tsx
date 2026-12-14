import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-24 max-w-[1200px] items-center px-6 justify-between">
        <Link
          href="/"
          aria-label="Liberty. home"
          className="font-display text-2xl font-bold text-foreground"
        >
          Liberty<span className="text-accent-fill">.</span>
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}