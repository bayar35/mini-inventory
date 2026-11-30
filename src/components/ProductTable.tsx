"use client";

import { Product } from "@/types/product";
import { useFilterStore } from "@/store/useFilterStore";
import { useDeleteProduct } from "@/hooks/useProducts";

interface Props { products: Product[]; }

export default function ProductTable({ products }: Props) {
  const { search, category, onlyInStock, selectedProduct, setSelectedProduct } = useFilterStore();
  const { mutate: removeProduct } = useDeleteProduct();

  const filtered = products.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "All" || item.category === category;
    const matchesStock = !onlyInStock || item.stock > 0;
    return matchesSearch && matchesCategory && matchesStock;
  });

  if (filtered.length === 0) {
    return <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500 text-sm">Тохирох бараа олдсонгүй.</div>;
  }

  return (
    <>
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse text-sm">
          <thead className="bg-slate-100 text-slate-600 uppercase text-xs">
            <tr>
              <th className="py-3 px-4">Нэр</th>
              <th className="py-3 px-4">Ангилал</th>
              <th className="py-3 px-4">Үлдэгдэл</th>
              <th className="py-3 px-4">Үнэ</th>
              <th className="py-3 px-4 text-right">Үйлдэл</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.map((product) => (
              <tr key={product.id} className="hover:bg-slate-50">
                <td className="py-3 px-4 font-medium">{product.name}</td>
                <td className="py-3 px-4"><span className="px-2 py-1 text-xs rounded-full bg-slate-100 text-slate-700">{product.category}</span></td>
                <td className="py-3 px-4">{product.stock > 0 ? <span className="text-emerald-600 font-medium">{product.stock} ш</span> : <span className="text-rose-600 font-medium">Дууссан</span>}</td>
                <td className="py-3 px-4">${product.price}</td>
                <td className="py-3 px-4 text-right space-x-2">
                  <button onClick={() => setSelectedProduct(product)} className="text-blue-600 hover:underline text-xs font-medium">Харах</button>
                  <button onClick={() => removeProduct(product.id)} className="text-rose-600 hover:underline text-xs font-medium">Устгах</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-semibold">{selectedProduct.name}</h3>
            <div className="text-sm text-slate-600 space-y-1">
              <p>Ангилал: {selectedProduct.category}</p>
              <p>Үлдэгдэл: {selectedProduct.stock} ширхэг</p>
              <p>Нэгж үнэ: ${selectedProduct.price}</p>
              <p>Нийт дүн: ${selectedProduct.price * selectedProduct.stock}</p>
            </div>
            <button onClick={() => setSelectedProduct(null)} className="w-full py-2 bg-slate-900 text-white rounded-lg text-sm">Хаах</button>
          </div>
        </div>
      )}
    </>
  );
}
