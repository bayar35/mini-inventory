import { CreateProductInput, Product } from "@/types/product";

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  customerName: string;
  customerPhone?: string;
  channel: "Web" | "Facebook" | "Instagram" | "TikTok" | "Voice";
  status: "Pending" | "Confirmed" | "Delivered" | "Cancelled";
  createdAt?: string;
}

export interface CreateOrderInput {
  productId: string;
  quantity: number;
  customerName: string;
  customerPhone?: string;
  channel?: "Web" | "Facebook" | "Instagram" | "TikTok" | "Voice";
}

export async function fetchProducts(): Promise<Product[]> {
  const res = await fetch("/api/products", { cache: "no-store" });
  if (!res.ok) {
    throw new Error("Барааны жагсаалт татахад алдаа гарлаа");
  }
  return res.json();
}

export async function createProduct(input: CreateProductInput): Promise<Product> {
  const res = await fetch("/api/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Шинэ бараа нэмэхэд алдаа гарлаа");
  }
  return data;
}

export async function deleteProduct(id: string): Promise<void> {
  const res = await fetch(`/api/products/${id}`, {
    method: "DELETE",
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Бараа устгахад алдаа гарлаа");
  }
}

export async function fetchOrders(): Promise<OrderItem[]> {
  const res = await fetch("/api/orders", { cache: "no-store" });
  if (!res.ok) {
    throw new Error("Захиалгын жагсаалт татахад алдаа гарлаа");
  }
  return res.json();
}

export async function createOrder(input: CreateOrderInput): Promise<OrderItem> {
  const res = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Захиалга үүсгэхэд алдаа гарлаа");
  }
  return data;
}