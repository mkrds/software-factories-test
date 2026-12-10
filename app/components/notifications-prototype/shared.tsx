// PROTOTYPE — throwaway (see fixtures.ts). Small shared bits: the per-type icon.
// Layout is deliberately NOT shared between variants.

import {
  Receipt,
  MessageSquareReply,
  MessageSquare,
  UserPlus,
  UsersRound,
  Star,
  Ticket,
  ShieldCheck,
  Megaphone,
  CircleCheck,
} from "lucide-react";
import { cn } from "~/lib/utils";

const icons: Record<number, React.ComponentType<{ className?: string }>> = {
  1: Receipt,
  2: CircleCheck,
  3: MessageSquareReply,
  4: MessageSquare,
  5: UserPlus,
  6: UsersRound,
  7: Star,
  8: Ticket,
  9: ShieldCheck,
  10: Megaphone,
};

export function TypeIcon({
  type,
  className,
}: {
  type: number;
  className?: string;
}) {
  const Icon = icons[type] ?? MessageSquare;
  return <Icon className={cn("size-4", className)} />;
}
