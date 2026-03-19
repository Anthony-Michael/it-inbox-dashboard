import { Badge } from "@/components/ui/Badge";
import { STATUS_COLORS, STATUS_LABELS } from "@/lib/utils";
import type { TicketStatus } from "@/types";

interface Props {
  status: TicketStatus;
}

export function TicketStatusBadge({ status }: Props) {
  return (
    <Badge className={STATUS_COLORS[status]}>{STATUS_LABELS[status]}</Badge>
  );
}
