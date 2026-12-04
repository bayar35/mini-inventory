export const LOYALTY_THRESHOLD = 500_000;
export const LOYALTY_DISCOUNT_PCT = 2;

export function isPromoActive(
  promoCampaign?: string,
  promoEndDate?: string | Date | null
) {
  if (!promoCampaign || promoCampaign === "None") return false;
  if (!promoEndDate) return true;
  return new Date(promoEndDate).getTime() >= Date.now();
}

export function calculateOrderTotals(params: {
  unitPrice: number;
  quantity: number;
  promoDiscountPct?: number;
  promoActive?: boolean;
  hasLoyalty?: boolean;
  taxPct?: number;
  deliveryFee?: number;
}) {
  const unitPrice = Math.max(0, Number(params.unitPrice || 0));
  const quantity = Math.max(1, Number(params.quantity || 1));
  const gross = unitPrice * quantity;

  const promoPct = params.promoActive
    ? Math.min(50, Math.max(0, Number(params.promoDiscountPct || 0)))
    : 0;
  const loyaltyPct = params.hasLoyalty ? LOYALTY_DISCOUNT_PCT : 0;

  const totalDiscountPct = Math.min(80, promoPct + loyaltyPct);
  const afterDiscount = gross * (1 - totalDiscountPct / 100);

  const taxPct = Math.max(0, Number(params.taxPct || 0));
  const taxAmount = afterDiscount * (taxPct / 100);

  const deliveryFee = Math.max(0, Number(params.deliveryFee || 0));
  const totalPrice = Number(
    (afterDiscount + taxAmount + deliveryFee).toFixed(2)
  );

  return {
    unitPrice,
    gross,
    promoPct,
    loyaltyPct,
    totalDiscountPct,
    afterDiscount: Number(afterDiscount.toFixed(2)),
    taxAmount: Number(taxAmount.toFixed(2)),
    deliveryFee,
    totalPrice,
  };
}