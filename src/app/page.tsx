"use client";

import { useProducts } from "@/hooks/useProducts";
import FilterBar from "@/components/FilterBar";
import AddProductForm from "@/components/AddProductForm";
import ProductTable from "@/components/ProductTable";

export default function HomePage() {
  const { data: products = [], isLoading, isError } = useProducts();

  return (
    <main className="max-w-4xl mx-auto p-6 space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Mini Inventory Tracker</h1>
          <p className="text-sm text-slate-500">Next.js + TypeScript + TanStack Query + Zustand + Tailwind CSS</p>
        </div>
        <div className="text-sm font-medium bg-white px-3 py-1.5 rounded-lg border border-slate-200">Нийт бараа: {products.length}</div>
      </header>
      <AddProductForm />
      <FilterBar />
      {isLoading && <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500 text-sm">Өгөгдөл ачаалж байна...</div>}
      {isError && <div className="bg-rose-50 p-4 rounded-xl border border-rose-200 text-rose-700 text-sm">Өгөгдөл татахад алдаа гарлаа.</div>}
      {!isLoading && !isError && <ProductTable products={products} />}
    </main>
  );
}
