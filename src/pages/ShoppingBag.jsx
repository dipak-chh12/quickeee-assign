import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Minus,
  Plus,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import Layout from '../components/Layout';
import { useStore, computeBagTotals } from '../store/useStore';
import { PRODUCT_MAP } from '../data/products';
import { FREE_DELIVERY_THRESHOLD } from '../data/coupons';
import { formatINR } from '../utils/format';

export default function ShoppingBag() {
  const bag = useStore((s) => s.bag);
  const couponCode = useStore((s) => s.couponCode);
  const updateBagQty = useStore((s) => s.updateBagQty);
  const changeBagVariant = useStore((s) => s.changeBagVariant);
  const removeFromBag = useStore((s) => s.removeFromBag);
  const moveToWishlist = useStore((s) => s.moveToWishlist);
  const removeCoupon = useStore((s) => s.removeCoupon);

  const totals = computeBagTotals(bag, couponCode);

  return (
    <Layout hasStickyMobileBar={bag.length > 0}>
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-12 py-10 lg:py-14 flex flex-col gap-8">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-outline-variant pb-6">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              STEP 01 OF 03 · REVIEW
            </span>
            <h1 className="font-display text-headline-lg-mobile lg:text-headline-lg text-on-surface">
              Your bag.
            </h1>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-body text-label-lg text-on-surface hover:underline underline-offset-4"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Continue shopping</span>
          </Link>
        </div>

        {bag.length === 0 ? (
          /* Empty Bag State */
          <section className="py-10 sm:py-14 px-6 sm:px-10 bg-surface-container border border-outline-variant rounded grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="bg-surface-container-low rounded-sm overflow-hidden">
              <img
                src="/images/hero-collection.jpg"
                alt="SILQ OBJECTS Everyday Collection"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
            <div className="flex flex-col items-start gap-4">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                EMPTY BAG
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
                Your bag is waiting.
              </h2>
              <p className="font-body text-body-md text-on-surface-variant max-w-prose">
                Explore our everyday collection of architectural lamps, wireless docks, and
                precision-machined carry essentials.
              </p>
              <Link
                to="/"
                className="mt-2 inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-primary text-on-primary font-body text-label-lg hover:bg-near-black/90 transition-colors duration-state-change"
              >
                <span>Continue shopping</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        ) : (
          /* Populated Bag Layout */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left: Delivery Bar & Items */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              {/* Free Delivery Progress Bar */}
              <div className="bg-surface-container border border-outline-variant rounded p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Truck className="w-5 h-5 text-on-surface shrink-0" aria-hidden="true" />
                    <p className="font-body text-body-md text-on-surface font-medium">
                      {totals.deliveryFee === 0
                        ? totals.coupon?.freeShip && totals.subtotal < FREE_DELIVERY_THRESHOLD
                          ? 'Free delivery unlocked with FREESHIP.'
                          : 'Free delivery unlocked on this order.'
                        : `Add ${formatINR(totals.remainingForFreeDelivery)} more for free delivery.`}
                    </p>
                  </div>
                  <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                    {totals.freeDeliveryProgress}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-surface-container-low rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent transition-all duration-surface-enter"
                    style={{
                      width: `${
                        totals.deliveryFee === 0 ? 100 : totals.freeDeliveryProgress
                      }%`,
                    }}
                  />
                </div>
              </div>

              {/* Bag Items List */}
              <div className="flex flex-col gap-4">
                {bag.map((item) => {
                  const product = PRODUCT_MAP[item.id];
                  if (!product) return null;
                  const itemTotal = product.price * item.qty;
                  const itemMrp = product.mrp * item.qty;

                  return (
                    <article
                      key={`${item.id}-${item.variant}`}
                      className="bg-surface-container border border-outline-variant rounded p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center justify-between"
                    >
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-sm bg-surface-container-low shrink-0"
                        />
                        <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                          <span className="font-label text-[11px] text-on-surface-variant uppercase">
                            {product.category}
                          </span>
                          <h3 className="font-headline text-title-md text-on-surface">
                            {product.name}
                          </h3>
                          <div className="flex items-center gap-2">
                            <label
                              htmlFor={`variant-${item.id}-${item.variant}`}
                              className="sr-only"
                            >
                              Select variant for {product.name}
                            </label>
                            <select
                              id={`variant-${item.id}-${item.variant}`}
                              value={item.variant}
                              onChange={(e) =>
                                changeBagVariant(item.id, item.variant, e.target.value)
                              }
                              className="bg-surface-container-low border border-outline-variant rounded px-2.5 py-1 font-body text-body-sm text-on-surface focus:border-primary focus:ring-0"
                            >
                              {product.variants.map((v) => (
                                <option key={v} value={v}>
                                  {v}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="flex items-baseline gap-2 pt-1">
                            <span className="font-headline text-title-md text-on-surface tabular-nums">
                              {formatINR(itemTotal)}
                            </span>
                            <span className="font-body text-body-sm text-on-surface-variant line-through tabular-nums">
                              {formatINR(itemMrp)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-outline-variant">
                        {/* Quantity Stepper */}
                        <div className="inline-flex items-center border border-outline-variant rounded-full bg-surface-container-low">
                          <button
                            type="button"
                            onClick={() => updateBagQty(item.id, item.variant, -1)}
                            aria-label={`Decrease quantity of ${product.name}`}
                            className="w-9 h-9 flex items-center justify-center text-on-surface hover:bg-surface-container-high rounded-l-full transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="px-3 font-label text-label-md text-on-surface tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateBagQty(item.id, item.variant, 1)}
                            aria-label={`Increase quantity of ${product.name}`}
                            className="w-9 h-9 flex items-center justify-center text-on-surface hover:bg-surface-container-high rounded-r-full transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => moveToWishlist(item.id, item.variant)}
                            aria-label={`Move ${product.name} to wishlist`}
                            title="Move to wishlist"
                            className="inline-flex items-center gap-1 px-2.5 h-9 rounded-full border border-outline-variant font-label text-[11px] uppercase text-on-surface-variant hover:border-primary hover:text-on-surface transition-colors"
                          >
                            <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                            <span className="hidden sm:inline">Save</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => removeFromBag(item.id, item.variant)}
                            aria-label={`Remove ${product.name}`}
                            className="inline-flex items-center gap-1 px-2.5 h-9 rounded-full border border-outline-variant font-label text-[11px] uppercase text-on-surface-variant hover:text-error hover:border-error transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span className="sm:hidden">Remove</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Right: Sticky Order Summary */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col gap-4">
              <div className="bg-surface-container border border-outline-variant rounded p-6 flex flex-col gap-5">
                <div className="flex items-center justify-between border-b border-outline-variant pb-4">
                  <h2 className="font-headline text-title-lg text-on-surface">
                    Order summary
                  </h2>
                  <span className="font-label text-label-sm text-on-surface-variant uppercase tabular-nums">
                    {totals.totalQty} {totals.totalQty === 1 ? 'ITEM' : 'ITEMS'}
                  </span>
                </div>

                {/* Coupon Box */}
                <div className="bg-surface-container-low border border-outline-variant rounded p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-on-surface uppercase">
                      Offers &amp; Coupons
                    </span>
                    <Link
                      to="/coupons"
                      className="font-body text-body-sm text-on-surface font-semibold underline underline-offset-4 hover:text-on-surface-variant"
                    >
                      Browse available offers
                    </Link>
                  </div>

                  {totals.coupon ? (
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-sm bg-accent text-on-accent font-label text-label-sm uppercase">
                          {totals.coupon.code}
                        </span>
                        <span className="font-body text-body-sm text-on-surface">
                          {totals.coupon.freeShip
                            ? 'Free delivery applied'
                            : `-${formatINR(totals.couponDiscount)} saved`}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={removeCoupon}
                        className="font-label text-label-sm text-error hover:underline uppercase"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Save up to ₹300 with an eligible offer.
                    </p>
                  )}
                </div>

                {/* Price Breakdown */}
                <dl className="flex flex-col gap-3 text-body-md">
                  <div className="flex items-center justify-between">
                    <dt className="text-on-surface-variant">Total MRP</dt>
                    <dd className="text-on-surface tabular-nums">
                      {formatINR(totals.totalMrp)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-on-surface-variant">Product discount</dt>
                    <dd className="text-success tabular-nums font-medium">
                      -{formatINR(totals.productDiscount)}
                    </dd>
                  </div>
                  {totals.couponDiscount > 0 && (
                    <div className="flex items-center justify-between">
                      <dt className="text-on-surface-variant">Coupon discount</dt>
                      <dd className="text-success tabular-nums font-medium">
                        -{formatINR(totals.couponDiscount)}
                      </dd>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <dt className="text-on-surface-variant">Delivery fee</dt>
                    <dd className="text-on-surface tabular-nums">
                      {totals.deliveryFee === 0 ? 'FREE' : formatINR(totals.deliveryFee)}
                    </dd>
                  </div>
                  <div className="border-t border-outline-variant pt-4 flex items-baseline justify-between">
                    <dt className="font-headline text-title-md text-on-surface">
                      Total payable
                    </dt>
                    <dd className="font-headline text-headline-md text-on-surface tabular-nums">
                      {formatINR(totals.payable)}
                    </dd>
                  </div>
                </dl>

                {/* Savings Highlight */}
                {totals.totalSavings > 0 && (
                  <div className="bg-accent-soft border border-accent rounded px-4 py-2.5 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-on-accent-soft shrink-0" aria-hidden="true" />
                    <p className="font-body text-body-sm text-on-accent-soft font-semibold tabular-nums">
                      You&apos;re saving {formatINR(totals.totalSavings)} on this order.
                    </p>
                  </div>
                )}

                {/* Desktop CTA */}
                <Link
                  to="/checkout"
                  className="hidden lg:inline-flex items-center justify-center gap-2 w-full bg-primary text-on-primary px-6 py-3.5 rounded-full hover:bg-near-black/90 transition-colors duration-state-change"
                >
                  <span className="font-body text-label-lg tabular-nums">
                    Continue to checkout — {formatINR(totals.payable)}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </div>
        )}
      </main>

      {/* Mobile Sticky Bottom Checkout Bar */}
      {bag.length > 0 && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface-container border-t border-outline-variant px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              TOTAL
            </span>
            <span className="font-headline text-title-lg text-on-surface tabular-nums">
              {formatINR(totals.payable)}
            </span>
          </div>
          <Link
            to="/checkout"
            className="flex-1 inline-flex items-center justify-center gap-2 bg-primary text-on-primary px-5 py-3 rounded-full font-body text-label-lg tabular-nums"
          >
            <span>Continue to checkout — {formatINR(totals.payable)}</span>
          </Link>
        </div>
      )}
    </Layout>
  );
}
