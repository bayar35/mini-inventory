import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Product } from "@/lib/db-models";
import { logStockMovement } from "@/lib/logStockMovement";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await context.params;
    const body = await req.json();

    // 1. Хэрэв "+ Орлого" (addStock) товчоор үлдэгдэл нэмж байгаа бол:
    if (typeof body.addStock === "number" && body.addStock > 0) {
      const product = await Product.findById(id);
      if (!product) {
        return NextResponse.json({ error: "Бараа олдсонгүй" }, { status: 404 });
      }

      const addQty = Math.floor(Number(body.addStock));
      const previousStock = product.stock;
      product.stock = previousStock + addQty;
      await product.save();

      // Агуулахын хөдөлгөөний түүхэнд "+ Орлого" гэж бүртгэх
      await logStockMovement({
        productId: product._id,
        productName: product.name,
        type: "IN",
        quantity: addQty,
        previousStock,
        newStock: product.stock,
        reason: "Агуулахад нэмж орлогодов",
      });

      return NextResponse.json({
        id: String(product._id),
        ...product.toObject(),
      });
    }

    // 2. Бусад тохиргоо (Улаан босго, урамшуулал гэх мэт) шинэчлэх:
    const updateFields: Record<string, unknown> = {};

    if (typeof body.stock === "number") {
      updateFields.stock = Math.max(0, Number(body.stock));
    }
    if (typeof body.redThreshold === "number") {
      updateFields.redThreshold = Math.max(0, Number(body.redThreshold));
    }
    if (typeof body.price === "number") {
      updateFields.price = Math.max(0, Number(body.price));
    }
    if (typeof body.promoCampaign === "string") {
      updateFields.promoCampaign = body.promoCampaign;
    }
    if (typeof body.promoDiscountPct === "number") {
      updateFields.promoDiscountPct = Math.min(
        50,
        Math.max(0, Number(body.promoDiscountPct))
      );
    }
    if (body.promoEndDate !== undefined) {
      updateFields.promoEndDate = body.promoEndDate
        ? new Date(body.promoEndDate)
        : null;
    }

    const updated = await Product.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Бараа олдсонгүй" }, { status: 404 });
    }

    return NextResponse.json({
      id: String(updated._id),
      ...updated,
    });
  } catch (error) {
    console.error("PATCH /api/products/[id] error:", error);
    return NextResponse.json(
      { error: "Барааны тохиргоо шинэчлэхэд алдаа гарлаа" },
      { status: 500 }
    );
  }
}
