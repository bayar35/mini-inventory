"use client";

import { useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { ORDER_STATUSES } from "@/lib/constants";
import ReceiptModal from "./ReceiptModal";

export interface OrderRow {
  id: string;
  productName: string;
  quantity: number;
  unitPrice?: number;
  discountPct?: number;
  loyaltyDiscountPct?: number;
  taxPct?: number;
  deliveryFee?: number;
  totalPrice: number;
  profit?: number;
  customerName: string;
  deliveryAddress?: string;
  channel: string;
  status: string;
  orderedAt?: string;
  deliveredAt?: string | null;
  createdAt?: string;
}

function formatDateTime(value?: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("mn-MN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusBadgeClass(status: string) {
  if (status === "Хүргэлтэнд гарсан") {
    return "bg-rose-100 text-rose-700 border-rose-300 font-semibold";
  }
  if (status === "Хүргэгдсэн") {
    return "bg-emerald-100 text-emerald-700 border-emerald-300 font-semibold";
  }
  if (status === "Хүргэлтэнд хүлээлгдэж байгаа") {
    return "bg-amber-100 text-amber-800 border-amber-300 font-medium";
  }
  return "bg-sky-100 text-sky-800 border-sky-300 font-medium";
}

export default function OrdersTable({ orders }: { orders: OrderRow[] }) {
  const queryClient = useQueryClient();
  const [selectedOrder, setSelectedOrder] = useState<OrderRow | null>(null);

  const handleStatusChange = async (orderId: string, nextStatus: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    }
  };

  // Excel (CSV) тайлан татах функц (Монгол үсэг алдаагүй танигдах UTF-8 BOM-той)
  const handleExportCSV = () => {
    if (orders.length === 0) return;

    const headers = [
      "Огноо",
      "Харилцагч",
      "Хаяг",
      "Бараа",
      "Тоо ширхэг",
      "Нэгж үнэ ($)",
      "Хүргэлт ($)",
      "Нийт дүн ($)",
      "Цэвэр ашиг ($)",
      "Суваг",
      "Төлөв",
    ];

    const rows = orders.map((o) => [
      `"${formatDateTime(o.orderedAt || o.createdAt)}"`,
      `"${(o.customerName || "").replace(/"/g, '""')}"`,
      `"${(o.deliveryAddress || "").replace(/"/g, '""')}"`,
      `"${(o.productName || "").replace(/"/g, '""')}"`,
      o.quantity,
      o.unitPrice || 0,
      o.deliveryFee || 0,
      o.totalPrice || 0,
      o.profit || 0,
      `"${o.channel}"`,
      `"${o.status}"`,
    ]);

    const csvContent =
      "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const today = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.setAttribute("download", `Borluulalt_Tailan_${today}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h2 className="text-lg font-semibold">Захиалгын дэлгэрэнгүй хүснэгт</h2>
        {orders.length > 0 && (
          <button
            onClick={handleExportCSV}
            className="self-start sm:self-auto px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition cursor-pointer"
          >
            📊 Excel тайлан татах (.csv)
          </button>
        )}
      </div>

      {orders.length === 0 ? (
        <p className="text-sm text-slate-500">
          Одоогоор бүртгэгдсэн захиалга алга.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1250px] text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-3">Захиалсан огноо/цаг</th>
                <th className="py-2 px-3">Харилцагч</th>
                <th className="py-2 px-3">Хүргэлтийн хаяг</th>
                <th className="py-2 px-3">Бараа</th>
                <th className="py-2 px-3">Тоо</th>
                <th className="py-2 px-3">Нэгж үнэ</th>
                <th className="py-2 px-3">Хөнгөлөлт</th>
                <th className="py-2 px-3">Татвар</th>
                <th className="py-2 px-3">Хүргэлт</th>
                <th className="py-2 px-3">Нийт үнэ</th>
                <th className="py-2 px-3">Суваг</th>
                <th className="py-2 px-3">Төлөв</th>
                <th className="py-2 px-3">Хүргэгдсэн цаг</th>
                <th className="py-2 pl-3 text-right">Баримт</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const totalDisc =
                  (order.discountPct || 0) + (order.loyaltyDiscountPct || 0);
                return (
                  <tr
                    key={order.id}
                    className="border-b border-slate-100 hover:bg-slate-50/60"
                  >
                    <td className="py-2.5 pr-3 whitespace-nowrap text-xs text-slate-600">
                      {formatDateTime(order.orderedAt || order.createdAt)}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <Link
                        href={`/customers/${encodeURIComponent(
                          order.customerName
                        )}`}
                        className="font-medium text-indigo-600 hover:underline"
                      >
                        {order.customerName}
                      </Link>
                    </td>
                    <td className="py-2.5 px-3 min-w-[170px] text-xs">
                      {order.deliveryAddress || "—"}
                    </td>
                    <td className="py-2.5 px-3 font-medium whitespace-nowrap">
                      {order.productName}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {order.quantity} ш
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      ${(order.unitPrice || 0).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-amber-700">
                      {totalDisc > 0 ? `${totalDisc}%` : "0%"}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {order.taxPct || 0}%
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      ${(order.deliveryFee || 0).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 font-bold whitespace-nowrap">
                      ${(order.totalPrice || 0).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {order.channel}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value)
                        }
                        className={`border rounded-md px-2 py-1 text-xs cursor-pointer ${getStatusBadgeClass(
                          order.status
                        )}`}
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td
                      className={`py-2.5 px-3 whitespace-nowrap text-xs ${
                        order.status === "Хүргэгдсэн"
                          ? "text-emerald-700 font-semibold"
                          : "text-slate-400"
                      }`}
                    >
                      {order.status === "Хүргэгдсэн"
                        ? formatDateTime(order.deliveredAt)
                        : "—"}
                    </td>
                    <td className="py-2.5 pl-3 whitespace-nowrap text-right">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 transition cursor-pointer"
                      >
                        🖨️ Баримт
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Баримт харах ба хэвлэх цонх */}
      <ReceiptModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />
    </section>
  );
}
