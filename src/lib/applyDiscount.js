// Shared percentage-off helper. See CONVENTIONS.md.

export function applyDiscount(basePrice, discountPercent) {
  const discountAmount = (basePrice * discountPercent) / 100;
  return basePrice - discountAmount;
}
