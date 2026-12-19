export const FREE_DELIVERY_THRESHOLD = 999;
export const STANDARD_DELIVERY_FEE = 49;

export const COUPONS = [
  {
    code: 'FIRST200',
    title: '₹200 OFF',
    subtitle: 'First purchase offer',
    description: 'Flat ₹200 off on orders of ₹999 or more.',
    minOrder: 999,
    expiry: 'Valid till 31 Dec 2026',
    type: 'flat',
    terms:
      'Valid on your first SILQ OBJECTS order of ₹999 or more. Only one coupon can be active per order.',
    calcDiscount: () => 200,
    freeShip: false,
  },
  {
    code: 'SILQ15',
    title: '15% OFF, up to ₹300',
    subtitle: 'Minimum order ₹1,499',
    description: 'Get 15% instant discount capped at ₹300.',
    minOrder: 1499,
    expiry: 'Valid till 31 Dec 2026',
    type: 'percentage',
    terms:
      'Get 15% instant discount up to ₹300 on orders of ₹1,499 and above across all categories.',
    calcDiscount: (subtotal) => Math.min(300, Math.round(subtotal * 0.15)),
    freeShip: false,
  },
  {
    code: 'EVERYDAY10',
    title: '10% OFF',
    subtitle: 'Minimum order ₹799',
    description: 'Save 10% across Desk Essentials, EDC, and Tech.',
    minOrder: 799,
    expiry: 'Valid till 31 Dec 2026',
    type: 'percentage',
    terms:
      'Flat 10% off on orders of ₹799 or more. Applicable once per customer per checkout.',
    calcDiscount: (subtotal) => Math.round(subtotal * 0.1),
    freeShip: false,
  },
  {
    code: 'EXTRA300',
    title: '₹300 OFF',
    subtitle: 'Minimum order ₹1,999',
    description: 'Maximum flat savings on larger studio orders.',
    minOrder: 1999,
    expiry: 'Valid till 31 Dec 2026',
    type: 'flat',
    terms:
      'Flat ₹300 off on orders above ₹1,999. Applicable on Desk Essentials, Everyday Carry, and Tech.',
    calcDiscount: () => 300,
    freeShip: false,
  },
  {
    code: 'FREESHIP',
    title: 'Free delivery',
    subtitle: 'Minimum order ₹499',
    description: 'Waives the ₹49 shipping fee on orders ₹499–₹998.',
    minOrder: 499,
    expiry: 'Valid till 31 Dec 2026',
    type: 'shipping',
    terms:
      'Waives the ₹49 standard delivery fee on orders between ₹499 and ₹998. Orders ₹999+ already ship free.',
    calcDiscount: () => 0,
    freeShip: true,
  },
];

export function findCouponByCode(code) {
  if (!code) return null;
  const normalized = code.trim().toUpperCase();
  return COUPONS.find((c) => c.code === normalized) || null;
}

/**
 * Computes effective rupee savings of a coupon for a given bag subtotal,
 * used both for totals and determining the "BEST OFFER" highlight.
 */
export function getCouponSavings(coupon, subtotal) {
  if (!coupon || subtotal < coupon.minOrder) return 0;
  if (coupon.freeShip) {
    return subtotal < FREE_DELIVERY_THRESHOLD ? STANDARD_DELIVERY_FEE : 0;
  }
  return coupon.calcDiscount(subtotal);
}
