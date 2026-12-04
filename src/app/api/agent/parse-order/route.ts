import { NextResponse } from "next/server";
import { connectDB } from "../../../../lib/mongodb";
import { Product } from "../../../../lib/db-models";

const LOW_STOCK_THRESHOLD = 3;

async function parseWithOpenRouter(
  prompt: string,
  productList: { id: string; name: string; stock: number; price: number }[]
) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return null;

  const model = process.env.OPENROUTER_MODEL || "openrouter/free";

  const systemInstruction = `Чи бол агуулах болон захиалгын AI туслах.
Хэрэглэгчийн монгол эсвэл англи хэлээр бичсэн захиалгын текстээс дараах мэдээллийг ялгаж ЗӨВХӨН цэвэр JSON буцаа.
Барааны жагсаалт: ${JSON.stringify(
    productList.map((p) => ({ id: p.id, name: p.name }))
  )}

Буцаах JSON бүтэц:
{
  "productId": "тохирох барааны id эсвэл null",
  "quantity": тоо_ширхэг_бүхэл_тоо,
  "customerName": "харилцагчийн нэр эсвэл 'Шинэ харилцагч'",
  "channel": "Facebook | Instagram | Phone | Web зэргээс тохирох суваг эсвэл 'Facebook'"
}`;

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:3000",
      "X-Title": "Mini Inventory AI Agent",
    },
    body: JSON.stringify({
      model,
      temperature: 0.1,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemInstruction },
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!res.ok) return null;

  const data = await res.json();
  const rawContent = data?.choices?.[0]?.message?.content;
  if (!rawContent || typeof rawContent !== "string") return null;

  // Зарим загвар ```json ... ``` хаалттай буцааж болзошгүй тул цэвэрлэнэ
  const cleaned = rawContent
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  return JSON.parse(cleaned);
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const { prompt, channel = "Facebook" } = await req.json();

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return NextResponse.json(
        { error: "Захиалгын текстийг оруулна уу" },
        { status: 400 }
      );
    }

    const products = await Product.find().lean();
    const formattedProducts = products.map((p) => ({
      id: String(p._id),
      name: String(p.name),
      stock: Number(p.stock || 0),
      price: Number(p.price || 0),
    }));

    // 1. Үлдэгдэл бага эсвэл дууссан бараанууд
    const lowStockItems = formattedProducts.filter(
      (p) => p.stock <= LOW_STOCK_THRESHOLD
    );

    // 2. OpenRouter LLM-ээр таних
    let aiParsed = null;
    let parserMode = "Regex (Fallback)";
    try {
      aiParsed = await parseWithOpenRouter(prompt, formattedProducts);
      if (aiParsed) {
        parserMode = "OpenRouter AI";
      }
    } catch {
      aiParsed = null;
    }

    let matchedProduct = aiParsed?.productId
      ? formattedProducts.find((p) => p.id === String(aiParsed.productId))
      : undefined;

    let quantity = aiParsed?.quantity
      ? Math.max(1, Number(aiParsed.quantity))
      : 1;

    let customerName = aiParsed?.customerName
      ? String(aiParsed.customerName).trim()
      : "Шинэ харилцагч";

    const detectedChannel = aiParsed?.channel || channel;

    // 3. Fallback (түлхүүр байхгүй эсвэл LLM барааг таниагүй үед)
    if (!matchedProduct) {
      const lowerPrompt = prompt.toLowerCase();
      matchedProduct = formattedProducts.find((p) =>
        lowerPrompt.includes(p.name.toLowerCase())
      );

      const qtyMatch = prompt.match(/(?:\b|×|x)?(\d+)\s*(?:ш|ширхэг|pcs)?/i);
      if (qtyMatch) quantity = Math.max(1, Number(qtyMatch[1]));

      const explicitCustomerMatch = prompt.match(
        /(?:харилцагч|хэрэглэгч|нэр)\s*[:\-]?\s*([А-Яа-яӨөҮүЁёA-Za-z0-9_ ]{2,30})/i
      );
      const leadingNameMatch = prompt.match(
        /^\s*([А-Яа-яӨөҮүЁёA-Za-z]{2,20})\s+\d/
      );

      if (explicitCustomerMatch) {
        customerName = explicitCustomerMatch[1].trim();
      } else if (leadingNameMatch) {
        customerName = leadingNameMatch[1].trim();
      }
    }

    if (!matchedProduct) {
      return NextResponse.json(
        {
          error: "Текстээс тохирох бараа олдсонгүй",
          availableProducts: formattedProducts.map((p) => p.name),
          lowStockItems,
        },
        { status: 404 }
      );
    }

    const totalPrice = matchedProduct.price * quantity;
    const enoughStock = matchedProduct.stock >= quantity;
    const remainingAfterOrder = matchedProduct.stock - quantity;

    const alerts: string[] = [];
    if (!enoughStock) {
      alerts.push(
        `Үлдэгдэл хүрэлцэхгүй: "${matchedProduct.name}" дээр одоо ${matchedProduct.stock} ш байна.`
      );
    } else if (remainingAfterOrder <= LOW_STOCK_THRESHOLD) {
      alerts.push(
        `Анхаар: Энэ захиалгын дараа "${matchedProduct.name}" ${remainingAfterOrder} ш үлдэж багасна.`
      );
    }

    if (lowStockItems.length > 0) {
      const lowSummary = lowStockItems
        .map((i) => `${i.name} (${i.stock === 0 ? "Дууссан" : `${i.stock} ш`})`)
        .join(", ");
      alerts.push(`Бага үлдэгдэлтэй бараа: ${lowSummary}`);
    }

    return NextResponse.json({
      parserMode,
      agentSummary: enoughStock
        ? `[${parserMode}] Танилаа: "${matchedProduct.name}" × ${quantity} ш (${customerName}) — нийт $${totalPrice}.`
        : `[${parserMode}] Анхаар: "${matchedProduct.name}" үлдэгдэл (${matchedProduct.stock} ш) хүрэлцэхгүй байна.`,
      alerts,
      lowStockItems,
      draftOrder: {
        productId: matchedProduct.id,
        productName: matchedProduct.name,
        availableStock: matchedProduct.stock,
        quantity,
        unitPrice: matchedProduct.price,
        totalPrice,
        customerName,
        channel: detectedChannel,
        canFulfill: enoughStock,
      },
    });
  } catch (error) {
    console.error("POST /api/agent/parse-order error:", error);
    return NextResponse.json(
      { error: "OpenRouter агент хүсэлтийг боловсруулахад алдаа гарлаа" },
      { status: 500 }
    );
  }
}