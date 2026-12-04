"use client";

import { useState, FormEvent } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useProducts } from "@/hooks/useProducts";
import FilterBar from "@/components/FilterBar";
import AddProductForm from "@/components/AddProductForm";
import ProductTable from "@/components/ProductTable";
import OrdersTable from "@/components/OrdersTable";
import { useRouter } from "next/navigation";
import StockMovementHistory from '@/components/StockMovementHistory';
import {
  fetchOrders,
  createOrder,
  OrderItem,
  CreateOrderInput,
} from "@/services/productApi";

interface DraftOrder {
  productId: string;
  productName: string;
  availableStock: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  customerName: string;
  channel: string;
  canFulfill: boolean;
}

type ExtendedCreateOrderInput = CreateOrderInput & {
  deliveryAddress?: string;
  deliveryFee?: number;
  taxPct?: number;
};

export default function HomePage() {
  const queryClient = useQueryClient();
  const { data: products = [], isLoading, isError } = useProducts();

  const { data: orders = [], isLoading: isOrdersLoading } = useQuery<
    OrderItem[]
  >({
    queryKey: ["orders"],
    queryFn: fetchOrders,
  });

  const router = useRouter();
    const handleLogout = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    router.push("/login");
    router.refresh();
  };

  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [taxPct, setTaxPct] = useState(0);
  const [channel, setChannel] =
    useState<NonNullable<CreateOrderInput["channel"]>>("Facebook");
  const [orderMessage, setOrderMessage] = useState<string | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);

  const [agentPrompt, setAgentPrompt] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [parserMode, setParserMode] = useState<string | null>(null);
  const [agentSummary, setAgentSummary] = useState<string | null>(null);
  const [agentAlerts, setAgentAlerts] = useState<string[]>([]);
  const [agentError, setAgentError] = useState<string | null>(null);
  const [draftOrder, setDraftOrder] = useState<DraftOrder | null>(null);

  const orderMutation = useMutation({
    mutationFn: (payload: ExtendedCreateOrderInput) =>
      createOrder(payload as CreateOrderInput),
    onSuccess: (created) => {
      setOrderError(null);
      setOrderMessage(
        `Захиалга бүртгэгдлээ: ${created.productName} × ${created.quantity} ш ($${created.totalPrice})`
      );
      setCustomerName("");
      setCustomerPhone("");
      setDeliveryAddress("");
      setQuantity(1);
      setDraftOrder(null);
      setAgentAlerts([]);
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ['stock-movements'] })
    },
    onError: (err: Error) => {
      setOrderMessage(null);
      setOrderError(err.message);
    },
  });

  const activeProductId = selectedProductId || products[0]?.id || "";
  const activeProduct = products.find((p) => p.id === activeProductId);

  const handleOrderSubmit = (e: FormEvent) => {
    e.preventDefault();
    setOrderMessage(null);
    setOrderError(null);

    if (!activeProductId) {
      setOrderError("Захиалах бараа сонгоно уу");
      return;
    }
    if (!customerName.trim()) {
      setOrderError("Харилцагчийн нэрийг оруулна уу");
      return;
    }

    orderMutation.mutate({
      productId: activeProductId,
      quantity,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryAddress: deliveryAddress.trim(),
      deliveryFee,
      taxPct,
      channel,
    });
  };

  const handleAgentParse = async (e: FormEvent) => {
    e.preventDefault();
    setAgentSummary(null);
    setAgentAlerts([]);
    setAgentError(null);
    setDraftOrder(null);

    if (!agentPrompt.trim()) {
      setAgentError(
        "Захиалгын өгүүлбэр бичнэ үү (жишээ: Батаа 2 ш Torque Wrench Set захиалъя)"
      );
      return;
    }

    setIsParsing(true);
    try {
      const res = await fetch("/api/agent/parse-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: agentPrompt.trim(),
          channel,
        }),
      });
      const data = await res.json();

      if (
        Array.isArray(data.lowStockItems) &&
        data.lowStockItems.length > 0 &&
        !data.alerts
      ) {
        setAgentAlerts([
          `Бага үлдэгдэлтэй бараа: ${data.lowStockItems
            .map((i: { name: string; stock: number }) =>
              `${i.name} (${i.stock === 0 ? "Дууссан" : `${i.stock} ш`})`
            )
            .join(", ")}`,
        ]);
      }

      if (!res.ok) {
        setAgentError(data.error || "Текстээс захиалга таньж чадсангүй");
        return;
      }

      setParserMode(data.parserMode || null);
      setAgentSummary(data.agentSummary);
      setAgentAlerts(Array.isArray(data.alerts) ? data.alerts : []);
      setDraftOrder(data.draftOrder);

      if (data.draftOrder) {
        setSelectedProductId(data.draftOrder.productId);
        setQuantity(data.draftOrder.quantity);
        setCustomerName(data.draftOrder.customerName);
      }
    } catch {
      setAgentError("Агентын API-тай холбогдоход алдаа гарлаа");
    } finally {
      setIsParsing(false);
    }
  };

  const handleCreateDraftOrder = () => {
    if (!draftOrder || !draftOrder.canFulfill) return;
    setOrderMessage(null);
    setOrderError(null);

    orderMutation.mutate({
      productId: draftOrder.productId,
      quantity: draftOrder.quantity,
      customerName: draftOrder.customerName,
      customerPhone: customerPhone.trim(),
      deliveryAddress: deliveryAddress.trim(),
      deliveryFee,
      taxPct,
      channel:
        (draftOrder.channel as NonNullable<CreateOrderInput["channel"]>) ||
        channel,
    });
  };

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-6">
            <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Mini Inventory &amp; Order Tracker
          </h1>
          <p className="text-sm text-slate-500">
            Next.js + TypeScript + MongoDB + TanStack Query + Tailwind CSS
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-sm font-medium bg-white px-3 py-1.5 rounded-lg border border-slate-200">
            Нийт бараа: {products.length} | Захиалга: {orders.length}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="text-sm font-medium bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3 py-1.5 rounded-lg transition cursor-pointer"
          >
            Гарах
          </button>
        </div>
      </header>


      <AddProductForm />
      <FilterBar />

      {isLoading && (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500">
          Өгөгдөл ачааллаж байна...
        </div>
      )}

      {isError && (
        <div className="bg-rose-50 p-4 rounded-xl border border-rose-200 text-rose-700 text-sm">
          Өгөгдөл татахад алдаа гарлаа (.env.local дахь MONGODB_URI-г шалгана уу).
        </div>
      )}

      {!isLoading && !isError && <ProductTable products={products} />}

      <section className="bg-white p-5 rounded-xl border border-indigo-200 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-indigo-950">
            AI Захиалга таних агент (OpenRouter v2)
          </h2>
          <span className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md font-medium">
            {parserMode || "Text → Order Draft"}
          </span>
        </div>

        <form
          onSubmit={handleAgentParse}
          className="flex flex-col sm:flex-row gap-2"
        >
          <input
            type="text"
            value={agentPrompt}
            onChange={(e) => setAgentPrompt(e.target.value)}
            placeholder="Жишээ: Батаа 2 ш Torque Wrench Set захиалъя"
            className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={isParsing}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium rounded-lg px-4 py-2 text-sm cursor-pointer"
          >
            {isParsing ? "Таньж байна..." : "AI Таних"}
          </button>
        </form>

        {agentSummary && (
          <p className="text-sm text-indigo-900 bg-indigo-50 border border-indigo-200 px-3 py-2 rounded-lg">
            {agentSummary}
          </p>
        )}

        {agentAlerts.length > 0 && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <p className="font-semibold">Үлдэгдлийн сануулга:</p>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {agentAlerts.map((alertMsg, index) => (
                <li key={index}>{alertMsg}</li>
              ))}
            </ul>
          </div>
        )}

        {agentError && (
          <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-lg">
            {agentError}
          </p>
        )}

        {draftOrder && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-slate-50 border border-slate-200 p-3 rounded-lg text-sm">
            <div>
              <strong>{draftOrder.productName}</strong> ×{" "}
              <strong>{draftOrder.quantity} ш</strong> | Нийт:{" "}
              <strong>${draftOrder.totalPrice}</strong> | Харилцагч:{" "}
              <strong>{draftOrder.customerName}</strong>
            </div>
            <button
              type="button"
              onClick={handleCreateDraftOrder}
              disabled={!draftOrder.canFulfill || orderMutation.isPending}
              className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-medium rounded-lg px-3.5 py-1.5 text-sm cursor-pointer"
            >
              {orderMutation.isPending
                ? "Бүртгэж байна..."
                : "Шууд захиалга болгох"}
            </button>
          </div>
        )}
      </section>

            {/* САНХҮҮГИЙН ХЯНАЛТЫН САМБАР (ACCOUNTING KPIs) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-medium text-slate-500 uppercase">Нийт борлуулалтын орлого</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            ${orders.reduce((sum, o: any) => sum + Number(o.totalPrice || 0), 0).toLocaleString()}
          </p>
          <p className="text-xs text-slate-400 mt-1">{orders.length} захиалгаас</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-emerald-200 shadow-sm">
          <p className="text-xs font-medium text-emerald-700 uppercase">Нийт цэвэр ашиг</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            ${orders.reduce((sum, o: any) => sum + Number(o.profit || 0), 0).toLocaleString()}
          </p>
          <p className="text-xs text-emerald-600/80 mt-1">Өртөг & хүргэлт хасагдсан</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-medium text-slate-500 uppercase">Агуулахын үлдэгдэл өртөг</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            ${products.reduce((sum, p: any) => sum + Number(p.stock || 0) * Number(p.costPrice || p.price || 0), 0).toLocaleString()}
          </p>
          <p className="text-xs text-slate-400 mt-1">Нийт {products.reduce((s, p: any) => s + Number(p.stock || 0), 0)} ш бараа</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-rose-200 shadow-sm">
          <p className="text-xs font-medium text-rose-700 uppercase">Дуусах дөхсөн бараа</p>
          <p className="text-2xl font-bold text-rose-600 mt-1">
            {products.filter((p: any) => Number(p.stock || 0) <= Number(p.redThreshold ?? 3)).length} төрөл
          </p>
          <p className="text-xs text-rose-500 mt-1">Улаан босгоос бага</p>
        </div>
      </section>


      <section className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Шинэ захиалга бүртгэх</h2>
          {activeProduct && (
            <span className="text-xs text-slate-500">
              Үлдэгдэл: <strong>{activeProduct.stock} ш</strong> | Үнэ:{" "}
              <strong>${activeProduct.price}</strong>
            </span>
          )}
        </div>

        <form
          onSubmit={handleOrderSubmit}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
        >
          <select
            value={activeProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
          >
            {products.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.stock} ш)
              </option>
            ))}
          </select>

          <input
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
            placeholder="Тоо"
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />

          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Харилцагчийн нэр..."
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />

          <input
            type="text"
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
            placeholder="Хүргэлтийн хаяг..."
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />

          <input
            type="number"
            min={0}
            value={deliveryFee}
            onChange={(e) => setDeliveryFee(Math.max(0, Number(e.target.value)))}
            placeholder="Хүргэлтийн зардал ($)"
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />

          <input
            type="number"
            min={0}
            max={100}
            value={taxPct}
            onChange={(e) =>
              setTaxPct(Math.min(100, Math.max(0, Number(e.target.value))))
            }
            placeholder="Татвар (%)"
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />

          <select
            value={channel}
            onChange={(e) =>
              setChannel(e.target.value as NonNullable<CreateOrderInput["channel"]>)
            }
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
          >
            <option value="Facebook">Facebook</option>
            <option value="Instagram">Instagram</option>
            <option value="TikTok">TikTok</option>
            <option value="Web">Web</option>
            <option value="Voice">Voice</option>
          </select>

          <button
            type="submit"
            disabled={orderMutation.isPending}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-medium rounded-lg px-4 py-2 text-sm cursor-pointer"
          >
            {orderMutation.isPending ? "Хадгалж байна..." : "+ Захиалах"}
          </button>
        </form>

        {orderMessage && (
          <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg">
            {orderMessage}
          </p>
        )}
        {orderError && (
          <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-lg">
            {orderError}
          </p>
        )}
      </section>

      {isOrdersLoading ? (
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-sm text-slate-500">Захиалгууд ачааллаж байна...</p>
        </div>
      ) : (
        <OrdersTable orders={orders} />
      )}
      <StockMovementHistory />
    </main>
  );
}
