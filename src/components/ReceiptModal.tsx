"use client";

import { OrderRow } from "./OrdersTable";

interface ReceiptModalProps {
  order: OrderRow | null;
  onClose: () => void;
}

export default function ReceiptModal({ order, onClose }: ReceiptModalProps) {
  if (!order) return null;

    const handlePrint = () => {
        document.body.classList.add("printing-mode");
        window.print();
        document.body.classList.remove("printing-mode");
    };


  const unitPrice = order.unitPrice || 0;
  const dateStr = order.orderedAt || order.createdAt || new Date().toISOString();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:bg-white print:p-0">
      {/* Хэвлэх үед зөвхөн энэ цагаан баримт л хэвлэгдэнэ */}
      <div
        id="printable-receipt"
        className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 p-6 print:shadow-none print:border-none print:w-full print:max-w-none"
      >
        {/* Толгой хэсэг */}
        <div className="text-center border-b border-dashed border-slate-300 pb-4 mb-4">
          <h2 className="text-xl font-bold text-slate-900">ЗАРЛАГЫН БАРИМТ</h2>
          <p className="text-xs text-slate-500 mt-1">
            Баримтын №: #{order.id.slice(-6).toUpperCase()}
          </p>
          <p className="text-xs text-slate-500">
            Огноо: {new Date(dateStr).toLocaleString("mn-MN")}
          </p>
        </div>

        {/* Харилцагчийн мэдээлэл */}
        <div className="text-sm space-y-1.5 border-b border-dashed border-slate-300 pb-4 mb-4">
          <div className="flex justify-between">
            <span className="text-slate-500">Харилцагч:</span>
            <span className="font-semibold text-slate-900">{order.customerName}</span>
          </div>
          {order.deliveryAddress && (
            <div className="flex justify-between">
              <span className="text-slate-500">Хаяг:</span>
              <span className="text-slate-800 text-right max-w-[200px]">
                {order.deliveryAddress}
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-slate-500">Суваг:</span>
            <span className="text-slate-800">{order.channel}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Төлөв:</span>
            <span className="font-medium text-emerald-700">{order.status}</span>
          </div>
        </div>

        {/* Барааны жагсаалт */}
        <div className="border-b border-dashed border-slate-300 pb-4 mb-4">
          <div className="flex justify-between text-xs font-semibold text-slate-400 uppercase mb-2">
            <span>Бараа</span>
            <span>Дүн</span>
          </div>
          <div className="flex justify-between items-start text-sm">
            <div>
              <p className="font-semibold text-slate-900">{order.productName}</p>
              <p className="text-xs text-slate-500">
                {order.quantity} ш × ${unitPrice.toLocaleString()}
              </p>
            </div>
            <span className="font-semibold text-slate-900">
              ${(order.quantity * unitPrice).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Тооцоолол */}
        <div className="text-sm space-y-1.5 mb-6">
          {(order.discountPct ?? 0) > 0 && (
            <div className="flex justify-between text-emerald-600">
              <span>Урамшууллын хөнгөлөлт ({order.discountPct}%):</span>
              <span>Хасагдсан</span>
            </div>
          )}
          {(order.loyaltyDiscountPct ?? 0) > 0 && (
            <div className="flex justify-between text-emerald-600">
              <span>Үнэнч хэрэглэгчийн хөнгөлөлт ({order.loyaltyDiscountPct}%):</span>
              <span>Хасагдсан</span>
            </div>
          )}
          {(order.taxPct ?? 0) > 0 && (
            <div className="flex justify-between text-slate-600">
              <span>Татвар ({order.taxPct}%):</span>
              <span>Нэмэгдсэн</span>
            </div>
          )}
          {(order.deliveryFee ?? 0) > 0 && (
            <div className="flex justify-between text-slate-600">
              <span>Хүргэлтийн төлбөр:</span>
              <span>${order.deliveryFee?.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
            <span>НИЙТ ТӨЛСӨН ДҮН:</span>
            <span>${(order.totalPrice || 0).toLocaleString()}</span>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mb-6">
          Манайхаар үйлчлүүлсэнд баярлалаа!
        </p>

        {/* Товчлуурууд (Хэвлэх үед цаасан дээр харагдахгүй) */}
        <div className="flex gap-3 print:hidden">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 transition cursor-pointer"
          >
            Хаах
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 py-2.5 px-4 rounded-xl bg-slate-900 text-white font-medium hover:bg-slate-800 transition cursor-pointer"
          >
            🖨️ Хэвлэх / PDF
          </button>
        </div>
      </div>
    </div>
  );
}
