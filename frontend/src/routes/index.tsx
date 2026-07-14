import { createFileRoute } from "@tanstack/react-router";
import memoriesLogo from "@/assets/memories-logo.png";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { toast, Toaster } from "sonner";
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Command,
  Compass,
  Eye,
  Globe2,
  LogOut,
  MapPin,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  User as UserIcon,
  X,
} from "lucide-react";

import {
  fetchStories,
  matchesLocationFilter,
  type AuthUser,
  type Story,
} from "@/lib/memories-api";
import StoryCard from "@/components/memories/StoryCard";
import StoryDrawer from "@/components/memories/StoryDrawer";
import AuthModal from "@/components/memories/AuthModal";
import CreateStoryModal from "@/components/memories/CreateStoryModal";
import { cn } from "@/lib/utils";

const MemoriesMap = lazy(() => import("@/components/memories/MemoriesMap"));

function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Memories — A living atlas of moments" },
      {
        name: "description",
        content:
          "An immersive world map where every pin is a story. Discover, save and share memories anchored to real places.",
      },
      { property: "og:title", content: "Memories — A living atlas of moments" },
      {
        property: "og:description",
        content: "An immersive world map where every pin is a story.",
      },
    ],
  }),
  component: MemoriesApp,
});

type ViewMode = "explore" | "mystories" | "saved";
type SortMode = "newest" | "oldest" | "featured";

const LOCATIONS = [
  { key: "all", label: "All regions" },
  { key: "india", label: "India" },
  { key: "asia", label: "Asia" },
  { key: "europe", label: "Europe" },
  { key: "namerica", label: "N. America" },
  { key: "samerica", label: "S. America" },
  { key: "africa", label: "Africa" },
  { key: "oceania", label: "Oceania" },
];

const SORTS: { key: SortMode; label: string }[] = [
  { key: "newest", label: "Newest" },
  { key: "oldest", label: "Oldest" },
  { key: "featured", label: "Featured" },
];

const NAV_ITEMS: { key: ViewMode; label: string; icon: typeof Compass; auth?: boolean }[] = [
  { key: "explore", label: "Explore", icon: Compass },
  { key: "mystories", label: "Mine", icon: UserIcon, auth: true },
  { key: "saved", label: "Saved", icon: Bookmark },
];

