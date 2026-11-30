"use client";

import { useFilterStore } from "@/store/useFilterStore";
import { ProductCategory } from "@/types/product";

export default function FilterBar() {
  const { search, category, onlyInStock, setSearch, setCategory, toggleInStock } = useFilterStore();

  return (
    <div className="flex flex-col sm:flex-row gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
      <input type="text" placeholder="Барааны нэрээр хайх..." value={search} onChange={(e) => setSearch(e.target.value)} className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <select value={category} onChange={(e) => setCategory(e.target.value as ProductCategory | "All")} className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white">
        <option value="All">Бүх ангилал</option>
        <option value="Equipment">Equipment</option>
        <option value="Parts">Parts</option>
        <option value="Tools">Tools</option>
      </select>
      <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none px-2">
        <input type="checkbox" checked={onlyInStock} onChange={toggleInStock} className="w-4 h-4 rounded text-blue-600" />
        Зөвхөн бэлэн байгаа
      </label>
    </div>
  );
}
