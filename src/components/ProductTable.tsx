"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { PROMO_CAMPAIGNS } from "@/lib/constants";
import { isPromoActive } from "@/lib/pricing";

export interface ProductRow {
  id: string;
  name: string;
  category: string;
  stock: number;
  redThreshold?: number;
  price: number;
  promoCampaign?: string;
  promoDiscountPct?: number;
  promoEndDate?: string | null;
}

export default function ProductTable({ products }: { products: ProductRow[] }) {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [redThresholdInput, setRedThresholdInput] = useState<number>(3);
  const [promoCampaignInput, setPromoCampaignInput] = useState<string>("None");
  const [promoPctInput, setPromoPctInput] = useState<number>(10);
  const [promoEndInput, setPromoEndInput] = useState<string>("");
  const [savingId, setSavingId] = useState<string | null>(null);

  // ШИНЭ: Орлого нэмэх (Restock) state-үүд
  const [restockId, setRestockId] = useState<string | null>(null);
  const [restockQty, setRestockQty] = useState<number>(10);
  const [restocking, setRestocking] = useState<boolean>(false);

  const startEdit = (item: ProductRow) => {
    setEditingId(item.id);
    setRedThresholdInput(item.redThreshold ?? 3);
    setPromoCampaignInput(item.promoCampaign || "None");
    setPromoPctInput(item.promoDiscountPct || 10);
    setPromoEndInput(
      item.promoEndDate
        ? new Date(item.promoEndDate).toISOString().slice(0, 10)
        : ""
    );
  };

  const saveSettings = async (id: string) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          redThreshold: Number(redThresholdInput),
          promoCampaign: promoCampaignInput,
          promoDiscountPct:
            promoCampaignInput === "None" ? 0 : Number(promoPctInput),
          promoEndDate: promoEndInput || null,
        }),
      });
      if (res.ok) {
        setEditingId(null);
        queryClient.invalidateQueries({ queryKey: ["products"] });
      }
    } finally {
      setSavingId(null);
    }
  };

  // ШИНЭ: Агуулахад нэмж орлого авах функц
  const handleRestock = async (id: string) => {
    if (restockQty <= 0) return;
    setRestocking(true);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addStock: Number(restockQty) }),
      });
      if (res.ok) {
        setRestockId(null);
        setRestockQty(10);
        queryClient.invalidateQueries({ queryKey: ["products"] });
        queryClient.invalidateQueries({ queryKey: ["stock-movements"] });
      }
    } finally {
      setRestocking(false);
    }
  };

  return (
    <section className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Барааны үлдэгдэл ба Урамшуулал</h2>
        <span className="text-xs text-slate-500">
          Үлдэгдэл ≤ Улаан тоо бол улаан өнгөөр тодорно
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-sm text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2 pr-3">Нэр</th>
              <th className="py-2 px-3">Ангилал</th>
              <th className="py-2 px-3">Үлдэгдэл</th>
              <th className="py-2 px-3">Улаан босго</th>
              <th className="py-2 px-3">Нэгж үнэ</th>
              <th className="py-2 px-3">Урамшуулал</th>
              <th className="py-2 pl-3">Тохиргоо</th>
            </tr>
          </thead>
          <tbody>
            {products.map((item) => {
              const threshold = item.redThreshold ?? 3;
              const isLow = item.stock <= threshold;
              const activePromo = isPromoActive(
                item.promoCampaign,
                item.promoEndDate
              );
              const campaignLabel =
                PROMO_CAMPAIGNS.find((c) => c.value === item.promoCampaign)
                  ?.label || "Урамшуулалгүй";

              return (
                <tr key={item.id} className="border-b border-slate-100 align-top">
                  <td className="py-2.5 pr-3 font-medium">{item.name}</td>
                  <td className="py-2.5 px-3">{item.category}</td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-semibold whitespace-nowrap ${
                          isLow ? "text-rose-600" : "text-emerald-700"
                        }`}
                      >
                        {item.stock === 0 ? "Дууссан (0 ш)" : `${item.stock} ш`}
                      </span>

                      {restockId === item.id ? (
                        <div className="flex items-center gap-1 bg-emerald-50 p-1 rounded border border-emerald-200">
                          <input
                            type="number"
                            min={1}
                            value={restockQty}
                            onChange={(e) => setRestockQty(Number(e.target.value))}
                            className="w-14 px-1.5 py-0.5 text-xs border border-slate-300 rounded bg-white"
                          />
                          <button
                            type="button"
                            disabled={restocking}
                            onClick={() => handleRestock(item.id)}
                            className="px-2 py-0.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded cursor-pointer"
                          >
                            {restocking ? "..." : "Нэмэх"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setRestockId(null)}
                            className="px-1.5 py-0.5 text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setRestockId(item.id);
                            setRestockQty(10);
                          }}
                          className="px-2 py-0.5 text-[11px] font-medium rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition cursor-pointer whitespace-nowrap"
                        >
                          + Орлого
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-rose-600 font-medium whitespace-nowrap">
                    ≤ {threshold} ш
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    ${item.price.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3">
                    {activePromo && (item.promoDiscountPct || 0) > 0 ? (
                      <span className="inline-block rounded-md bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 text-xs font-medium">
                        {campaignLabel} (-{item.promoDiscountPct}%)
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">Идэвхгүй</span>
                    )}
                  </td>
                  <td className="py-2.5 pl-3">
                    {editingId === item.id ? (
                      <div className="space-y-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200 min-w-[260px]">
                        <label className="block text-xs text-slate-600">
                          Улаан тооны босго:
                          <input
                            type="number"
                            min={0}
                            value={redThresholdInput}
                            onChange={(e) =>
                              setRedThresholdInput(Number(e.target.value))
                            }
                            className="mt-1 w-full border border-slate-300 rounded px-2 py-1 text-xs bg-white"
                          />
                        </label>

                        <label className="block text-xs text-slate-600">
                          Урамшууллын төрөл:
                          <select
                            value={promoCampaignInput}
                            onChange={(e) => setPromoCampaignInput(e.target.value)}
                            className="mt-1 w-full border border-slate-300 rounded px-2 py-1 text-xs bg-white"
                          >
                            {PROMO_CAMPAIGNS.map((c) => (
                              <option key={c.value} value={c.value}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        </label>

                        {promoCampaignInput !== "None" && (
                          <>
                                                        <label className="block text-xs text-slate-600">
                              Хөнгөлөлтийн хувь (10–50%):
                              <input
                                type="number"
                                min={10}
                                max={50}
                                value={promoPctInput}
                                onChange={(e) =>
                                  setPromoPctInput(
                                    Math.min(50, Math.max(10, Number(e.target.value)))
                                  )
                                }
                                className="mt-1 w-full border border-slate-300 rounded px-2 py-1 text-xs bg-white"
                              />
                            </label>

                            <label className="block text-xs text-slate-600">
                              Дуусах огноо:
                              <input
                                type="date"
                                value={promoEndInput}
                                onChange={(e) => setPromoEndInput(e.target.value)}
                                className="mt-1 w-full border border-slate-300 rounded px-2 py-1 text-xs bg-white"
                              />
                            </label>
                          </>
                        )}

                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            disabled={savingId === item.id}
                            onClick={() => saveSettings(item.id)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-2.5 py-1 rounded cursor-pointer"
                          >
                            {savingId === item.id ? "Хадгалж байна..." : "Хадгалах"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs px-2.5 py-1 rounded cursor-pointer"
                          >
                            Болих
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="text-indigo-600 hover:underline text-xs font-medium cursor-pointer"
                      >
                        Улаан тоо / Урамшуулал
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