function MemoriesApp() {
  const mounted = useMounted();
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("explore");
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("all");
  const [sortMode, setSortMode] = useState<SortMode>("newest");
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
  const [activeStoryId, setActiveStoryId] = useState<number | null>(null);
  const [drawerStory, setDrawerStory] = useState<Story | null>(null);
  const [pendingCoords, setPendingCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [reelOpen, setReelOpen] = useState(true);
  const focusRef = useRef<((story: Story) => void) | null>(null);
  const reelRef = useRef<HTMLDivElement | null>(null);

  // Cursor spotlight
  const cursorX = useMotionValue(-500);
  const cursorY = useMotionValue(-500);
  const sx = useSpring(cursorX, { damping: 25, stiffness: 200, mass: 0.4 });
  const sy = useSpring(cursorY, { damping: 25, stiffness: 200, mass: 0.4 });
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
    };
    window.addEventListener("mousemove", handler);
    return () => window.removeEventListener("mousemove", handler);
  }, [cursorX, cursorY]);

  // Restore local state
  useEffect(() => {
    try {
      const raw = localStorage.getItem("currentUser");
      if (raw) setUser(JSON.parse(raw));
      const rawSaved = localStorage.getItem("memories:saved");
      if (rawSaved) setSavedIds(new Set(JSON.parse(rawSaved)));
    } catch {}
  }, []);
  useEffect(() => {
    if (user) localStorage.setItem("currentUser", JSON.stringify(user));
  }, [user]);
  useEffect(() => {
    localStorage.setItem("memories:saved", JSON.stringify(Array.from(savedIds)));
  }, [savedIds]);

  useEffect(() => {
    let cancel = false;
    (async () => {
      setLoading(true);
      try {
        const data = await fetchStories();
        if (cancel) return;
        if (!data || data.length === 0) {
          const { DEMO_STORIES } = await import("@/lib/demo-stories");
          setStories(DEMO_STORIES);
          toast("Showing demo memories");
        } else {
          setStories(data);
        }
      } catch {
        if (cancel) return;
        const { DEMO_STORIES } = await import("@/lib/demo-stories");
        setStories(DEMO_STORIES);
        toast("Backend unreachable — showing demo memories");
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => {
      cancel = true;
    };
  }, []);

  // Popular tags
  const popularTags = useMemo(() => {
    const counts: Record<string, number> = {};
    stories.forEach((s) => {
      (s.tags ?? "")
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean)
        .forEach((t) => {
          counts[t] = (counts[t] ?? 0) + 1;
        });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([t]) => t);
  }, [stories]);

  // Filtering
  const filteredStories = useMemo(() => {
    const term = search.trim().toLowerCase();
    let out = stories.filter((s) => {
      if (viewMode === "mystories" && user) return s.userId === user.id;
      if (viewMode === "saved") return savedIds.has(s.id);
      return true;
    });
    if (term) {
      out = out.filter((s) =>
        `${s.title ?? ""} ${s.content ?? ""} ${s.tags ?? ""}`
          .toLowerCase()
          .includes(term),
      );
    }
    out = out.filter((s) => matchesLocationFilter(s, locationFilter));
    if (selectedTags.size > 0) {
      out = out.filter((s) => {
        const st = (s.tags ?? "")
          .split(",")
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean);
        return Array.from(selectedTags).some((t) => st.includes(t));
      });
    }
    if (sortMode === "newest") {
      out = [...out].sort(
        (a, b) =>
          new Date(b.createdAt ?? 0).getTime() -
          new Date(a.createdAt ?? 0).getTime(),
      );
    } else if (sortMode === "oldest") {
      out = [...out].sort(
        (a, b) =>
          new Date(a.createdAt ?? 0).getTime() -
          new Date(b.createdAt ?? 0).getTime(),
      );
    }
    return out;
  }, [stories, viewMode, user, savedIds, search, locationFilter, selectedTags, sortMode]);

  const contributors = useMemo(() => {
    const ids = new Set<number>();
    stories.forEach((s) => s.userId != null && ids.add(s.userId));
    return ids.size;
  }, [stories]);

  const regionsCovered = useMemo(() => {
    const set = new Set<string>();
    stories.forEach((s) => {
      Object.entries({
        india: { minLat: 6, maxLat: 36, minLng: 68, maxLng: 98 },
        asia: { minLat: -10, maxLat: 80, minLng: 25, maxLng: 150 },
        europe: { minLat: 35, maxLat: 72, minLng: -25, maxLng: 45 },
        namerica: { minLat: 7, maxLat: 83, minLng: -170, maxLng: -50 },
        samerica: { minLat: -56, maxLat: 13, minLng: -82, maxLng: -35 },
        africa: { minLat: -35, maxLat: 37, minLng: -20, maxLng: 55 },
        oceania: { minLat: -50, maxLat: 0, minLng: 110, maxLng: 180 },
      }).forEach(([k, b]) => {
        if (
          s.latitude >= b.minLat &&
          s.latitude <= b.maxLat &&
          s.longitude >= b.minLng &&
          s.longitude <= b.maxLng
        ) {
          set.add(k);
        }
      });
    });
    return set.size;
  }, [stories]);

  const handleMapClick = useCallback(
    (lat: number, lng: number) => {
      if (!user) {
        toast.warning("Sign in to pin a memory");
        setAuthOpen(true);
        return;
      }
      // Coordinates are already normalized by the map component.
      setPendingCoords({ lat, lng });
      setCreateOpen(true);
    },
    [user],
  );
  const handleMarkerClick = useCallback((s: Story) => setDrawerStory(s), []);
  const handleMarkerHover = useCallback(
    (s: Story | null) => setActiveStoryId(s?.id ?? null),
    [],
  );
  const registerFocus = useCallback(
    (fn: (story: Story) => void) => {
      focusRef.current = fn;
    },
    [],
  );

  const toggleBookmark = useCallback((id: number) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        toast("Removed from saved");
      } else {
        next.add(id);
        toast.success("Saved to your collection");
      }
      return next;
    });
  }, []);

  const clearFilters = () => {
    setSearch("");
    setLocationFilter("all");
    setSortMode("newest");
    setSelectedTags(new Set());
  };

  // Reel scroll
  const scrollReel = (dir: 1 | -1) => {
    reelRef.current?.scrollBy({ left: dir * 360, behavior: "smooth" });
  };

  // Keyboard: ⌘K focus search, Esc close things
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setFiltersOpen(false);
        setUserMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const activeStory = useMemo(
    () => filteredStories.find((s) => s.id === activeStoryId) ?? null,
    [filteredStories, activeStoryId],
  );

  return (
    <div className="relative h-dvh w-dvw overflow-hidden bg-background text-foreground">
      {/* Cursor spotlight */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[5] h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60 mix-blend-screen"
        style={{
          x: sx,
          y: sy,
          background:
            "radial-gradient(closest-side, oklch(0.72 0.14 165 / 0.18), transparent 70%)",
        }}
      />

      {/* Aurora overlay above map (subtle) */}
      <div className="aurora-anim pointer-events-none absolute inset-0 z-[1] opacity-70" aria-hidden />
      <div className="pointer-events-none absolute -left-40 top-20 z-[1] h-96 w-96 rounded-full bg-primary/20 blur-3xl blob" aria-hidden />
      <div className="pointer-events-none absolute -right-40 top-1/2 z-[1] h-[500px] w-[500px] rounded-full bg-[var(--accent-violet)]/15 blur-3xl blob-delayed" aria-hidden />

      <Toaster
        theme="dark"
        position="top-center"
        toastOptions={{
          style: {
            background: "var(--surface-elevated)",
            border: "1px solid var(--border-strong)",
            color: "var(--foreground)",
            borderRadius: "14px",
          },
        }}
      />

      {/* Full-screen map */}
      <div className="absolute inset-0 z-0">
        {mounted ? (
          <Suspense
            fallback={
              <div className="grid h-full place-items-center bg-background">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
              </div>
            }
          >
            <MemoriesMap
              stories={filteredStories}
              activeStoryId={activeStoryId}
              onMarkerClick={handleMarkerClick}
              onMarkerHover={handleMarkerHover}
              onMapClick={handleMapClick}
              registerFocus={registerFocus}
            />
          </Suspense>
        ) : (
          <div className="grid h-full place-items-center">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
          </div>
        )}
      </div>

      {/* Vignette on map */}
      <div
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, oklch(0.14 0.018 260 / 0.6) 100%)",
        }}
        aria-hidden
      />

      {/* TOP: floating command bar */}
      <motion.header
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
        className="pointer-events-none absolute inset-x-0 top-0 z-30 p-4 sm:p-5"
      >
        <div className="pointer-events-auto mx-auto flex max-w-[1600px] items-center gap-3">
          {/* Brand */}
          <a href="/" className="glass-strong group flex shrink-0 items-center gap-2.5 rounded-2xl p-2 pr-4 transition-all hover:ring-glow">
            <div className="relative h-9 w-9 shrink-0">
              <img
                src={memoriesLogo}
                alt="Memories"
                className="relative z-10 h-9 w-9 rounded-xl object-cover"
              />
              <span className="absolute -inset-1 -z-0 rounded-xl bg-primary/50 blur-lg transition-opacity group-hover:opacity-100" aria-hidden />
            </div>
            <div className="hidden leading-tight sm:block">
              <div className="font-display text-lg italic text-gradient">Memories</div>
              <div className="text-[9px] uppercase tracking-[0.24em] text-muted-foreground">Living Atlas</div>
            </div>
          </a>

          {/* Search + region pills */}
          <div className="glass-strong pointer-events-auto flex flex-1 items-center gap-1 rounded-2xl p-1.5">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                ref={searchInputRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                type="text"
                placeholder="Search stories, places, tags…"
                className="w-full rounded-xl bg-transparent py-2.5 pl-10 pr-16 text-sm text-foreground outline-none placeholder:text-muted-foreground"
                aria-label="Search stories"
              />
              <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-md border border-border-strong bg-surface/70 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:flex">
                <Command className="h-3 w-3" />K
              </kbd>
            </div>
            <button
              onClick={() => setFiltersOpen((v) => !v)}
              className={cn(
                "relative flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors",
                filtersOpen
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
              aria-label="Toggle filters"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Filters</span>
              {(selectedTags.size > 0 || locationFilter !== "all") && (
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
              )}
            </button>
          </div>

          {/* Auth cluster */}
          <div className="flex shrink-0 items-center gap-2">
            {!user && !isGuest && (
              <button
                onClick={() => {
                  setIsGuest(true);
                  toast("Browsing as guest");
                }}
                className="glass btn-magnetic hidden items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium sm:inline-flex"
              >
                <Eye className="h-3.5 w-3.5" /> Guest
              </button>
            )}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="glass-strong btn-magnetic flex items-center gap-2 rounded-2xl p-1.5 pr-3"
                  aria-label="User menu"
                >
                  <div className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-primary to-primary-glow text-xs font-bold text-primary-foreground">
                    {user.fullName?.[0]?.toUpperCase() ?? "U"}
                  </div>
                  <span className="hidden max-w-[100px] truncate text-sm font-medium sm:inline">
                    {user.fullName?.split(" ")[0]}
                  </span>
                </button>
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.15 }}
                      className="glass-strong absolute right-0 top-full mt-2 w-72 overflow-hidden rounded-2xl shadow-[var(--shadow-elevated)]"
                    >
                      <div className="border-b border-border p-4">
                        <div className="text-sm font-semibold text-foreground">{user.fullName}</div>
                        <div className="truncate text-xs text-muted-foreground">{user.email}</div>
                      </div>
                      <button
                        onClick={() => {
                          setUser(null);
                          setIsGuest(false);
                          localStorage.removeItem("currentUser");
                          setUserMenuOpen(false);
                          setViewMode("explore");
                          toast("Signed out");
                        }}
                        className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm text-destructive transition-colors hover:bg-destructive/10"
                      >
                        <LogOut className="h-4 w-4" /> Sign out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="btn-magnetic shine inline-flex items-center gap-2 rounded-2xl bg-gradient-to-br from-primary to-primary-glow px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-glow)]"
              >
                <UserIcon className="h-4 w-4" />
                <span className="hidden sm:inline">Sign in</span>
              </button>
            )}
          </div>
        </div>
      </motion.header>

      {/* LEFT: vertical view-mode rail */}
      <motion.nav
        initial={{ x: -30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="pointer-events-auto absolute left-4 top-1/2 z-20 hidden -translate-y-1/2 sm:block"
      >
        <div className="glass-strong flex flex-col gap-1 rounded-2xl p-1.5">
          {NAV_ITEMS.filter((i) => !i.auth || !!user).map((item) => {
            const Icon = item.icon;
            const active = viewMode === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setViewMode(item.key)}
                className={cn(
                  "group relative grid h-11 w-11 place-items-center rounded-xl transition-colors",
                  active
                    ? "text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
                aria-label={item.label}
                title={item.label}
              >
                {active && (
                  <motion.span
                    layoutId="rail-indicator"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary to-primary-glow shadow-[var(--shadow-glow)]"
                  />
                )}
                <Icon className="relative z-10 h-4.5 w-4.5" />
                <span className="pointer-events-none absolute left-full ml-2 hidden whitespace-nowrap rounded-md bg-surface/95 px-2 py-1 text-[11px] font-medium text-foreground shadow-md backdrop-blur group-hover:block">
                  {item.label}
                </span>
                {item.key === "saved" && savedIds.size > 0 && (
                  <span className="absolute -right-1 -top-1 z-10 grid h-4 min-w-4 place-items-center rounded-full bg-accent-amber px-1 text-[9px] font-bold text-black">
                    {savedIds.size}
                  </span>
                )}
              </button>
            );
          })}
          <div className="my-1 h-px bg-border" />
          <div className="grid h-11 w-11 place-items-center rounded-xl text-muted-foreground" title={`${filteredStories.length} visible`}>
            <div className="grid h-6 w-6 place-items-center rounded-md bg-primary/15 text-[10px] font-bold text-primary">
              {filteredStories.length}
            </div>
          </div>
        </div>
      </motion.nav>

      {/* RIGHT: filters panel (collapsible) */}
      <AnimatePresence>
        {filtersOpen && (
          <motion.aside
            initial={{ x: 380, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 380, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 30 }}
            className="absolute right-4 top-24 z-20 w-[340px] max-w-[calc(100vw-2rem)]"
          >
            <div className="glass-strong space-y-5 rounded-3xl p-5 shadow-[var(--shadow-elevated)]">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Refine</div>
                  <div className="font-display text-2xl italic text-foreground">Curate the atlas</div>
                </div>
                <button
                  onClick={() => setFiltersOpen(false)}
                  className="grid h-8 w-8 place-items-center rounded-xl text-muted-foreground hover:bg-accent hover:text-foreground"
                  aria-label="Close filters"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div>
                <label className="mb-2 block text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">Region</label>
                <div className="flex flex-wrap gap-1.5">
                  {LOCATIONS.map((l) => (
                    <button
                      key={l.key}
                      onClick={() => setLocationFilter(l.key)}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-xs font-medium transition-all",
                        locationFilter === l.key
                          ? "border-primary/60 bg-primary/20 text-primary"
                          : "border-border bg-surface/60 text-muted-foreground hover:border-border-strong hover:text-foreground",
                      )}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">Sort</label>
                <div className="flex gap-1.5 rounded-xl bg-surface/60 p-1">
                  {SORTS.map((s) => (
                    <button
                      key={s.key}
                      onClick={() => setSortMode(s.key)}
                      className={cn(
                        "relative flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors",
                        sortMode === s.key ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {sortMode === s.key && (
                        <motion.span
                          layoutId="sort-indicator"
                          className="absolute inset-0 rounded-lg bg-primary shadow-[var(--shadow-glow)]"
                          transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        />
                      )}
                      <span className="relative z-10">{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {popularTags.length > 0 && (
                <div>
                  <label className="mb-2 block text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                    Trending tags
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {popularTags.map((tag) => {
                      const active = selectedTags.has(tag);
                      return (
                        <button
                          key={tag}
                          onClick={() =>
                            setSelectedTags((prev) => {
                              const next = new Set(prev);
                              if (next.has(tag)) next.delete(tag);
                              else next.add(tag);
                              return next;
                            })
                          }
                          className={cn(
                            "rounded-full border px-2.5 py-1 text-xs font-medium transition-all",
                            active
                              ? "border-primary/60 bg-primary/20 text-primary"
                              : "border-border bg-surface/60 text-muted-foreground hover:border-border-strong hover:text-foreground",
                          )}
                        >
                          #{tag}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                <span>{filteredStories.length} results</span>
                <button
                  onClick={clearFilters}
                  className="rounded-md px-2 py-1 font-medium text-primary hover:bg-primary/10"
                >
                  Reset all
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Editorial hero overlay (top-left over map) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.7 }}
        className="pointer-events-none absolute left-4 top-24 z-10 hidden max-w-md sm:left-24 sm:top-28 md:block"
      >
        <div className="glass rounded-3xl p-6">
          <div className="mb-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-primary">
            <Sparkles className="h-3 w-3" /> Volume {new Date().getFullYear()}
          </div>
          <h1 className="font-display text-5xl leading-[0.95] tracking-tight text-foreground lg:text-6xl">
            Every place<br />
            <em className="text-emerald-gradient">holds a story.</em>
          </h1>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
            A living atlas of moments — pinned by explorers across{" "}
            <span className="text-foreground">{regionsCovered || 7} regions</span>. Wander the globe below.
          </p>
          <div className="pointer-events-auto mt-4 flex flex-wrap items-center gap-2 text-xs">
            <StatChip icon={Globe2} label={`${stories.length} memories`} />
            <StatChip icon={UserIcon} label={`${contributors} travelers`} />
          </div>
        </div>
      </motion.div>

      {/* Contextual instruction toast */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[320px] z-[3] mx-auto flex justify-center px-4 sm:bottom-[300px]">
        <AnimatePresence>
          {(user || isGuest) && (
            <motion.div
              key="hint"
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 10, opacity: 0 }}
              className="glass rounded-full px-4 py-1.5 text-[11px] text-muted-foreground"
            >
              {user ? (
                <>
                  <span className="text-primary">Click anywhere</span> on the map to pin a memory
                </>
              ) : (
                "Sign in to pin your own memories"
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* FAB — Add Memory */}
      {user && (
        <motion.button
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.4 }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setCreateOpen(true)}
          className="btn-magnetic shine group absolute bottom-[calc(300px+1rem)] right-4 z-30 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground shadow-[var(--shadow-glow)] sm:right-6"
          aria-label="Add memory"
        >
          <Plus className="h-6 w-6" />
          <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-lg bg-surface/95 px-3 py-1.5 text-xs font-medium text-foreground shadow-md backdrop-blur group-hover:block">
            Pin a memory
          </span>
        </motion.button>
      )}

      {/* Reel collapse toggle */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        onClick={() => setReelOpen((v) => !v)}
        className="glass-strong absolute bottom-[calc(300px-14px)] left-1/2 z-30 flex h-7 -translate-x-1/2 items-center gap-1 rounded-full px-3 text-[10px] font-medium uppercase tracking-wider text-muted-foreground transition-transform hover:text-foreground"
        style={{
          bottom: reelOpen ? "calc(300px - 14px)" : "14px",
          transition: "bottom 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)",
        }}
        aria-label={reelOpen ? "Hide reel" : "Show reel"}
      >
        {reelOpen ? "Hide reel" : `Show ${filteredStories.length} memories`}
        <ChevronRight className={cn("h-3 w-3 transition-transform", reelOpen ? "rotate-90" : "-rotate-90")} />
      </motion.button>

      {/* BOTTOM: horizontal memory reel */}
      <motion.section
        initial={false}
        animate={{ y: reelOpen ? 0 : 320 }}
        transition={{ type: "spring", stiffness: 200, damping: 30 }}
        className="absolute inset-x-0 bottom-0 z-20"
      >
        <div className="glass-strong border-t border-border-strong">
          {/* Reel header */}
          <div className="flex items-center gap-3 px-4 pt-3 sm:px-6">
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                {viewMode === "explore" ? "Explore" : viewMode === "saved" ? "Saved" : "My memories"}
              </div>
              <h2 className="font-display text-xl italic leading-tight text-foreground">
                {viewMode === "explore"
                  ? "Stories from around the world"
                  : viewMode === "saved"
                    ? "Your bookmarked memories"
                    : "Places you've marked"}
              </h2>
            </div>
            <div className="ml-auto flex items-center gap-1.5">
              <button
                onClick={() => scrollReel(-1)}
                className="grid h-9 w-9 place-items-center rounded-full border border-border bg-surface/60 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                aria-label="Scroll left"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => scrollReel(1)}
                className="grid h-9 w-9 place-items-center rounded-full border border-border bg-surface/60 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                aria-label="Scroll right"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Reel */}
          <div
            ref={reelRef}
            className="no-scrollbar flex gap-4 overflow-x-auto scroll-smooth px-4 py-4 sm:px-6"
          >
            <AnimatePresence mode="popLayout">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={`sk-${i}`}
                    className="skeleton h-[240px] w-[320px] shrink-0 rounded-3xl"
                  />
                ))
              ) : filteredStories.length === 0 ? (
                <EmptyReel viewMode={viewMode} />
              ) : (
                filteredStories.map((story, i) => (
                  <StoryCard
                    key={story.id}
                    story={story}
                    isActive={activeStoryId === story.id}
                    isBookmarked={savedIds.has(story.id)}
                    onHover={() => {
                      setActiveStoryId(story.id);
                      focusRef.current?.(story);
                    }}
                    onLeave={() => setActiveStoryId(null)}
                    onClick={() => setDrawerStory(story)}
                    onBookmark={() => toggleBookmark(story.id)}
                    index={i}
                  />
                ))
              )}
            </AnimatePresence>
            <div className="w-2 shrink-0" />
          </div>
        </div>
      </motion.section>

      {/* Active story pulse overlay */}
      <AnimatePresence>
        {activeStory && !drawerStory && (
          <motion.div
            key={activeStory.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute left-1/2 top-32 z-[3] -translate-x-1/2 sm:top-36"
          >
            <div className="glass-strong rounded-full px-4 py-1.5 text-xs">
              <MapPin className="mr-1.5 inline h-3 w-3 text-primary" />
              <span className="text-foreground">{activeStory.title}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drawer */}
      <StoryDrawer
        story={drawerStory}
        isBookmarked={drawerStory ? savedIds.has(drawerStory.id) : false}
        onClose={() => setDrawerStory(null)}
        onFocus={(s) => {
          focusRef.current?.(s);
          setDrawerStory(null);
        }}
        onBookmark={toggleBookmark}
      />

      {/* Auth */}
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuth={(u) => setUser(u)}
        onGuest={() => setIsGuest(true)}
      />

      {/* Create */}
      <CreateStoryModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        coords={pendingCoords}
        user={user}
        onCreated={(s) => setStories((prev) => [...prev, s])}
      />
    </div>
  );
}

function StatChip({ icon: Icon, label }: { icon: typeof Globe2; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface/60 px-2.5 py-1 text-xs text-muted-foreground backdrop-blur">
      <Icon className="h-3 w-3 text-primary" />
      {label}
    </span>
  );
}

function EmptyReel({ viewMode }: { viewMode: ViewMode }) {
  const messages = {
    explore: {
      title: "No memories match",
      sub: "Try clearing filters or searching a different place.",
    },
    mystories: {
      title: "You haven't pinned a memory yet",
      sub: "Click anywhere on the map to drop your first pin.",
    },
    saved: {
      title: "Nothing saved yet",
      sub: "Bookmark stories you love — they'll live here.",
    },
  }[viewMode];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass flex h-[240px] w-full items-center gap-6 rounded-3xl p-8"
    >
      <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary/25 to-primary/5">
        <MapPin className="h-7 w-7 text-primary" />
      </div>
      <div>
        <h3 className="font-display text-2xl italic text-foreground">{messages.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{messages.sub}</p>
      </div>
    </motion.div>
  );
}
