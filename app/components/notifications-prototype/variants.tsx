// PROTOTYPE — throwaway (see fixtures.ts).
//
// Three structurally different answers to "how do Notifications appear in
// Cadence?", mounted into the real sidebar via slots and switched with
// ?variant=A|B|C (floating bar at the bottom, or ←/→).
//
//   A  Bell + dropdown       bell in the sidebar header; popover list; opening
//                            it clears the badge (seen) but items stay unread
//                            until clicked; live arrival = badge pulse only.
//   B  Inbox drawer + toasts "Notifications" nav item with unread count; a
//                            right-hand slide-over with Unread/All tabs, grouped
//                            Today/Earlier; live arrival = toast with "View".
//   C  Sidebar feed + page   latest unread inline in the sidebar (like Recent
//                            Courses), "See all" → /notifications full page;
//                            live arrival = item slides in, highlighted.

import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router";
import { Popover, Dialog } from "radix-ui";
import { toast } from "sonner";
import { Bell, CheckCheck, Inbox, X, Circle } from "lucide-react";
import { cn } from "~/lib/utils";
import { useNotificationsPrototype } from "./store";
import { TypeIcon } from "./shared";
import { timeAgo, isToday, type ProtoNotification } from "./fixtures";

export interface SidebarNotificationSlots {
  header?: React.ReactNode;
  navTop?: React.ReactNode;
  section?: React.ReactNode;
}

export function useSidebarNotificationSlots(): SidebarNotificationSlots {
  const { variant, audience } = useNotificationsPrototype();
  if (!audience) return {};
  if (variant === "A") return { header: <VariantA /> };
  if (variant === "B") return { navTop: <VariantB /> };
  return { section: <VariantC /> };
}

function useOpenNotification() {
  const navigate = useNavigate();
  const { markRead } = useNotificationsPrototype();
  return (n: ProtoNotification) => {
    markRead(n.id);
    navigate(n.href);
  };
}

function usePulse(id: string | null, ms = 2500) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!id) return;
    setOn(true);
    const t = setTimeout(() => setOn(false), ms);
    return () => clearTimeout(t);
  }, [id, ms]);
  return on;
}

// ─── Variant A: Bell + dropdown ────────────────────────────────────────────

