import { Badge } from "@/components/ui/Badge";
import { PRIORITY_COLORS, PRIORITY_LABELS } from "@/lib/utils";
import type { TicketPriority } from "@/types";

interface Props {
  priority: TicketPriority;
}

export function TicketPriorityBadge({ priority }: Props) {
  return (
    <Badge className={PRIORITY_COLORS[priority]}>
      {PRIORITY_LABELS[priority]}
    </Badge>
  );
}
