import mongoose, { Schema, Document, Model } from "mongoose";

export type OrderChannel = "Web" | "Facebook" | "Instagram" | "TikTok" | "Voice";
export type OrderStatus = "Pending" | "Confirmed" | "Delivered" | "Cancelled";

export interface IOrder extends Document {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  customerName: string;
  customerPhone?: string;
  channel: OrderChannel;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    productId: { type: String, required: true },
    productName: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    totalPrice: { type: Number, required: true, min: 0 },
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, trim: true, default: "" },
    channel: {
      type: String,
      enum: ["Web", "Facebook", "Instagram", "TikTok", "Voice"],
      default: "Web",
    },
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Delivered", "Cancelled"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

export const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);