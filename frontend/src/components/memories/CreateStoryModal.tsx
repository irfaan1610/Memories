import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, MapPin, Tag, Type, FileText, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { createStory, type Story, type AuthUser } from "@/lib/memories-api";

interface CreateStoryModalProps {
  open: boolean;
  onClose: () => void;
  coords: { lat: number; lng: number } | null;
  user: AuthUser | null;
  onCreated: (story: Story) => void;
}

const DRAFT_KEY = "memories:draft";

export default function CreateStoryModal({
  open,
  onClose,
  coords,
  user,
  onCreated,
}: CreateStoryModalProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Restore draft
  useEffect(() => {
    if (!open) return;
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        setTitle(d.title ?? "");
        setContent(d.content ?? "");
        setTags(d.tags ?? "");
      }
    } catch {}
  }, [open]);

  // Autosave draft
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({ title, content, tags }),
        );
      } catch {}
    }, 400);
    return () => clearTimeout(t);
  }, [title, content, tags, open]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      toast.error("You must be logged in to post stories");
      return;
    }
    if (!coords) {
      toast.error("Pick a location on the map first");
      return;
    }
    if (!title.trim() || !content.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    setSubmitting(true);
    try {
      const story = await createStory({
        title: title.trim(),
        content: content.trim(),
        latitude: coords.lat,
        longitude: coords.lng,
        tags: tags.trim() || "story",
        userId: user.id,
      });
      toast.success("Memory pinned successfully");
      onCreated(story);
      setTitle("");
      setContent("");
      setTags("");
      try { localStorage.removeItem(DRAFT_KEY); } catch {}
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to post story");
    } finally {
      setSubmitting(false);
    }
  }

  const contentLen = content.length;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md"
          />
          <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              className="glass-strong relative w-full max-w-2xl overflow-hidden rounded-3xl shadow-[var(--shadow-elevated)]"
              role="dialog"
              aria-label="Create memory"
            >
              <div className="pointer-events-none absolute -top-20 right-0 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />

              <header className="relative flex items-start justify-between border-b border-border p-6">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                    <Sparkles className="h-3 w-3" /> New memory
                  </div>
                  <h2 className="mt-3 text-2xl font-semibold text-foreground">
                    Share your memory
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Anchored to a moment on the map — for the world to explore.
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>
              </header>

              <form onSubmit={handleSubmit} className="relative space-y-5 p-6">
                <FieldWrap label="Title" icon={<Type className="h-3.5 w-3.5" />}>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Give your memory a title…"
                    required
                    className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-primary/50 focus:bg-surface-elevated focus:ring-2 focus:ring-primary/25"
                  />
                </FieldWrap>

                <FieldWrap
                  label="Story"
                  icon={<FileText className="h-3.5 w-3.5" />}
                  hint={`${contentLen} chars`}
                >
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="What happened here? Share your experience…"
                    required
                    rows={5}
                    className="w-full resize-none rounded-xl border border-border bg-surface px-4 py-3 text-sm leading-relaxed text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-primary/50 focus:bg-surface-elevated focus:ring-2 focus:ring-primary/25"
                  />
                </FieldWrap>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FieldWrap label="Tags" icon={<Tag className="h-3.5 w-3.5" />}>
                    <input
                      type="text"
                      value={tags}
                      onChange={(e) => setTags(e.target.value)}
                      placeholder="travel, food, sunset"
                      className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-primary/50 focus:bg-surface-elevated focus:ring-2 focus:ring-primary/25"
                    />
                  </FieldWrap>

                  <FieldWrap label="Location" icon={<MapPin className="h-3.5 w-3.5" />}>
                    <div className="flex items-center gap-2 rounded-xl border border-dashed border-primary/40 bg-primary/5 px-4 py-3 text-sm">
                      {coords ? (
                        <span className="font-mono text-primary">
                          {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">
                          Click anywhere on the map
                        </span>
                      )}
                    </div>
                  </FieldWrap>
                </div>

                <footer className="flex items-center justify-between gap-3 border-t border-border pt-5">
                  <span className="text-xs text-muted-foreground">
                    Draft autosaved locally
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="rounded-xl border border-border-strong bg-surface px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-magnetic shine inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-primary to-primary-glow px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-glow)] transition-opacity disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                          Posting…
                        </>
                      ) : (
                        <>Post memory</>
                      )}
                    </button>
                  </div>
                </footer>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

function FieldWrap({
  label,
  icon,
  hint,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {icon}
          {label}
        </span>
        {hint && <span className="text-[11px] text-muted-foreground">{hint}</span>}
      </div>
      {children}
    </div>
  );
}
