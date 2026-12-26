import type {
  Order,
  OrderStatus,
  OrderStatusHistoryEntry,
} from "@/lib/orders";
import { ORDER_STATUS_LABELS } from "@/lib/orders";

export const MAIN_ORDER_FLOW = [
  "pending",
  "confirmed",
  "dispatched",
  "delivered",
] as const;

export type MainOrderStatus = (typeof MAIN_ORDER_FLOW)[number];

export type OrderTimelineStepState =
  | "completed"
  | "current"
  | "upcoming"
  | "terminal";

export type OrderTimelineStep = {
  status: OrderStatus;
  label: string;
  timestamp: string | null;
  note?: string;
  state: OrderTimelineStepState;
};

export type OrderTimeline = {
  steps: OrderTimelineStep[];
  currentStatus: OrderStatus;
  isTerminal: boolean;
};

export function isOrderPayable(
  order: Pick<Order, "status" | "paymentStatus">
): boolean {
  return (
    (order.status === "pending" || order.status === "failed") &&
    order.paymentStatus === "unpaid"
  );
}

export function isOrderCancellable(
  order: Pick<Order, "status" | "paymentStatus">
): boolean {
  return order.status === "pending" && order.paymentStatus === "unpaid";
}

export function isOrderReviewable(
  order: Pick<Order, "status" | "paymentStatus">
): boolean {
  return order.status === "delivered" && order.paymentStatus === "paid";
}

function findHistoryEntry(
  history: OrderStatusHistoryEntry[],
  status: OrderStatus
): OrderStatusHistoryEntry | undefined {
  return history.find((entry) => entry.status === status);
}

function findLatestHistoryEntry(
  history: OrderStatusHistoryEntry[],
  status: OrderStatus
): OrderStatusHistoryEntry | undefined {
  for (let index = history.length - 1; index >= 0; index -= 1) {
    if (history[index].status === status) {
      return history[index];
    }
  }

  return undefined;
}

function getFallbackTimestamp(
  order: Pick<Order, "createdAt">,
  history: OrderStatusHistoryEntry[]
): string | null {
  return history[0]?.changedAt ?? order.createdAt ?? null;
}

/**
 * Build a buyer-friendly timeline from the order's statusHistory. Legacy
 * orders without history still render a sensible progression using their
 * current status and payment state.
 */
export function buildOrderTimeline(
  order: Pick<
    Order,
    "status" | "paymentStatus" | "createdAt" | "statusHistory"
  >
): OrderTimeline {
  const history = Array.isArray(order.statusHistory)
    ? order.statusHistory
    : [];
  const isTerminal = order.status === "failed" || order.status === "cancelled";

  let furthestMainIndex = -1;

  if (isTerminal) {
    for (let index = 0; index < MAIN_ORDER_FLOW.length; index += 1) {
      if (findHistoryEntry(history, MAIN_ORDER_FLOW[index])) {
        furthestMainIndex = index;
      }
    }

    if (furthestMainIndex === -1) {
      // Legacy paid orders cancelled after confirmation have no history.
      furthestMainIndex =
        order.paymentStatus === "paid" ||
        order.paymentStatus === "refund_pending"
          ? MAIN_ORDER_FLOW.indexOf("confirmed")
          : MAIN_ORDER_FLOW.indexOf("pending");
    }
  } else {
    furthestMainIndex = MAIN_ORDER_FLOW.indexOf(
      order.status as MainOrderStatus
    );
    if (furthestMainIndex === -1) {
      furthestMainIndex = 0;
    }
  }

  const steps: OrderTimelineStep[] = MAIN_ORDER_FLOW.map((status, index) => {
    const entry = findHistoryEntry(history, status);
    const isReached = index <= furthestMainIndex;

    let state: OrderTimelineStepState;
    if (!isReached) {
      state = "upcoming";
    } else if (!isTerminal && index === furthestMainIndex && status !== "delivered") {
      state = "current";
    } else if (!isTerminal && status === "delivered" && index === furthestMainIndex) {
      state = "completed";
    } else if (isReached) {
      state = "completed";
    } else {
      state = "upcoming";
    }

    const step: OrderTimelineStep = {
      status,
      label: ORDER_STATUS_LABELS[status],
      timestamp: entry?.changedAt ?? null,
      state,
    };

    if (entry?.note) {
      step.note = entry.note;
    } else if (index === furthestMainIndex && !entry) {
      const fallback = getFallbackTimestamp(order, history);
      if (fallback) {
        step.timestamp = fallback;
      }
    }

    return step;
  });

  if (isTerminal) {
    const terminalEntry = findLatestHistoryEntry(history, order.status);
    const terminalStep: OrderTimelineStep = {
      status: order.status,
      label: ORDER_STATUS_LABELS[order.status],
      timestamp:
        terminalEntry?.changedAt ?? getFallbackTimestamp(order, history),
      state: "terminal",
    };

    if (terminalEntry?.note) {
      terminalStep.note = terminalEntry.note;
    }

    steps.push(terminalStep);
  }

  return {
    steps,
    currentStatus: order.status,
    isTerminal,
  };
}
