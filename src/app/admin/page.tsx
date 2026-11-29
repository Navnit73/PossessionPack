import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { listRecentOrders, orderStats, usingMongo } from "@/lib/store";
import { timingSafeEqual } from "@/lib/tokens";
import { formatPrice } from "@/lib/products";
import { formatDateTime } from "@/lib/utils";
import { Card, Pill } from "@/components/ui";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type PageProps = { searchParams: Promise<{ token?: string }> };

export default async function AdminPage({ searchParams }: PageProps) {
  const { token } = await searchParams;
  const expected = process.env.ADMIN_TOKEN;
  if (!expected || !token || !timingSafeEqual(token, expected)) notFound();

  const [stats, orders] = await Promise.all([orderStats(), listRecentOrders(50)]);

  return (
    <section className="container-page py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-forest">Internal</p>
          <h1 className="display mt-1 text-3xl text-ink">Orders</h1>
        </div>
        <Pill tone={usingMongo() ? "green" : "amber"}>{usingMongo() ? "MongoDB" : "In-memory (dev)"}</Pill>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Orders", String(stats.orders)],
          ["Paid", String(stats.paid)],
          ["Revenue", formatPrice(stats.revenue)],
          ["Leads", String(stats.leads)],
        ].map(([label, value]) => (
          <Card key={label} className="p-4">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted">{label}</p>
            <p className="display mt-1 text-2xl text-forest">{value}</p>
          </Card>
        ))}
      </div>

      <Card className="mt-6 overflow-x-auto p-0">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead>
            <tr className="bg-paper-deep text-left text-[11px] uppercase tracking-wider text-muted">
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Docs</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.orderId} className="border-t border-line">
                <td className="px-4 py-3 font-mono text-xs font-bold text-ink">{order.orderId}</td>
                <td className="px-4 py-3 text-xs text-muted">{formatDateTime(order.createdAt)}</td>
                <td className="px-4 py-3 text-xs">{order.product}</td>
                <td className="px-4 py-3 text-xs text-muted">{order.email}</td>
                <td className="px-4 py-3 text-xs font-semibold">{formatPrice(order.amount)}</td>
                <td className="px-4 py-3 text-xs">
                  <span className={`pill ${order.status === "paid" ? "pill-green" : order.status === "failed" ? "pill-red" : "pill-amber"}`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-muted">{order.documentsStatus}</td>
              </tr>
            ))}
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-muted">
                  No orders yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </Card>
    </section>
  );
}
