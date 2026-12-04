import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Product } from "@/lib/db-models";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await context.params;
    const body = await req.json();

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