import type { Order } from "@/lib/orders";

export type BuyerOrderStats = {
  totalOrders: number;
  activeOrders: number;
  totalKgPurchased: number;
  totalSpent: number;
  paidOrdersCount: number;
};

const ACTIVE_ORDER_STATUSES = new Set<Order["status"]>([
  "confirmed",
  "dispatched",
]);

function roundCurrency(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

/**
 * Calculate buyer overview totals from the complete list returned by
 * GET /api/orders/my. Only orders whose paymentStatus is "paid" contribute to
 * purchased kilograms and spend; refund-pending, unpaid and failed orders do
 * not.
 */
export function calculateBuyerOrderStats(
  orders: readonly Order[]
): BuyerOrderStats {
  let activeOrders = 0;
  let totalKgPurchased = 0;
  let totalSpent = 0;
  let paidOrdersCount = 0;

  for (const order of orders) {
    if (ACTIVE_ORDER_STATUSES.has(order.status)) {
      activeOrders += 1;
    }

    if (order.paymentStatus === "paid") {
      paidOrdersCount += 1;
      totalKgPurchased += order.quantityKg;
      totalSpent += order.totalAmount;
    }
  }

  return {
    totalOrders: orders.length,
    activeOrders,
    totalKgPurchased,
    totalSpent: roundCurrency(totalSpent),
    paidOrdersCount,
  };
}
