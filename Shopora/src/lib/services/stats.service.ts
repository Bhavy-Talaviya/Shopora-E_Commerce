import { connectDB } from "@/lib/mongodb";
import { getRevenueDateRanges } from "@/lib/date-ranges";
import { serializeOrder } from "@/lib/services/order.service";
import { serializeProduct } from "@/lib/services/product.service";
import Order from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import User from "@/models/User";
import type { OrderDTO, OrderStatus, ProductDTO } from "@/types";

export interface AdminDashboardStats {
  orderCounts: {
    total: number;
    PENDING: number;
    CONFIRMED: number;
    SHIPPED: number;
    DELIVERED: number;
    CANCELLED: number;
    REJECTED: number;
    RETURN_REQUESTED: number;
    RETURNED: number;
    RETURN_REJECTED: number;
  };
  totalProducts: number;
  totalCustomers: number;
  lowStockProducts: ProductDTO[];
  recentOrders: OrderDTO[];
  revenue: {
    today: number;
    yesterday: number;
    thisWeek: number;
    lastWeek: number;
    netTotal: number;
  };
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  await connectDB();

  const ranges = getRevenueDateRanges();

  const [
    orderStatusGroups,
    totalProducts,
    totalCustomers,
    lowStockDocs,
    recentOrderDocs,
    revenueFacet,
  ] = await Promise.all([
    Order.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]),
    Product.countDocuments(),
    User.countDocuments({ role: "USER" }),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1, updatedAt: -1 })
      .limit(8)
      .lean(),
    Order.find().sort({ createdAt: -1 }).limit(8).lean(),
    RevenueEntry.aggregate([
      {
        $facet: {
          today: [
            {
              $match: {
                recordedAt: { $gte: ranges.today.start, $lt: ranges.today.end },
              },
            },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          yesterday: [
            {
              $match: {
                recordedAt: {
                  $gte: ranges.yesterday.start,
                  $lt: ranges.yesterday.end,
                },
              },
            },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          thisWeek: [
            {
              $match: {
                recordedAt: {
                  $gte: ranges.thisWeek.start,
                  $lt: ranges.thisWeek.end,
                },
              },
            },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          lastWeek: [
            {
              $match: {
                recordedAt: {
                  $gte: ranges.lastWeek.start,
                  $lt: ranges.lastWeek.end,
                },
              },
            },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          netTotal: [{ $group: { _id: null, total: { $sum: "$amount" } } }],
        },
      },
    ]),
  ]);

  const orderCounts: AdminDashboardStats["orderCounts"] = {
    total: 0,
    PENDING: 0,
    CONFIRMED: 0,
    SHIPPED: 0,
    DELIVERED: 0,
    CANCELLED: 0,
    REJECTED: 0,
    RETURN_REQUESTED: 0,
    RETURNED: 0,
    RETURN_REJECTED: 0,
  };

  for (const row of orderStatusGroups) {
    const status = row._id as OrderStatus;
    const count = Number(row.count ?? 0);
    if (status in orderCounts) {
      orderCounts[status] = count;
    }
    orderCounts.total += count;
  }

  const rev = revenueFacet[0] ?? {};
  const extractSum = (arr?: { total: number }[]) =>
    arr && arr[0] ? Number(arr[0].total ?? 0) : 0;

  return {
    orderCounts,
    totalProducts,
    totalCustomers,
    lowStockProducts: lowStockDocs.map((d) =>
      serializeProduct(d as unknown as Record<string, unknown>)
    ),
    recentOrders: recentOrderDocs.map((d) =>
      serializeOrder(d as unknown as Record<string, unknown>)
    ),
    revenue: {
      today: extractSum(rev.today),
      yesterday: extractSum(rev.yesterday),
      thisWeek: extractSum(rev.thisWeek),
      lastWeek: extractSum(rev.lastWeek),
      netTotal: extractSum(rev.netTotal),
    },
  };
}
