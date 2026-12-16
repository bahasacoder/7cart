"use client";

type TopHeaderProps = {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenMobile: () => void;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  onNewOrder?: () => void;
};

export default function TopHeader({
  darkMode,
  onToggleDarkMode,
  onOpenMobile,
  searchQuery,
  onSearchChange,
  onNewOrder,
}: TopHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-zinc-200 bg-white/85 px-4 backdrop-blur-md sm:px-6 dark:border-zinc-800 dark:bg-zinc-950/85">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-100 lg:hidden dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          ☰
        </button>

        {/* Search Input */}
        <div className="relative hidden sm:block">
          <input
            type="search"
            value={searchQuery ?? ""}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search anything..."
            className="w-64 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 pr-12 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:outline-none md:w-80 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          />
          <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-label="Toggle theme"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-xs text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          {darkMode ? "☀" : "☾"}
        </button>
        <button
          type="button"
          onClick={onNewOrder}
          className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          + New Order
        </button>
      </div>
    </header>
  );
}
