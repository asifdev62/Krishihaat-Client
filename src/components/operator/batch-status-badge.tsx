import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import type { BatchStatus } from "@/lib/batches";
import {
  BATCH_STATUS_BADGE_CLASSES,
  BATCH_STATUS_LABELS,
} from "@/lib/operator-dashboard";

export function BatchStatusBadge({ status }: { status: BatchStatus }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "h-6 px-2.5 text-[0.68rem] font-semibold tracking-[0.12em] uppercase",
        BATCH_STATUS_BADGE_CLASSES[status]
      )}
    >
      {BATCH_STATUS_LABELS[status]}
    </Badge>
  );
}
