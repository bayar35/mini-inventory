import { create } from "zustand";
import { Product, ProductCategory } from "@/types/product";

interface FilterState {
  search: string;
  category: ProductCategory | "All";
  onlyInStock: boolean;
  selectedProduct: Product | null;
  setSearch: (value: string) => void;
  setCategory: (category: ProductCategory | "All") => void;
  toggleInStock: () => void;
  setSelectedProduct: (product: Product | null) => void;
}

export const useFilterStore = create<FilterState>((set) => ({
  search: "",
  category: "All",
  onlyInStock: false,
  selectedProduct: null,
  setSearch: (search) => set({ search }),
  setCategory: (category) => set({ category }),
  toggleInStock: () => set((state) => ({ onlyInStock: !state.onlyInStock })),
  setSelectedProduct: (selectedProduct) => set({ selectedProduct }),
}));
