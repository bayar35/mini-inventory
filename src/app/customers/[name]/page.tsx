"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { fetchOrders, OrderItem } from "@/services/productApi";
import { LOYALTY_DISCOUNT_PCT, LOYALTY_THRESHOLD } from "@/lib/pricing";

type ExtendedOrderItem = OrderItem & {
  deliveryAddress?: string;
};

function CustomerOrdersContent() {
  const params = useParams<{ name: string }>();
  const customerName = decodeURIComponent(params?.name || "");

  const { data: allOrders = [], isLoading } = useQuery<ExtendedOrderItem[]>({
    queryKey: ["orders"],
    queryFn: fetchOrders,
  });

  const customerOrders = allOrders.filter(
    (o) => o.customerName.toLowerCase() === customerName.toLowerCase()
  );

  const totalSpent = customerOrders.reduce(
    (sum, o) => sum + Number(o.totalPrice || 0),
    0
  );
  const qualifiesLoyalty = totalSpent >= LOYALTY_THRESHOLD;

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            Харилцагчийн захиалгын хуудас: {customerName}
          </h1>
          <p className="text-sm text-slate-500">
            Нийт худалдан авалт {LOYALTY_THRESHOLD.toLocaleString()} хүрэхэд{" "}
            {LOYALTY_DISCOUNT_PCT}% роялти хөнгөлөлт эдэлнэ.
          </p>
        </div>
        <Link
          href="/"
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium hover:bg-slate-50"
        >
          ← Нүүр хуудас
        </Link>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Нийт захиалгын тоо</p>
          <p className="text-xl font-bold mt-1">{customerOrders.length}</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Нийт худалдан авалт</p>
          <p className="text-xl font-bold mt-1">
            ${totalSpent.toLocaleString()}
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">
            Роялти статус (Босго: {LOYALTY_THRESHOLD.toLocaleString()})
          </p>
          <p
            className={`text-sm font-semibold mt-1.5 ${
              qualifiesLoyalty ? "text-emerald-700" : "text-amber-700"
            }`}
          >
            {qualifiesLoyalty
              ? `Идэвхтэй (${LOYALTY_DISCOUNT_PCT}% роялти хөнгөлөлт)`
              : `Хүрээгүй (${Math.max(
                  0,
                  LOYALTY_THRESHOLD - totalSpent
                ).toLocaleString()} дутуу)`}
          </p>
        </div>
      </section>

      <section className="bg-white p-5 rounded-xl border border-slate-200">
        {isLoading ? (
          <p className="text-sm text-slate-500">Ачааллаж байна...</p>
        ) : customerOrders.length === 0 ? (
          <p className="text-sm text-slate-500">
            Энэ харилцагчийн захиалга олдсонгүй.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3">Бараа</th>
                  <th className="py-2 px-3">Тоо</th>
                  <th className="py-2 px-3">Хүргэлтийн хаяг</th>
                  <th className="py-2 px-3">Нийт дүн</th>
                  <th className="py-2 pl-3">Төлөв</th>
                </tr>
              </thead>
              <tbody>
                {customerOrders.map((ord) => (
                  <tr key={ord.id} className="border-b border-slate-100">
                    <td className="py-2.5 pr-3 font-medium">
                      {ord.productName}
                    </td>
                    <td className="py-2.5 px-3">{ord.quantity} ш</td>
                    <td className="py-2.5 px-3">
                      {ord.deliveryAddress || "—"}
                    </td>
                    <td className="py-2.5 px-3 font-semibold">
                      ${Number(ord.totalPrice || 0).toLocaleString()}
                    </td>
                    <td className="py-2.5 pl-3">{ord.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default function CustomerOrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto p-6 text-sm text-slate-500">
          Харилцагчийн мэдээлэл ачааллаж байна...
        </div>
      }
    >
      <CustomerOrdersContent />
    </Suspense>
  );
}
