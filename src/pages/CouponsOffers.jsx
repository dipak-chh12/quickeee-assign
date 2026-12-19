import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Copy } from 'lucide-react';
import Layout from '../components/Layout';
import { useStore, computeBagTotals } from '../store/useStore';
import { COUPONS, getCouponSavings } from '../data/coupons';
import { formatINR } from '../utils/format';

export default function CouponsOffers() {
  const navigate = useNavigate();
  const bag = useStore((s) => s.bag);
  const couponCode = useStore((s) => s.couponCode);
  const applyCoupon = useStore((s) => s.applyCoupon);
  const showToast = useStore((s) => s.showToast);

  const [manualInput, setManualInput] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);

  const totals = computeBagTotals(bag, couponCode);
  const subtotal = totals.subtotal;

  const available = COUPONS.filter((c) => subtotal >= c.minOrder);
  const unavailable = COUPONS.filter((c) => subtotal < c.minOrder);

  // Determine the best eligible offer by rupee savings
  let bestCode = null;
  let maxSavings = 0;
  for (const offer of available) {
    const savings = getCouponSavings(offer, subtotal);
    if (savings > maxSavings) {
      maxSavings = savings;
      bestCode = offer.code;
    }
  }

  function handleApply(code) {
    const res = applyCoupon(code);
    if (res.ok) {
      navigate('/bag');
    } else {
      setFeedback({ ok: false, text: res.error });
    }
  }

  function handleManualSubmit(e) {
    e.preventDefault();
    const trimmed = manualInput.trim().toUpperCase();
    if (!trimmed) {
      setFeedback({ ok: false, text: 'Please enter a coupon code.' });
      return;
    }
    const found = COUPONS.find((c) => c.code === trimmed);
    if (!found) {
      setFeedback({
        ok: false,
        text: `Invalid code "${trimmed}". Try FIRST200, SILQ15, EVERYDAY10, EXTRA300, or FREESHIP.`,
      });
      return;
    }
    const res = applyCoupon(found.code);
    if (!res.ok) {
      setFeedback({ ok: false, text: res.error });
      return;
    }
    setFeedback({ ok: true, text: `${found.code} applied! Returning to your bag...` });
    setTimeout(() => navigate('/bag'), 450);
  }

  function handleCopy(code) {
    try {
      navigator.clipboard?.writeText(code);
    } catch {
      // ignore clipboard errors
    }
    setCopiedCode(code);
    showToast(`Copied ${code} to clipboard.`);
    setTimeout(() => setCopiedCode(null), 1800);
  }

  return (
    <Layout>
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-12 py-10 lg:py-14 flex flex-col gap-10">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-outline-variant pb-6">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              OFFERS &amp; PRIVILEGES
            </span>
            <h1 className="font-display text-headline-lg-mobile lg:text-headline-lg text-on-surface">
              A little something extra.
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant">
              The best things come with better deals.
            </p>
          </div>

          <Link
            to="/bag"
            className="inline-flex items-center gap-1.5 font-body text-label-lg text-on-surface hover:underline underline-offset-4"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>
              Back to bag (<span className="tabular-nums">{formatINR(subtotal)}</span>)
            </span>
          </Link>
        </div>

        {/* Manual Coupon Entry */}
        <section className="bg-surface-container border border-outline-variant rounded p-6 max-w-2xl flex flex-col gap-3">
          <label
            htmlFor="manual-coupon-input"
            className="font-label text-label-md text-on-surface uppercase"
          >
            Have a coupon code?
          </label>
          <form onSubmit={handleManualSubmit} className="flex flex-col sm:flex-row gap-3">
            <input
              id="manual-coupon-input"
              type="text"
              value={manualInput}
              onChange={(e) => {
                setManualInput(e.target.value);
                if (feedback) setFeedback(null);
              }}
              placeholder="Enter code (e.g. EXTRA300)"
              className="flex-1 bg-surface-container-low border border-outline rounded px-4 py-2.5 font-label text-label-md uppercase text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
            />
            <button
              type="submit"
              className="px-7 py-2.5 rounded-full bg-primary text-on-primary font-body text-label-lg hover:bg-near-black/90 transition-colors duration-state-change"
            >
              Apply
            </button>
          </form>
          {feedback && (
            <p
              role="alert"
              className={`font-body text-body-sm ${
                feedback.ok ? 'text-success font-medium' : 'text-error'
              }`}
            >
              {feedback.text}
            </p>
          )}
        </section>

        {/* AVAILABLE FOR YOU */}
        <section className="flex flex-col gap-5">
          <div className="flex items-center justify-between border-b border-outline-variant pb-3">
            <h2 className="font-label text-label-md text-on-surface uppercase tracking-wider">
              AVAILABLE FOR YOU
            </h2>
            <span className="font-label text-label-sm text-on-surface-variant uppercase tabular-nums">
              {available.length} {available.length === 1 ? 'OFFER' : 'OFFERS'}
            </span>
          </div>

          {available.length === 0 ? (
            <div className="bg-surface-container border border-outline-variant rounded p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="font-body text-body-md text-on-surface-variant">
                {subtotal === 0
                  ? 'Your bag is currently empty. Add objects starting at ₹499 to unlock offers.'
                  : `Add ${formatINR(499 - subtotal)} more to unlock your first offer.`}
              </p>
              <Link
                to="/"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-primary text-on-primary font-body text-label-lg shrink-0"
              >
                Browse catalogue
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {available.map((offer) => {
                const isBest = offer.code === bestCode;
                const isApplied = offer.code === couponCode;
                const isCopied = copiedCode === offer.code;
                const savings = getCouponSavings(offer, subtotal);

                return (
                  <article
                    key={offer.code}
                    className={`bg-surface-container border rounded p-5 flex flex-col justify-between gap-4 ${
                      isBest ? 'border-primary' : 'border-outline-variant'
                    }`}
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-sm bg-surface-container-low border border-outline-variant font-label text-label-md text-on-surface uppercase">
                            {offer.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(offer.code)}
                            aria-label={`Copy ${offer.code}`}
                            className="inline-flex items-center gap-1 font-label text-label-sm text-on-surface-variant hover:text-on-surface uppercase"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-success" aria-hidden="true" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>

                        {isBest && (
                          <span className="px-2 py-0.5 rounded-sm bg-accent text-on-accent font-label text-label-sm uppercase">
                            BEST OFFER
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="font-headline text-headline-md text-on-surface">
                          {offer.title}
                        </h3>
                        <p className="font-body text-body-md text-on-surface-variant">
                          {offer.subtitle} · {offer.expiry}
                        </p>
                        {savings > 0 && (
                          <p className="font-body text-body-sm text-success font-medium mt-1 tabular-nums">
                            Saves {formatINR(savings)} on your current bag
                          </p>
                        )}
                      </div>

                      <details className="text-body-sm text-on-surface-variant border-t border-outline-variant pt-2.5">
                        <summary className="cursor-pointer font-label text-label-sm uppercase text-on-surface-variant hover:text-on-surface select-none">
                          Offer terms
                        </summary>
                        <p className="pt-2 font-body text-body-sm text-on-surface-variant">
                          {offer.terms}
                        </p>
                      </details>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleApply(offer.code)}
                      className={`w-full py-2.5 px-5 rounded-full font-body text-label-lg transition-colors duration-state-change ${
                        isApplied
                          ? 'bg-accent text-on-accent'
                          : 'bg-primary text-on-primary hover:bg-near-black/90'
                      }`}
                    >
                      {isApplied ? 'Applied · Return to bag' : 'Apply Coupon'}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* NOT QUITE THERE */}
        {unavailable.length > 0 && (
          <section className="flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h2 className="font-label text-label-md text-on-surface-variant uppercase tracking-wider">
                NOT QUITE THERE
              </h2>
              <span className="font-label text-label-sm text-on-surface-variant uppercase tabular-nums">
                {unavailable.length} {unavailable.length === 1 ? 'OFFER' : 'OFFERS'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {unavailable.map((offer) => {
                const diff = Math.max(0, offer.minOrder - subtotal);
                return (
                  <article
                    key={offer.code}
                    className="bg-surface-container-low border border-outline-variant rounded p-5 flex flex-col justify-between gap-4 opacity-90"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-sm bg-surface-container border border-outline-variant font-label text-label-md text-on-surface-variant uppercase">
                          {offer.code}
                        </span>
                        <span className="font-label text-label-sm text-on-surface-variant uppercase">
                          LOCKED
                        </span>
                      </div>

                      <div>
                        <h3 className="font-headline text-title-lg text-on-surface">
                          {offer.title}
                        </h3>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {offer.subtitle} · {offer.expiry}
                        </p>
                        <p className="font-body text-body-sm text-error font-medium mt-1.5 tabular-nums">
                          Add {formatINR(diff)} more to unlock this offer.
                        </p>
                      </div>

                      <details className="text-body-sm text-on-surface-variant border-t border-outline-variant pt-2.5">
                        <summary className="cursor-pointer font-label text-label-sm uppercase text-on-surface-variant select-none">
                          Offer terms
                        </summary>
                        <p className="pt-2 font-body text-body-sm text-on-surface-variant">
                          {offer.terms}
                        </p>
                      </details>
                    </div>

                    <Link
                      to="/"
                      className="w-full text-center py-2.5 px-5 rounded-full border border-outline text-on-surface font-body text-label-lg hover:border-primary transition-colors"
                    >
                      Add more items
                    </Link>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </Layout>
  );
}
