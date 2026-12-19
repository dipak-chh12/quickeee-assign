/**
 * Formats a numeric rupee amount in Indian numbering format (e.g., ₹1,299, ₹12,499).
 */
export function formatINR(amount) {
  const num = Number.isFinite(amount) ? Math.round(amount) : 0;
  return '₹' + num.toLocaleString('en-IN');
}

/**
 * Computes discount percentage rounded to the nearest integer.
 */
export function getDiscountPercent(price, mrp) {
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

/**
 * Calculates estimated delivery date (4 days from today) in readable format.
 */
export function getEstimatedDeliveryDate() {
  const d = new Date();
  d.setDate(d.getDate() + 4);
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Detects Indian card network from raw digit string.
 */
export function detectCardNetwork(rawDigits) {
  if (!rawDigits) return 'CARD';
  if (rawDigits.startsWith('4')) return 'VISA';
  if (/^(5[1-5]|2[2-7])/.test(rawDigits)) return 'MASTERCARD';
  if (/^(60|65|81|82|508)/.test(rawDigits) || rawDigits.startsWith('6')) return 'RUPAY';
  return 'CARD';
}
