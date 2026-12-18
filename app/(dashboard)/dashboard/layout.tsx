"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type FormEvent,
  type ReactNode,
} from "react";
import "./dashboard.css";
import SidebarContent, { NAV_GROUPS } from "./SidebarContent";
import TopHeader from "./TopHeader";
import { handleGitHubFileRequest } from "@/lib/githubFile";
import type { Product } from "@/types/product";

type DashboardContextValue = {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  products: Product[] | undefined;
  setProducts: (products: Product[]) => void;
  githubConfig: {
    token: string;
    owner: string;
    repo: string;
    path: string;
    branch: string;
  };
  notice: string;
  setNotice: (msg: string) => void;
};

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error("useDashboard must be used inside DashboardLayout");
  }
  return ctx;
}

const THEME_STORAGE_KEY = "apex-dashboard-dark-mode";
const TAB_STORAGE_KEY = "apex-dashboard-active-tab";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
   const [darkMode, setDarkMode] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  // const [activeTab, setActiveTab] = useState("Products");
  const [activeTab, setActiveTabState] = useState("Products");
  const [searchQuery, setSearchQuery] = useState("");

  // GitHub JSON states
  const [token, setToken] = useState("");
  const [owner, setOwner] = useState("");
  const [repo, setRepo] = useState("");
  const [path, setPath] = useState("data/database.json");
  const [branch, setBranch] = useState("");
  const [products, setProducts] = useState<Product[] | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const targetReady = Boolean(
    token.trim() && owner.trim() && repo.trim() && path.trim(),
  );

   // 1. Restore saved darkMode and activeTab after mount
  useEffect(() => {
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme !== null) {
      setDarkMode(savedTheme === "true");
    }

    const savedTab = window.localStorage.getItem(TAB_STORAGE_KEY);
    if (savedTab) {
      setActiveTabState(savedTab);
    }

    setMounted(true);
  }, []);

  // 2. Sync darkMode to <html> and localStorage
  useEffect(() => {
    if (!mounted) return;
    window.localStorage.setItem(THEME_STORAGE_KEY, String(darkMode));
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode, mounted]);

   // 3. Wrapper that updates state AND persists to localStorage
  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
    window.localStorage.setItem(TAB_STORAGE_KEY, tab);
  };

  useEffect(() => {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved !== null) {
      setDarkMode(saved === "true");
    }
    setMounted(true);
  }, []);

  // 2. Sync class to <html> and save to localStorage whenever darkMode changes
  useEffect(() => {
    if (!mounted) return;
    window.localStorage.setItem(THEME_STORAGE_KEY, String(darkMode));
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode, mounted]);

  const handleToggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  async function handleLoad(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      const result = await handleGitHubFileRequest("GET", token, {
        owner,
        repo,
        path,
        ...(branch.trim() ? { ref: branch } : {}),
      });
      if (!result.content) throw new Error("File content is empty.");
      const parsed = JSON.parse(result.content);
      if (Array.isArray(parsed?.products)) {
        setProducts(parsed.products);
      }
      setNotice("Data produk berhasil dimuat dari GitHub.");
      setMobileOpen(false);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Gagal memuat file JSON.");
    } finally {
      setBusy(false);
    }
  }

  const sharedSidebarProps = {
    navGroups: NAV_GROUPS,
    activeTab,
    onSelectTab: setActiveTab,
    darkMode,
    onToggleDarkMode: () => setDarkMode((prev) => !prev),
    token,
    setToken,
    owner,
    setOwner,
    repo,
    setRepo,
    path,
    setPath,
    branch,
    setBranch,
    targetReady,
    busy,
    onSubmit: handleLoad,
  };

  return (
    <DashboardContext.Provider
      value={{
        activeTab,
        setActiveTab,
        searchQuery,
        setSearchQuery,
        products,
        setProducts,
        githubConfig: { token, owner, repo, path, branch },
        notice,
        setNotice,
      }}
    >
      <div className={`dashboard-container ${darkMode ? "dark" : ""}`}>
        <div className="flex min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
          {/* Desktop Sidebar */}
          <aside className="hidden w-72 shrink-0 border-r border-zinc-200 lg:block dark:border-zinc-800">
            <div className="sticky top-0 h-screen overflow-y-auto">
              <SidebarContent {...sharedSidebarProps} />
            </div>
          </aside>

          {/* Mobile Drawer Overlay */}
          {mobileOpen && (
            <div
              className="fixed inset-0 z-50 flex bg-black/50 backdrop-blur-xs lg:hidden"
              onClick={() => setMobileOpen(false)}
            >
              <aside
                className="h-full w-72 overflow-y-auto border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
                onClick={(e) => e.stopPropagation()}
              >
                <SidebarContent
                  {...sharedSidebarProps}
                  onCloseMobile={() => setMobileOpen(false)}
                />
              </aside>
            </div>
          )}

          {/* Main Column */}
          <div className="flex min-w-0 flex-1 flex-col">
            <TopHeader
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((prev) => !prev)}
              onOpenMobile={() => setMobileOpen(true)}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />

            <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
              {notice && (
                <div className="mb-4 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-medium text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
                  {notice}
                </div>
              )}
              {children}
            </main>
          </div>
        </div>
      </div>
    </DashboardContext.Provider>
  );
}
