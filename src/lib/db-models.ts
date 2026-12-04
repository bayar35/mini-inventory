import mongoose, { Schema, Model } from "mongoose";

export const ORDER_STATUSES = [
  "Төлбөр төлсөн",
  "Хүргэлтэнд хүлээлгдэж байгаа",
  "Хүргэлтэнд гарсан",
  "Хүргэгдсэн",
] as const;

export const PROMO_CAMPAIGNS = [
  { value: "None", label: "Урамшуулалгүй" },
  { value: "1_Week", label: "1 долоо хоног" },
  { value: "1_Month", label: "1 сар" },
  { value: "New_Year", label: "Шинэ жил" },
  { value: "Tsagaan_Sar", label: "Цагаан сар" },
  { value: "Naadam", label: "Наадам" },
  { value: "Womens_Day", label: "Эмэгтэйчүүдийн баяр" },
  { value: "Childrens_Day", label: "Хүүхдийн баяр" },
] as const;

const ProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    redThreshold: { type: Number, required: true, min: 0, default: 3 },
    costPrice: { type: Number, min: 0, default: 0 }, // ШИНЭ: Барааны өртөг үнэ
    price: { type: Number, required: true, min: 0, default: 0 }, // Зарах үнэ
    promoCampaign: { type: String, default: "None" },
    promoDiscountPct: { type: Number, min: 0, max: 50, default: 0 },
    promoEndDate: { type: Date, default: null },
  },
  { timestamps: true }
);

const OrderSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    productName: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitCost: { type: Number, min: 0, default: 0 }, // ШИНЭ: Тухайн үеийн нэгж өртөг
    unitPrice: { type: Number, required: true, min: 0 },
    discountPct: { type: Number, min: 0, max: 50, default: 0 },
    loyaltyDiscountPct: { type: Number, min: 0, max: 100, default: 0 },
    taxPct: { type: Number, min: 0, max: 100, default: 0 },
    deliveryFee: { type: Number, min: 0, default: 0 },
    totalPrice: { type: Number, required: true, min: 0 },
    profit: { type: Number, default: 0 }, // ШИНЭ: Энэ захиалгаас олсон цэвэр ашиг
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, default: "", trim: true },
    deliveryAddress: { type: String, default: "", trim: true },
    channel: { type: String, default: "Facebook" },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "Төлбөр төлсөн",
    },
    orderedAt: { type: Date, default: () => new Date() },
    deliveredAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Product: Model<any> =
  mongoose.models.Product || mongoose.model("Product", ProductSchema);

export const Order: Model<any> =
  mongoose.models.Order || mongoose.model("Order", OrderSchema);
