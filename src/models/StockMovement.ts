import mongoose, { Schema, Document } from 'mongoose';

export interface IStockMovement extends Document {
  productId: mongoose.Types.ObjectId;
  productName: string;
  type: 'IN' | 'OUT' | 'ADJUSTMENT'; // IN: Орлого, OUT: Зарлага, ADJUSTMENT: Тооллогын зөрүү
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: string;
  createdAt: Date;
}

const StockMovementSchema = new Schema<IStockMovement>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String, required: true },
    type: { type: String, enum: ['IN', 'OUT', 'ADJUSTMENT'], required: true },
    quantity: { type: Number, required: true },
    previousStock: { type: Number, required: true },
    newStock: { type: Number, required: true },
    reason: { type: String, default: 'Захиалга / Системийн хөдөлгөөн' },
  },
  { timestamps: true }
);

// Next.js дээр hot-reload хийхэд модель давхардаж алдаа гарахаас сэргийлэх
export default mongoose.models.StockMovement ||
  mongoose.model<IStockMovement>('StockMovement', StockMovementSchema);
