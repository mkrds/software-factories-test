// PROTOTYPE — throwaway (see fixtures.ts). Floating variant switcher, plus a
// "Simulate live" button standing in for the vendor's websocket, plus a state
// readout so every action shows what changed.

import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import { ChevronLeft, ChevronRight, Zap } from "lucide-react";
import {
  VARIANTS,
  VARIANT_NAMES,
  useNotificationsPrototype,
  type Variant,
} from "./store";

export function PrototypeSwitcher() {
  const { variant, audience, items, unread, unseen, simulateArrival } =
    useNotificationsPrototype();
  const navigate = useNavigate();
  const location = useLocation();

  function go(delta: number) {
    const i = VARIANTS.indexOf(variant);
    const next: Variant =
      VARIANTS[(i + delta + VARIANTS.length) % VARIANTS.length];
    const params = new URLSearchParams(location.search);
    params.set("variant", next);
    navigate(
      { pathname: location.pathname, search: `?${params}` },
      { replace: true, preventScrollReset: true }
    );
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.isContentEditable)
      )
        return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (import.meta.env.PROD) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-1 rounded-full bg-zinc-900 px-2 py-1.5 font-mono text-xs text-white shadow-2xl ring-1 ring-white/10">
      <button
        onClick={() => go(-1)}
        className="rounded-full p-1 hover:bg-white/15"
        title="Previous variant (←)"
      >
        <ChevronLeft className="size-4" />
      </button>
      <span className="min-w-48 text-center">
        {variant} ({VARIANT_NAMES[variant]})
      </span>
      <button
        onClick={() => go(1)}
        className="rounded-full p-1 hover:bg-white/15"
        title="Next variant (→)"
      >
        <ChevronRight className="size-4" />
      </button>
      <span className="mx-1 h-4 w-px bg-white/20" />
      <button
        onClick={() => simulateArrival()}
        disabled={!audience}
        className="flex items-center gap-1 rounded-full px-2 py-1 hover:bg-white/15 disabled:opacity-40"
        title="Push a catalog notification as if it arrived over the vendor's live connection"
      >
        <Zap className="size-3.5" /> Simulate live
      </button>
      <span className="mx-1 h-4 w-px bg-white/20" />
      <span className="pr-2 text-white/70">
        {audience ?? "no user"} · unseen {unseen} · unread {unread} · total{" "}
        {items.length}
      </span>
    </div>
  );
}
