export type ProductCategory = "Equipment" | "Parts" | "Tools";

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  stock: number;
  price: number;
}

export interface CreateProductInput {
  name: string;
  category: ProductCategory;
  stock: number;
  price: number;
}
