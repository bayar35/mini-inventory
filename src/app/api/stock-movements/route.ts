import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb'; // Угалзан хаалттай болгож засав
import StockMovement from '@/models/StockMovement';

export async function GET() {
  try {
    await connectDB();
    
    // Хамгийн сүүлд хийгдсэн 50 хөдөлгөөнийг шинээс нь хуучин руу эрэмбэлж авах
    const movements = await StockMovement.find()
      .sort({ createdAt: -1 })
      .limit(50);

    return NextResponse.json(movements, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch stock movements:', error);
    return NextResponse.json(
      { error: 'Түүх татахад алдаа гарлаа' },
      { status: 500 }
    );
  }
}
