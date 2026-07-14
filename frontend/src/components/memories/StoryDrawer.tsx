import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, Focus, MapPin, Tag, X } from "lucide-react";
import {
  getInitials,
  getRegionFromCoords,
  getTimeLabel,
  type Story,
} from "@/lib/memories-api";

interface StoryDrawerProps {
  story: Story | null;
  isBookmarked: boolean;
  onClose: () => void;
  onFocus: (story: Story) => void;
  onBookmark: (id: number) => void;
}

export default function StoryDrawer({
  story,
  isBookmarked,
  onClose,
  onFocus,
  onBookmark,
}: StoryDrawerProps) {
  return (
    <AnimatePresence>
      {story && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            aria-hidden
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 260, damping: 32 }}
            className="fixed right-0 top-0 z-50 flex h-dvh w-full max-w-md flex-col border-l border-border-strong bg-surface shadow-2xl sm:w-[440px]"
            role="dialog"
            aria-label="Memory details"
          >
            {/* Header */}
            <header className="relative flex items-start justify-between gap-4 border-b border-border p-6">
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-primary to-primary-glow text-sm font-semibold text-primary-foreground">
                    {getInitials(story.userId ? `User ${story.userId}` : "Featured")}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-foreground">
                      {story.userId ? `User #${story.userId}` : "Featured"}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {getTimeLabel(story.createdAt)}
                    </div>
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">
              <motion.h2
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="text-2xl font-semibold leading-tight text-foreground"
              >
                {story.title}
              </motion.h2>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground"
              >
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  {getRegionFromCoords(story.latitude, story.longitude)}
                </span>
                <span className="text-muted-foreground/50">•</span>
                <span className="font-mono">
                  {story.latitude?.toFixed(3)}, {story.longitude?.toFixed(3)}
                </span>
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="mt-6 whitespace-pre-wrap text-[15px] leading-relaxed text-foreground/90"
              >
                {story.content}
              </motion.p>

              {story.tags && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mt-6 flex flex-wrap gap-2"
                >
                  <span className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    <Tag className="h-3 w-3" /> Tags
                  </span>
                  {story.tags
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean)
                    .map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
                      >
                        #{t}
                      </span>
                    ))}
                </motion.div>
              )}
            </div>

            {/* Footer actions */}
            <footer className="grid grid-cols-2 gap-3 border-t border-border p-4">
              <button
                onClick={() => onFocus(story)}
                className="btn-magnetic inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-glow)] transition-colors hover:bg-primary-glow"
              >
                <Focus className="h-4 w-4" /> Focus on map
              </button>
              <button
                onClick={() => onBookmark(story.id)}
                className="btn-magnetic inline-flex items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface-elevated px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
              >
                <Bookmark
                  className="h-4 w-4"
                  fill={isBookmarked ? "currentColor" : "none"}
                />
                {isBookmarked ? "Saved" : "Save"}
              </button>
            </footer>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
