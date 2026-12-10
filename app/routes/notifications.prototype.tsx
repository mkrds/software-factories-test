// PROTOTYPE — throwaway (see app/components/notifications-prototype/fixtures.ts).
// The full Notifications page that variant C's "See all" leads to. Reads the
// in-memory prototype store; no loader, no persistence.

import { useNavigate } from "react-router";
import { CheckCheck } from "lucide-react";
import { cn } from "~/lib/utils";
import { useNotificationsPrototype } from "~/components/notifications-prototype/store";
import { TypeIcon } from "~/components/notifications-prototype/shared";
import { timeAgo, isToday } from "~/components/notifications-prototype/fixtures";

export default function NotificationsPrototypePage() {
  const { items, unread, markRead, toggleRead, markAllRead, audience } =
    useNotificationsPrototype();
  const navigate = useNavigate();

  if (!audience) {
    return (
      <div className="p-8 text-sm text-muted-foreground">
        Select a user from the DevUI panel.
      </div>
    );
  }

  const groups = [
    ["Today", items.filter((n) => isToday(n.createdAt))],
    ["Earlier", items.filter((n) => !isToday(n.createdAt))],
  ] as const;

  return (
    <div className="mx-auto max-w-3xl p-8">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-sm text-muted-foreground">
            {unread} unread of {items.length}
          </p>
        </div>
        <button
          onClick={markAllRead}
          disabled={unread === 0}
          className="flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-accent disabled:opacity-40"
        >
          <CheckCheck className="size-4" /> Mark all as read
        </button>
      </div>
      {groups.map(
        ([label, list]) =>
          list.length > 0 && (
            <section key={label} className="mb-8">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {label}
              </h2>
              <div className="divide-y rounded-lg border">
                {list.map((n) => (
                  <div
                    key={n.id}
                    className={cn(
                      "flex items-center gap-4 border-l-4 px-4 py-3",
                      n.read ? "border-l-transparent" : "border-l-primary"
                    )}
                  >
                    <TypeIcon type={n.type} className="text-muted-foreground" />
                    <button
                      onClick={() => {
                        markRead(n.id);
                        navigate(n.href);
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div
                        className={cn(
                          "text-sm",
                          n.read ? "text-muted-foreground" : "font-medium"
                        )}
                      >
                        {n.text}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {n.typeLabel}
                      </div>
                    </button>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {timeAgo(n.createdAt)}
                    </span>
                    <button
                      onClick={() => toggleRead(n.id)}
                      className="shrink-0 rounded px-2 py-1 text-xs text-primary hover:bg-accent"
                    >
                      {n.read ? "Mark unread" : "Mark read"}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )
      )}
    </div>
  );
}
