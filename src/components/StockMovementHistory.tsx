'use client';

import { useQuery } from '@tanstack/react-query';

interface Movement {
  _id: string;
  productName: string;
  type: 'IN' | 'OUT' | 'ADJUSTMENT';
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: string;
  createdAt: string;
}

export default function StockMovementHistory() {
  const { data: movements, isLoading, isError } = useQuery<Movement[]>({
    queryKey: ['stock-movements'],
    queryFn: async () => {
      const res = await fetch('/api/stock-movements');
      if (!res.ok) throw new Error('Алдаа гарлаа');
      return res.json();
    },
  });

  if (isLoading) return <div className="p-4 text-gray-500">Түүх ачааллаж байна...</div>;
  if (isError) return <div className="p-4 text-red-500">Түүх татахад алдаа гарлаа.</div>;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mt-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-gray-800">
          Агуулахын хөдөлгөөний түүх (Audit Log)
        </h2>
        <span className="text-xs text-gray-500">Сүүлийн 50 гүйлгээ</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase">
              <th className="py-3 px-4 whitespace-nowrap">Огноо</th>
              <th className="py-3 px-4 whitespace-nowrap">Барааны нэр</th>
              <th className="py-3 px-4 whitespace-nowrap">Төрөл</th>
              <th className="py-3 px-4 whitespace-nowrap">Тоо хэмжээ</th>
              <th className="py-3 px-4 whitespace-nowrap">Үлдэгдэл өөрчлөлт</th>
              <th className="py-3 px-4 whitespace-nowrap">Шалтгаан</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {movements?.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-gray-400">
                  Одоогоор хөдөлгөөн бүртгэгдээгүй байна.
                </td>
              </tr>
            ) : (
              movements?.map((item) => (
                <tr key={item._id} className="hover:bg-gray-50">
                  <td className="py-3 px-4 text-gray-600 whitespace-nowrap">
                    {new Date(item.createdAt).toLocaleString('mn-MN', {
                      month: '2-digit',
                      day: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="py-3 px-4 font-medium text-gray-900">
                    {item.productName}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    {item.type === 'IN' && (
                      <span className="inline-block whitespace-nowrap px-2.5 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-700">
                        + Орлого
                      </span>
                    )}
                    {item.type === 'OUT' && (
                      <span className="inline-block whitespace-nowrap px-2.5 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-700">
                        - Зарлага
                      </span>
                    )}
                    {item.type === 'ADJUSTMENT' && (
                      <span className="inline-block whitespace-nowrap px-2.5 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-700">
                        Засвар
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-semibold whitespace-nowrap">
                    {item.type === 'OUT' ? `-${item.quantity}` : `+${item.quantity}`} ш
                  </td>
                  <td className="py-3 px-4 text-gray-600 whitespace-nowrap">
                    {item.previousStock} ш → <span className="font-bold text-gray-900">{item.newStock} ш</span>
                  </td>
                  <td className="py-3 px-4 text-gray-500">{item.reason}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
