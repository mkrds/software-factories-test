// PROTOTYPE — throwaway (see fixtures.ts). In-memory notification state shared by
// the sidebar variants and the /notifications page. No persistence: reload resets.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useSearchParams } from "react-router";
import {
  type Audience,
  type ProtoNotification,
  initialNotifications,
  nextLiveNotification,
} from "./fixtures";

export const VARIANTS = ["A", "B", "C"] as const;
export type Variant = (typeof VARIANTS)[number];
export const VARIANT_NAMES: Record<Variant, string> = {
  A: "Bell + dropdown",
  B: "Inbox drawer + toasts",
  C: "Sidebar feed + full page",
};

interface Store {
  variant: Variant;
  audience: Audience | null;
  items: ProtoNotification[];
  unread: number;
  unseen: number;
  lastArrivedId: string | null;
  markRead: (id: string) => void;
  toggleRead: (id: string) => void;
  markAllRead: () => void;
  markAllSeen: () => void;
  simulateArrival: () => ProtoNotification | null;
}

const Ctx = createContext<Store | null>(null);

export function NotificationsPrototypeProvider({
  audience,
  children,
}: {
  audience: Audience | null;
  children: React.ReactNode;
}) {
  const [searchParams] = useSearchParams();
  const param = searchParams.get("variant");
  // Layout stays mounted across client navigation, so the variant sticks even
  // though NavLinks drop the ?variant= param.
  const [variant, setVariant] = useState<Variant>(
    VARIANTS.includes(param as Variant) ? (param as Variant) : "A"
  );
  useEffect(() => {
    if (VARIANTS.includes(param as Variant)) setVariant(param as Variant);
  }, [param]);

  const [items, setItems] = useState(() =>
    initialNotifications(audience, Date.now())
  );
  const [lastArrivedId, setLastArrivedId] = useState<string | null>(null);

  // DevUI user switch → new recipient, new feed.
  useEffect(() => {
    setItems(initialNotifications(audience, Date.now()));
  }, [audience]);

  const update = useCallback(
    (fn: (n: ProtoNotification) => ProtoNotification) =>
      setItems((prev) => prev.map(fn)),
    []
  );

  const store = useMemo<Store>(
    () => ({
      variant,
      audience,
      items,
      unread: items.filter((n) => !n.read).length,
      unseen: items.filter((n) => !n.seen).length,
      lastArrivedId,
      markRead: (id) =>
        update((n) => (n.id === id ? { ...n, read: true, seen: true } : n)),
      toggleRead: (id) =>
        update((n) =>
          n.id === id ? { ...n, read: !n.read, seen: true } : n
        ),
      markAllRead: () => update((n) => ({ ...n, read: true, seen: true })),
      markAllSeen: () => update((n) => ({ ...n, seen: true })),
      simulateArrival: () => {
        if (!audience) return null;
        const n = nextLiveNotification(audience);
        setItems((prev) => [n, ...prev]);
        setLastArrivedId(n.id);
        return n;
      },
    }),
    [variant, audience, items, lastArrivedId, update]
  );

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useNotificationsPrototype() {
  const s = useContext(Ctx);
  if (!s) throw new Error("NotificationsPrototypeProvider missing");
  return s;
}
