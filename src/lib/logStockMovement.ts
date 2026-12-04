import StockMovement from '@/models/StockMovement';
import mongoose from 'mongoose';

interface LogParams {
  productId: string | mongoose.Types.ObjectId;
  productName: string;
  type: 'IN' | 'OUT' | 'ADJUSTMENT';
  quantity: number;
  previousStock: number;
  newStock: number;
  reason?: string;
}

export async function logStockMovement(params: LogParams) {
  try {
    await StockMovement.create(params);
  } catch (error) {
    // Түүх бичихэд алдаа гарсан ч үндсэн захиалгыг гацаахгүйн тулд try/catch ашиглав
    console.error('Stock movement log error:', error);
  }
}
