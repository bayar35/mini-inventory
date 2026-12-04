import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Product } from "@/lib/db-models";
import { logStockMovement } from "@/lib/logStockMovement";

const INITIAL_PRODUCTS = [
  { name: "Hydraulic Pump X200", category: "Parts", stock: 12, costPrice: 300, price: 450 },
  { name: "Excavator Filter Kit", category: "Parts", stock: 0, costPrice: 50, price: 85 },
  { name: "Torque Wrench Set", category: "Tools", stock: 7, costPrice: 120, price: 190 },
  { name: "Portable Air Compressor", category: "Equipment", stock: 3, costPrice: 450, price: 620 },
];

export async function GET() {
  try {
    await connectDB();
    let products = await Product.find().sort({ createdAt: -1 }).lean();

    if (products.length === 0) {
      await Product.insertMany(INITIAL_PRODUCTS);
      products = await Product.find().sort({ createdAt: -1 }).lean();
    }

    return NextResponse.json(
      products.map((p: any) => ({
        id: String(p._id),
        name: p.name,
        category: p.category,
        stock: p.stock,
        redThreshold: p.redThreshold ?? 3,
        costPrice: p.costPrice ?? 0,
        price: p.price,
        promoCampaign: p.promoCampaign ?? "None",
        promoDiscountPct: p.promoDiscountPct ?? 0,
        promoEndDate: p.promoEndDate ?? null,
      }))
    );
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: "Барааны жагсаалт татахад алдаа гарлаа" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();

    if (!body.name || !body.category) {
      return NextResponse.json(
        { error: "Барааны нэр болон ангилал шаардлагатай" },
        { status: 400 }
      );
    }

    const created = await Product.create({
      name: String(body.name).trim(),
      category: String(body.category).trim(),
      stock: Number(body.stock ?? 0),
      costPrice: Number(body.costPrice ?? 0),
      price: Number(body.price ?? 0),
    });

    // Агуулахын хөдөлгөөний түүхэнд бүртгэх
    if (created.stock > 0) {
      await logStockMovement({
        productId: created._id,
        productName: created.name,
        type: "IN",
        quantity: created.stock,
        previousStock: 0,
        newStock: created.stock,
        reason: "Шинэ бараа орлогодов",
      });
    }

    return NextResponse.json(
      {
        id: String(created._id),
        name: created.name,
        category: created.category,
        stock: created.stock,
        costPrice: created.costPrice ?? 0,
        price: created.price,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json(
      { error: "Шинэ бараа нэмэхэд алдаа гарлаа" },
      { status: 500 }
    );
  }
}
