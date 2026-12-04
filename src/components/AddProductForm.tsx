"use client";

import { useState } from "react";
import { useCreateProduct } from "@/hooks/useProducts";
import { ProductCategory } from "@/types/product";

export default function AddProductForm() {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<ProductCategory>("Parts");
  const [stock, setStock] = useState(1);
  const [costPrice, setCostPrice] = useState(60); // ШИНЭ: Өртөг үнэ
  const [price, setPrice] = useState(100);        // Зарах үнэ
  const { mutate, isPending } = useCreateProduct();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    mutate(
      {
        name: name.trim(),
        category,
        stock: Number(stock),
        costPrice: Number(costPrice),
        price: Number(price),
      } as any,
      {
        onSuccess: () => {
          setName("");
          setStock(1);
          setCostPrice(60);
          setPrice(100);
        },
      }
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-6 gap-3"
    >
      <input
        type="text"
        placeholder="Шинэ барааны нэр..."
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        className="sm:col-span-2 px-3 py-2 border border-slate-300 rounded-lg text-sm"
      />
      <select
        value={category}
        onChange={(e) => setCategory(e.target.value as ProductCategory)}
        className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
      >
        <option value="Equipment">Equipment</option>
        <option value="Parts">Parts</option>
        <option value="Tools">Tools</option>
      </select>
      <div className="sm:col-span-2 flex gap-2">
        <div className="w-1/3">
          <input
            type="number"
            min={0}
            title="Үлдэгдэл тоо"
            placeholder="Тоо"
            value={stock}
            onChange={(e) => setStock(Number(e.target.value))}
            className="w-full px-2 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <div className="w-1/3">
          <input
            type="number"
            min={0}
            title="Өртөг үнэ ($)"
            placeholder="Өртөг ($)"
            value={costPrice}
            onChange={(e) => setCostPrice(Number(e.target.value))}
            className="w-full px-2 py-2 border border-slate-300 rounded-lg text-sm bg-slate-50"
          />
        </div>
        <div className="w-1/3">
          <input
            type="number"
            min={0}
            title="Зарах үнэ ($)"
            placeholder="Зарах ($)"
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            className="w-full px-2 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-medium text-sm py-2 px-4 rounded-lg transition cursor-pointer"
      >
        {isPending ? "Нэмж байна..." : "+ Нэмэх"}
      </button>
    </form>
  );
}
