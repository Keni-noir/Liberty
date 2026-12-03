"use client";
export function ThemeToggle() {
   function toggle() {
  const isDark = document.documentElement.classList.toggle("dark");
  document.cookie = `theme=${isDark ? "dark" : "light"}; path=/; max-age=31536000; SameSite=Lax`;
}

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      className="rounded-full border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-surface"
    >
      <span className="dark:hidden">Dark</span>
      <span className="hidden dark:inline">Light</span>
    </button>
  );
}