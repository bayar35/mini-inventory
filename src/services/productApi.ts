import { CreateProductInput, Product } from "@/types/product";

const STORAGE_KEY = "mini_inventory_products";

const INITIAL_PRODUCTS: Product[] = [
  { id: "1", name: "Hydraulic Pump X200", category: "Parts", stock: 12, price: 450 },
  { id: "2", name: "Excavator Filter Kit", category: "Parts", stock: 0, price: 85 },
  { id: "3", name: "Torque Wrench Set", category: "Tools", stock: 7, price: 190 },
  { id: "4", name: "Portable Air Compressor", category: "Equipment", stock: 3, price: 620 },
];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function getStoredProducts(): Product[] {
  if (typeof window === "undefined") return INITIAL_PRODUCTS;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_PRODUCTS));
    return INITIAL_PRODUCTS;
  }
  return JSON.parse(raw);
}

export async function fetchProducts(): Promise<Product[]> {
  await delay(400);
  return getStoredProducts();
}

export async function createProduct(input: CreateProductInput): Promise<Product> {
  await delay(300);
  const products = getStoredProducts();
  const newProduct: Product = {
    id: crypto.randomUUID(),
    ...input,
  };
  const updated = [newProduct, ...products];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return newProduct;
}

export async function deleteProduct(id: string): Promise<void> {
  await delay(200);
  const products = getStoredProducts();
  const updated = products.filter((item) => item.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}
