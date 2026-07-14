import { motion } from "framer-motion";
import { Bookmark, MapPin, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getInitials,
  getRegionFromCoords,
  getTimeLabel,
  truncate,
  type Story,
} from "@/lib/memories-api";

interface StoryCardProps {
  story: Story;
  isActive: boolean;
  isBookmarked: boolean;
  onHover: () => void;
  onLeave: () => void;
  onClick: () => void;
  onBookmark: () => void;
  index: number;
  variant?: "reel" | "list";
}

// A deterministic hue per story for the poster gradient
function hueFor(id: number) {
  return ((id * 47) % 360 + 360) % 360;
}

export default function StoryCard({
  story,
  isActive,
  isBookmarked,
  onHover,
  onLeave,
  onClick,
  onBookmark,
  index,
  variant = "reel",
}: StoryCardProps) {
  const author = story.userId ? `Traveler #${story.userId}` : "Featured";
  const initials = getInitials(author);
  const time = getTimeLabel(story.createdAt);
  const region = getRegionFromCoords(story.latitude, story.longitude);
  const tags = (story.tags ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 3);

  const hue = hueFor(story.id);
  const poster = `radial-gradient(120% 100% at 20% 10%, oklch(0.7 0.16 ${hue} / 0.55), transparent 60%), radial-gradient(120% 100% at 100% 100%, oklch(0.6 0.18 ${(hue + 60) % 360} / 0.55), transparent 55%), linear-gradient(160deg, oklch(0.22 0.03 260), oklch(0.14 0.02 260))`;

  if (variant === "list") {
    return (
      <motion.article
        layout
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.3, delay: Math.min(index * 0.02, 0.2) }}
        onMouseEnter={onHover}
        onMouseLeave={onLeave}
        onClick={onClick}
        className={cn(
          "group relative flex cursor-pointer gap-3 overflow-hidden rounded-2xl border p-3 transition-all",
          isActive
            ? "border-primary/60 bg-primary/5"
            : "border-border bg-card/60 hover:border-border-strong",
        )}
      >
        <div
          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl"
          style={{ background: poster }}
        >
          <div className="absolute inset-0 grid place-items-center">
            <span className="font-display text-3xl italic text-white/85">
              {story.title?.[0] ?? "M"}
            </span>
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            <MapPin className="h-3 w-3 text-primary" />
            {region} · {time}
          </div>
          <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-foreground">
            {story.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
            {truncate(story.content, 120)}
          </p>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onBookmark();
          }}
          aria-label={isBookmarked ? "Remove bookmark" : "Bookmark story"}
          className={cn(
            "shrink-0 self-start rounded-full p-2 transition-colors",
            "hover:bg-accent",
            isBookmarked ? "text-primary" : "text-muted-foreground",
          )}
        >
          <Bookmark className="h-4 w-4" fill={isBookmarked ? "currentColor" : "none"} />
        </button>
      </motion.article>
    );
  }

  // Reel (cinematic) card
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.98 }}
      transition={{
        duration: 0.5,
        delay: Math.min(index * 0.04, 0.35),
        ease: [0.2, 0.8, 0.2, 1],
      }}
      whileHover={{ y: -6 }}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onClick={onClick}
      className={cn(
        "group relative flex h-[280px] w-[320px] shrink-0 cursor-pointer flex-col overflow-hidden rounded-3xl border transition-all duration-500",
        isActive
          ? "border-primary/60 ring-glow"
          : "border-border-strong shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elevated)]",
      )}
      style={{ background: poster }}
    >
      {/* Overlay noise */}
      <div className="noise absolute inset-0" aria-hidden />

      {/* Bookmark */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onBookmark();
        }}
        aria-label={isBookmarked ? "Remove bookmark" : "Bookmark story"}
        className={cn(
          "absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full backdrop-blur-md transition-all",
          isBookmarked
            ? "bg-primary text-primary-foreground shadow-[var(--shadow-glow)]"
            : "bg-black/40 text-white hover:bg-black/60",
        )}
      >
        <Bookmark className="h-4 w-4" fill={isBookmarked ? "currentColor" : "none"} />
      </button>

      {/* Region chip */}
      <div className="absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-white backdrop-blur-md">
        <MapPin className="h-3 w-3" /> {region}
      </div>

      {/* Big display initial */}
      <div className="pointer-events-none absolute -bottom-6 -right-4 z-0 select-none font-display text-[220px] italic leading-none text-white/[0.08]">
        {story.title?.[0] ?? "M"}
      </div>

      {/* Bottom content */}
      <div className="relative z-10 mt-auto p-5">
        <div className="mb-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-white/60">
          <span>{time}</span>
          <span className="h-1 w-1 rounded-full bg-white/40" />
          <span className="truncate">{author}</span>
        </div>
        <h3 className="font-display text-2xl leading-tight text-white line-clamp-2">
          {story.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-xs text-white/70">
          {truncate(story.content, 110)}
        </p>
        <div className="mt-3 flex items-center gap-1.5">
          {tags.map((t) => (
            <span
              key={t}
              className="rounded-full bg-white/12 px-2 py-0.5 text-[10px] font-medium text-white/85 backdrop-blur-sm"
            >
              #{t}
            </span>
          ))}
          <span className="ml-auto grid h-8 w-8 place-items-center rounded-full bg-white/12 text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-primary group-hover:text-primary-foreground">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>

      {/* Avatar top-right stack (small badge) */}
      <div className="absolute bottom-4 right-4 z-10 hidden">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-white/20 text-[10px] font-bold text-white backdrop-blur-md">
          {initials}
        </span>
      </div>
    </motion.article>
  );
}
