import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Order, Product } from "@/lib/db-models";
import { logStockMovement } from "@/lib/logStockMovement";
import {
  LOYALTY_THRESHOLD,
  calculateOrderTotals,
  isPromoActive,
} from "@/lib/pricing";

export async function GET() {
  try {
    await connectDB();
    const orders = await Order.find()
      .sort({ orderedAt: -1, createdAt: -1 })
      .lean();
    return NextResponse.json(
      orders.map((o) => ({
        id: String(o._id),
        profit: o.profit ?? 0,
        productId: String(o.productId),
        productName: o.productName,
        quantity: o.quantity,
        unitPrice: o.unitPrice,
        discountPct: o.discountPct ?? 0,
        loyaltyDiscountPct: o.loyaltyDiscountPct ?? 0,
        taxPct: o.taxPct ?? 0,
        deliveryFee: o.deliveryFee ?? 0,
        totalPrice: o.totalPrice,
        customerName: o.customerName,
        customerPhone: o.customerPhone || "",
        deliveryAddress: o.deliveryAddress || "",
        channel: o.channel || "Facebook",
        status: o.status || "Төлбөр төлсөн",
        orderedAt: o.orderedAt || o.createdAt,
        deliveredAt: o.deliveredAt || null,
      }))
    );
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { error: "Захиалга татахад алдаа гарлаа" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();
    const {
      productId,
      quantity = 1,
      customerName,
      customerPhone = "",
      deliveryAddress = "",
      channel = "Facebook",
      taxPct = 0,
      deliveryFee = 0,
      status = "Төлбөр төлсөн",
    } = body;

    const cleanName = String(customerName || "").trim();
    if (!cleanName) {
      return NextResponse.json(
        { error: "Харилцагчийн нэрийг оруулна уу" },
        { status: 400 }
      );
    }

    const product = await Product.findById(productId);
    if (!product) {
      return NextResponse.json({ error: "Бараа олдсонгүй" }, { status: 404 });
    }

    const qty = Math.max(1, Number(quantity));
    if (product.stock < qty) {
      return NextResponse.json(
        { error: `Үлдэгдэл хүрэлцэхгүй байна (${product.stock} ш үлдсэн)` },
        { status: 400 }
      );
    }

    const prevOrders = await Order.find({
      customerName: new RegExp(
        `^${cleanName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        "i"
      ),
    }).lean();

    const prevSpent = prevOrders.reduce(
      (sum, o) => sum + Number(o.totalPrice || 0),
      0
    );
    const hasLoyalty = prevSpent >= LOYALTY_THRESHOLD;
    const promoActive = isPromoActive(
      product.promoCampaign,
      product.promoEndDate
    );

    const calc = calculateOrderTotals({
      unitPrice: Number(product.price || 0),
      quantity: qty,
      promoDiscountPct: Number(product.promoDiscountPct || 0),
      promoActive,
      hasLoyalty,
      taxPct: Number(taxPct || 0),
      deliveryFee: Number(deliveryFee || 0),
    });

    // Үлдэгдэл хасагдахаас өмнөх тоог хадгалах
    const previousStock = product.stock;

    product.stock = product.stock - qty;
    await product.save();

       // Цэвэр ашиг тооцоолох (Хүргэлтийн мөнгө бол жолоочийн зардал тул орлогоос хасаж тооцно)
    const unitCost = Number(product.costPrice || 0);
    const totalCost = unitCost * qty;
    const netRevenue = calc.totalPrice - calc.deliveryFee;
    const profit = Math.round(((calc.totalPrice - calc.deliveryFee) - (unitCost * qty)) * 100) / 100;

        // 1. Order.create-ийн ЯГ ДЭЭР нэмнэ:

    const now = new Date();
    const created = await Order.create({
      productId: product._id,
      productName: product.name,
      quantity: qty,
      unitCost: unitCost, // <-- НЭМЭХ
      unitPrice: calc.unitPrice,
      discountPct: calc.promoPct,
      loyaltyDiscountPct: calc.loyaltyPct,
      taxPct: Number(taxPct || 0),
      deliveryFee: calc.deliveryFee,
      totalPrice: calc.totalPrice,
      profit: profit,     // <-- НЭМЭХ
      customerName: cleanName,
      customerPhone: String(customerPhone || "").trim(),
      deliveryAddress: String(deliveryAddress || "").trim(),
      channel,
      status,
      orderedAt: now,
      deliveredAt: status === "Хүргэгдсэн" ? now : null,
    });



    // Захиалга амжилттай үүссэний дараа агуулахын хөдөлгөөний түүхэнд бүртгэх
    await logStockMovement({
      productId: product._id,
      productName: product.name,
      type: "OUT",
      quantity: qty,
      previousStock: previousStock,
      newStock: product.stock,
      reason: `Захиалга #${created._id.toString().slice(-5)} (${cleanName})`,
    });

    return NextResponse.json(
      {
        id: String(created._id),
        ...created.toObject(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Захиалга бүртгэхэд алдаа гарлаа" },
      { status: 500 }
    );
  }
}