export function VariantA() {
  const { items, unseen, unread, markAllSeen, markAllRead, lastArrivedId } =
    useNotificationsPrototype();
  const open = useOpenNotification();
  const [isOpen, setIsOpen] = useState(false);
  const pulse = usePulse(lastArrivedId);

  return (
    <Popover.Root
      open={isOpen}
      onOpenChange={(o) => {
        setIsOpen(o);
        if (o) markAllSeen();
      }}
    >
      <Popover.Trigger asChild>
        <button
          title="Notifications"
          className="relative rounded-md p-1.5 text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <Bell className={cn("size-4", pulse && "animate-bounce")} />
          {unseen > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold leading-4 text-white">
              {pulse && (
                <span className="absolute inset-0 animate-ping rounded-full bg-red-600" />
              )}
              <span className="relative">{unseen > 9 ? "9+" : unseen}</span>
            </span>
          )}
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="right"
          align="start"
          sideOffset={12}
          className="z-50 w-96 overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-xl"
        >
          <div className="flex items-center justify-between border-b px-4 py-3">
            <div className="text-sm font-semibold">Notifications</div>
            <button
              onClick={markAllRead}
              disabled={unread === 0}
              className="text-xs font-medium text-primary hover:underline disabled:text-muted-foreground disabled:no-underline"
            >
              Mark all as read
            </button>
          </div>
          {items.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-muted-foreground">
              You're all caught up
            </div>
          ) : (
            <ul className="max-h-[28rem] divide-y overflow-y-auto">
              {items.map((n) => (
                <li key={n.id}>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      open(n);
                    }}
                    className={cn(
                      "flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-accent",
                      !n.read && "bg-primary/5"
                    )}
                  >
                    <TypeIcon
                      type={n.type}
                      className="mt-0.5 shrink-0 text-muted-foreground"
                    />
                    <div className="min-w-0 flex-1">
                      <div
                        className={cn(
                          "text-sm",
                          n.read ? "text-muted-foreground" : "font-medium"
                        )}
                      >
                        {n.text}
                      </div>
                      <div className="mt-0.5 text-xs text-muted-foreground">
                        {timeAgo(n.createdAt)}
                      </div>
                    </div>
                    {!n.read && (
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

// ─── Variant B: Inbox drawer + toasts ──────────────────────────────────────

export function VariantB() {
  const {
    items,
    unread,
    markAllRead,
    toggleRead,
    lastArrivedId,
    variant,
  } = useNotificationsPrototype();
  const open = useOpenNotification();
  const [isOpen, setIsOpen] = useState(false);
  const [tab, setTab] = useState<"unread" | "all">("unread");

  // Live arrival → toast with a "View" action.
  useEffect(() => {
    if (!lastArrivedId || variant !== "B") return;
    const n = items.find((i) => i.id === lastArrivedId);
    if (!n) return;
    toast(n.text, {
      icon: <TypeIcon type={n.type} />,
      action: { label: "View", onClick: () => open(n) },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastArrivedId]);

  const shown = tab === "unread" ? items.filter((n) => !n.read) : items;
  const groups: [string, ProtoNotification[]][] = [
    ["Today", shown.filter((n) => isToday(n.createdAt))],
    ["Earlier", shown.filter((n) => !isToday(n.createdAt))],
  ];

  return (
    <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <Dialog.Trigger asChild>
        <button
          className={cn(
            "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
            isOpen
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          )}
        >
          <Inbox className="size-4" />
          Notifications
          {unread > 0 && (
            <span className="ml-auto rounded-full bg-primary px-1.5 text-xs font-semibold leading-5 text-primary-foreground">
              {unread}
            </span>
          )}
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/30" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-[440px] flex-col border-l bg-background shadow-2xl">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <Dialog.Title className="text-base font-semibold">
              Notifications
            </Dialog.Title>
            <div className="flex items-center gap-2">
              <button
                onClick={markAllRead}
                disabled={unread === 0}
                title="Mark all as read"
                className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-accent disabled:opacity-40"
              >
                <CheckCheck className="size-3.5" /> Mark all read
              </button>
              <Dialog.Close className="rounded-md p-1 text-muted-foreground hover:bg-accent">
                <X className="size-4" />
              </Dialog.Close>
            </div>
          </div>
          <div className="flex gap-1 border-b px-5">
            {(["unread", "all"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  "-mb-px border-b-2 px-3 py-2 text-sm font-medium capitalize",
                  tab === t
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                {t}
                {t === "unread" && unread > 0 && ` (${unread})`}
              </button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto">
            {shown.length === 0 && (
              <div className="px-5 py-16 text-center text-sm text-muted-foreground">
                Nothing unread. Switch to All to see past Notifications.
              </div>
            )}
            {groups.map(
              ([label, list]) =>
                list.length > 0 && (
                  <section key={label}>
                    <div className="sticky top-0 bg-muted/80 px-5 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground backdrop-blur">
                      {label}
                    </div>
                    {list.map((n) => (
                      <div
                        key={n.id}
                        className="group flex items-start gap-3 border-b px-5 py-4 hover:bg-accent/50"
                      >
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
                          <TypeIcon type={n.type} />
                        </div>
                        <button
                          onClick={() => {
                            setIsOpen(false);
                            open(n);
                          }}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="text-xs text-muted-foreground">
                            {n.typeLabel} · {timeAgo(n.createdAt)}
                          </div>
                          <div
                            className={cn(
                              "mt-0.5 text-sm",
                              !n.read && "font-medium"
                            )}
                          >
                            {n.text}
                          </div>
                        </button>
                        <button
                          onClick={() => toggleRead(n.id)}
                          title={n.read ? "Mark as unread" : "Mark as read"}
                          className="mt-1 rounded p-1 text-primary opacity-100 hover:bg-accent"
                        >
                          <Circle
                            className={cn(
                              "size-2.5",
                              n.read ? "opacity-30" : "fill-current"
                            )}
                          />
                        </button>
                      </div>
                    ))}
                  </section>
                )
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// ─── Variant C: Sidebar feed + full page ───────────────────────────────────

export function VariantC() {
  const { items, unread, lastArrivedId } = useNotificationsPrototype();
  const open = useOpenNotification();
  const flash = usePulse(lastArrivedId, 3000);
  const latest = items.filter((n) => !n.read).slice(0, 3);

  return (
    <div className="border-t border-sidebar-border p-3">
      <div className="mb-2 flex items-center justify-between px-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/50">
          Notifications
          {unread > 0 && (
            <span className="ml-1.5 rounded-full bg-primary px-1.5 py-px text-[10px] text-primary-foreground">
              {unread}
            </span>
          )}
        </span>
        <NavLink
          to="/notifications"
          className="text-xs text-sidebar-foreground/50 hover:text-sidebar-foreground"
        >
          See all
        </NavLink>
      </div>
      {latest.length === 0 ? (
        <div className="px-3 py-2 text-xs text-sidebar-foreground/50">
          You're all caught up
        </div>
      ) : (
        <div className="space-y-1">
          {latest.map((n) => (
            <button
              key={n.id}
              onClick={() => open(n)}
              className={cn(
                "flex w-full gap-2 rounded-md px-3 py-2 text-left transition-colors duration-700 hover:bg-sidebar-accent",
                flash && n.id === lastArrivedId && "bg-primary/15"
              )}
            >
              <TypeIcon
                type={n.type}
                className="mt-0.5 size-3.5 shrink-0 text-sidebar-foreground/60"
              />
              <div className="min-w-0">
                <div className="line-clamp-2 text-xs font-medium">
                  {n.text}
                </div>
                <div className="text-[11px] text-sidebar-foreground/50">
                  {timeAgo(n.createdAt)}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
