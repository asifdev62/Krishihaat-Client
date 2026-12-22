import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import {
  ORDER_STATUS_BADGE_CLASSES,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_BADGE_CLASSES,
  PAYMENT_STATUS_LABELS,
  type OrderStatus,
  type PaymentStatus,
} from "@/lib/orders";
import {
  PAYMENT_RECORD_STATUS_BADGE_CLASSES,
  type PaymentRecordStatus,
} from "@/lib/payments";

const badgeClassName =
  "h-6 px-2.5 text-[0.68rem] font-semibold tracking-[0.12em] uppercase";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge
      variant="outline"
      className={cn(badgeClassName, ORDER_STATUS_BADGE_CLASSES[status])}
    >
      {ORDER_STATUS_LABELS[status]}
    </Badge>
  );
}

export function OrderPaymentStatusBadge({
  status,
}: {
  status: PaymentStatus;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(badgeClassName, PAYMENT_STATUS_BADGE_CLASSES[status])}
    >
      {PAYMENT_STATUS_LABELS[status]}
    </Badge>
  );
}

export function PaymentRecordStatusBadge({
  status,
}: {
  status: PaymentRecordStatus;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        badgeClassName,
        PAYMENT_RECORD_STATUS_BADGE_CLASSES[status]
      )}
    >
      {status}
    </Badge>
  );
}
