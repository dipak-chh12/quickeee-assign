import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Info,
  Loader2,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import Layout from '../components/Layout';
import { useStore, computeBagTotals } from '../store/useStore';
import { PRODUCT_MAP } from '../data/products';
import { ALL_BANKS, POPULAR_BANKS } from '../data/addresses';
import { detectCardNetwork, formatINR, getEstimatedDeliveryDate } from '../utils/format';

export default function CheckoutPayment() {
  const navigate = useNavigate();

  const bag = useStore((s) => s.bag);
  const couponCode = useStore((s) => s.couponCode);
  const addresses = useStore((s) => s.addresses);
  const selectedAddressId = useStore((s) => s.selectedAddressId);
  const selectAddress = useStore((s) => s.selectAddress);
  const addAddress = useStore((s) => s.addAddress);
  const lastUsedPaymentMethod = useStore((s) => s.lastUsedPaymentMethod);
  const setLastUsedPaymentMethod = useStore((s) => s.setLastUsedPaymentMethod);
  const placeOrder = useStore((s) => s.placeOrder);

  const totals = computeBagTotals(bag, couponCode);
  const codAllowed = totals.payable < 5000;

  const [method, setMethod] = useState(() =>
    lastUsedPaymentMethod === 'cod' && !codAllowed ? 'upi' : lastUsedPaymentMethod || 'upi'
  );

  // Payment fields
  const [upiId, setUpiId] = useState('dipak@okaxis');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedBank, setSelectedBank] = useState('');

  // Flow & modal states
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState(null);
  const [addrModalOpen, setAddrModalOpen] = useState(false);
  const [showNewAddrForm, setShowNewAddrForm] = useState(false);
  const [newAddr, setNewAddr] = useState({ name: '', line1: '', line2: '', phone: '' });

  const activeAddress =
    addresses.find((a) => a.id === selectedAddressId) || addresses[0];

  useEffect(() => {
    if (method === 'cod' && !codAllowed) {
      setMethod('upi');
    }
  }, [codAllowed, method]);

  function handleMethodChange(next) {
    setMethod(next);
    setLastUsedPaymentMethod(next);
    setPaymentError(null);
  }

  // Validation
  const upiValid = /^[\w.-]+@[\w]+$/.test(upiId.trim());
  const rawCardDigits = cardNumber.replace(/\s+/g, '');
  const cardNetwork = detectCardNetwork(rawCardDigits);
  const expiryMatch = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(cardExpiry.trim());
  const expiryValid = Boolean(expiryMatch);
  const cvvValid = /^\d{3,4}$/.test(cardCvv.trim());
  const cardValid =
    cardName.trim().length >= 2 &&
    rawCardDigits.length >= 13 &&
    expiryValid &&
    cvvValid;
  const bankValid = selectedBank !== '';

  let isMethodValid = false;
  if (method === 'upi') isMethodValid = upiValid;
  else if (method === 'card') isMethodValid = cardValid;
  else if (method === 'netbanking') isMethodValid = bankValid;
  else if (method === 'cod') isMethodValid = codAllowed;

  function formatCardNumberInput(val) {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  }

  function formatExpiryInput(val) {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  }

  function handlePay() {
    if (isProcessing || !isMethodValid || bag.length === 0) return;
    setIsProcessing(true);
    setPaymentError(null);

    setTimeout(() => {
      if (method === 'upi' && upiId.trim().toLowerCase() === 'fail@upi') {
        setIsProcessing(false);
        setPaymentError(
          'The UPI collect request for fail@upi was declined. No amount was deducted.'
        );
        return;
      }

      let methodLabel = `UPI (${upiId.trim()})`;
      if (method === 'card') {
        methodLabel = `${cardNetwork} •••• ${rawCardDigits.slice(-4)}`;
      } else if (method === 'netbanking') {
        methodLabel = `Net Banking (${selectedBank})`;
      } else if (method === 'cod') {
        methodLabel = 'Cash on Delivery';
      }

      const orderItems = bag
        .map((item) => {
          const prod = PRODUCT_MAP[item.id];
          if (!prod) return null;
          return {
            id: item.id,
            name: prod.name,
            variant: item.variant,
            qty: item.qty,
            price: prod.price,
            image: prod.image,
          };
        })
        .filter(Boolean);

      placeOrder({
        orderId: `SLQ-${Math.floor(100000 + Math.random() * 900000)}`,
        amountPaid: totals.payable,
        method: methodLabel,
        date: new Date().toLocaleString('en-IN', {
          dateStyle: 'medium',
          timeStyle: 'short',
        }),
        estimatedDelivery: getEstimatedDeliveryDate(),
        address: activeAddress,
        couponCode: totals.coupon ? totals.coupon.code : null,
        items: orderItems,
      });

      setLastUsedPaymentMethod(method);
      setIsProcessing(false);
      navigate('/success');
    }, 850);
  }

  function handleSaveNewAddress(e) {
    e.preventDefault();
    if (!newAddr.name.trim() || !newAddr.line1.trim() || !newAddr.line2.trim()) return;
    addAddress({
      name: newAddr.name.trim(),
      line1: newAddr.line1.trim(),
      line2: newAddr.line2.trim(),
      phone: newAddr.phone.trim() || '+91 98XXXXXX10',
    });
    setNewAddr({ name: '', line1: '', line2: '', phone: '' });
    setShowNewAddrForm(false);
    setAddrModalOpen(false);
  }

  if (bag.length === 0) {
    return (
      <Layout>
        <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-16 flex flex-col items-start gap-4">
          <span className="font-label text-label-sm text-on-surface-variant uppercase">
            CHECKOUT
          </span>
          <h1 className="font-display text-headline-lg text-on-surface">
            Your bag is empty.
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Add at least one SILQ object to your bag before checking out.
          </p>
          <Link
            to="/"
            className="mt-2 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-on-primary font-body text-label-lg"
          >
            <span>Browse products</span>
          </Link>
        </main>
      </Layout>
    );
  }

  return (
    <Layout hasStickyMobileBar>
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-12 py-10 lg:py-14 flex flex-col gap-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-outline-variant pb-6">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              STEP 02 OF 03 · CHECKOUT
            </span>
            <h1 className="font-display text-headline-lg-mobile lg:text-headline-lg text-on-surface">
              Almost yours.
            </h1>
          </div>
          <Link
            to="/bag"
            className="inline-flex items-center gap-1.5 font-body text-label-lg text-on-surface hover:underline underline-offset-4"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to bag</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Delivery & Payment */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            {/* SECTION A — DELIVERY ADDRESS */}
            <section
              aria-labelledby="sec-address"
              className="bg-surface-container border border-outline-variant rounded p-6 flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant pb-4">
                <div className="flex items-center gap-2">
                  <span className="font-label text-label-sm px-2 py-0.5 rounded-sm bg-surface-container-low text-on-surface uppercase">
                    01
                  </span>
                  <h2 id="sec-address" className="font-headline text-title-lg text-on-surface">
                    Delivery address
                  </h2>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowNewAddrForm(false);
                      setAddrModalOpen(true);
                    }}
                    className="font-body text-body-sm font-semibold text-on-surface underline underline-offset-4 hover:text-on-surface-variant"
                  >
                    Change address
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowNewAddrForm(true);
                      setAddrModalOpen(true);
                    }}
                    className="font-body text-body-sm font-semibold text-on-surface underline underline-offset-4 hover:text-on-surface-variant"
                  >
                    Add new address
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="font-headline text-title-md text-on-surface">
                    {activeAddress.name}
                  </span>
                  <span className="px-2 py-0.5 rounded-sm bg-accent text-on-accent font-label text-label-sm uppercase">
                    {activeAddress.label || 'DEFAULT'}
                  </span>
                </div>
                <p className="font-body text-body-md text-on-surface-variant">
                  {activeAddress.line1}
                </p>
                <p className="font-body text-body-md text-on-surface-variant">
                  {activeAddress.line2}
                </p>
                <p className="font-label text-label-sm text-on-surface mt-1">
                  Phone: {activeAddress.phone}
                </p>
              </div>
            </section>

            {/* SECTION B — PAYMENT METHODS */}
            <section
              aria-labelledby="sec-payment"
              className="bg-surface-container border border-outline-variant rounded p-6 flex flex-col gap-5"
            >
              <div className="flex items-center justify-between border-b border-outline-variant pb-4">
                <div className="flex items-center gap-2">
                  <span className="font-label text-label-sm px-2 py-0.5 rounded-sm bg-surface-container-low text-on-surface uppercase">
                    02
                  </span>
                  <h2 id="sec-payment" className="font-headline text-title-lg text-on-surface">
                    Payment method
                  </h2>
                </div>
                <span className="font-label text-label-sm text-on-surface-variant uppercase">
                  SIMULATED ONLY
                </span>
              </div>

              {/* Simulated Notice */}
              <div className="bg-surface-container-low border border-outline-variant rounded px-4 py-3 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-on-surface shrink-0 mt-0.5" aria-hidden="true" />
                <p className="font-body text-body-sm text-on-surface-variant">
                  This is a simulated payment experience. Do not enter real card or banking
                  credentials. Tip: use{' '}
                  <span className="font-label text-on-surface">fail@upi</span> to test payment
                  failure &amp; retry.
                </p>
              </div>

              {/* Payment Error Banner */}
              {paymentError && (
                <div
                  role="alert"
                  className="bg-error-container border border-error rounded p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-5 h-5 text-error shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-headline text-title-md text-on-error-container">
                        Payment failed
                      </p>
                      <p className="font-body text-body-sm text-on-error-container">
                        {paymentError}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setUpiId('dipak@okaxis');
                      setPaymentError(null);
                    }}
                    className="px-4 py-2 rounded-full bg-error text-on-error font-body text-label-lg shrink-0"
                  >
                    Retry payment
                  </button>
                </div>
              )}

              <div className="flex flex-col gap-3">
                {/* 1. UPI */}
                <div
                  className={`border rounded p-4 flex flex-col gap-4 transition-colors ${
                    method === 'upi' ? 'border-primary' : 'border-outline-variant'
                  }`}
                >
                  <label className="flex items-center justify-between gap-3 cursor-pointer">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="upi"
                        checked={method === 'upi'}
                        onChange={() => handleMethodChange('upi')}
                        className="text-primary focus:ring-primary"
                      />
                      <div>
                        <span className="font-headline text-title-md text-on-surface block">
                          UPI
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant">
                          Google Pay, PhonePe, Paytm or any UPI ID
                        </span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-sm bg-accent text-on-accent font-label text-label-sm uppercase">
                      INSTANT
                    </span>
                  </label>

                  {method === 'upi' && (
                    <div className="pl-7 flex flex-col gap-3">
                      <div className="flex flex-wrap gap-2">
                        {[
                          { label: 'Google Pay', handle: 'dipak.gpay@okaxis' },
                          { label: 'PhonePe', handle: 'dipak@ybl' },
                          { label: 'Paytm', handle: 'dipak@ptsbi' },
                        ].map((app) => (
                          <button
                            key={app.label}
                            type="button"
                            onClick={() => {
                              setUpiId(app.handle);
                              setPaymentError(null);
                            }}
                            className={`px-3.5 py-1.5 rounded-full border font-body text-body-sm transition-colors ${
                              upiId === app.handle
                                ? 'border-primary bg-primary text-on-primary'
                                : 'border-outline-variant bg-surface-container-low text-on-surface hover:border-primary'
                            }`}
                          >
                            {app.label}
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="upi-input"
                          className="font-label text-label-sm text-on-surface uppercase"
                        >
                          UPI ID
                        </label>
                        <input
                          id="upi-input"
                          type="text"
                          value={upiId}
                          onChange={(e) => {
                            setUpiId(e.target.value);
                            setPaymentError(null);
                          }}
                          placeholder="yourname@okaxis"
                          className="w-full bg-surface-container border border-outline rounded px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                        <p
                          className={`font-body text-body-sm ${
                            upiValid ? 'text-on-surface-variant' : 'text-error'
                          }`}
                        >
                          {upiValid
                            ? 'Valid UPI ID format.'
                            : 'Enter a valid UPI ID (e.g. name@okaxis).'}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. Card */}
                <div
                  className={`border rounded p-4 flex flex-col gap-4 transition-colors ${
                    method === 'card' ? 'border-primary' : 'border-outline-variant'
                  }`}
                >
                  <label className="flex items-center justify-between gap-3 cursor-pointer">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="card"
                        checked={method === 'card'}
                        onChange={() => handleMethodChange('card')}
                        className="text-primary focus:ring-primary"
                      />
                      <div>
                        <span className="font-headline text-title-md text-on-surface block">
                          Credit or Debit Card
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant">
                          Visa, Mastercard, RuPay
                        </span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-sm bg-surface-container-low font-label text-label-sm text-on-surface uppercase">
                      {cardNetwork}
                    </span>
                  </label>

                  {method === 'card' && (
                    <div className="pl-7 flex flex-col gap-3">
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="card-name"
                          className="font-label text-label-sm text-on-surface uppercase"
                        >
                          Cardholder name
                        </label>
                        <input
                          id="card-name"
                          type="text"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          placeholder="Dipak Chhetri"
                          className="w-full bg-surface-container border border-outline rounded px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="card-number"
                          className="font-label text-label-sm text-on-surface uppercase"
                        >
                          Card number (mock)
                        </label>
                        <input
                          id="card-number"
                          type="text"
                          inputMode="numeric"
                          maxLength={19}
                          value={cardNumber}
                          onChange={(e) => setCardNumber(formatCardNumberInput(e.target.value))}
                          placeholder="4111 1111 1111 1111"
                          className="w-full bg-surface-container border border-outline rounded px-3.5 py-2.5 font-label text-label-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label
                            htmlFor="card-expiry"
                            className="font-label text-label-sm text-on-surface uppercase"
                          >
                            Expiry (MM/YY)
                          </label>
                          <input
                            id="card-expiry"
                            type="text"
                            inputMode="numeric"
                            maxLength={5}
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                            placeholder="08/29"
                            className="w-full bg-surface-container border border-outline rounded px-3.5 py-2.5 font-label text-label-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label
                            htmlFor="card-cvv"
                            className="font-label text-label-sm text-on-surface uppercase"
                          >
                            CVV
                          </label>
                          <input
                            id="card-cvv"
                            type="password"
                            inputMode="numeric"
                            maxLength={4}
                            value={cardCvv}
                            onChange={(e) =>
                              setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))
                            }
                            placeholder="•••"
                            className="w-full bg-surface-container border border-outline rounded px-3.5 py-2.5 font-label text-label-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. Net Banking */}
                <div
                  className={`border rounded p-4 flex flex-col gap-4 transition-colors ${
                    method === 'netbanking' ? 'border-primary' : 'border-outline-variant'
                  }`}
                >
                  <label className="flex items-center justify-between gap-3 cursor-pointer">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="netbanking"
                        checked={method === 'netbanking'}
                        onChange={() => handleMethodChange('netbanking')}
                        className="text-primary focus:ring-primary"
                      />
                      <div>
                        <span className="font-headline text-title-md text-on-surface block">
                          Net Banking
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant">
                          All major Indian banks supported
                        </span>
                      </div>
                    </div>
                  </label>

                  {method === 'netbanking' && (
                    <div className="pl-7 flex flex-col gap-3">
                      <div className="flex flex-wrap gap-2">
                        {POPULAR_BANKS.map((bank) => (
                          <button
                            key={bank.id}
                            type="button"
                            onClick={() => setSelectedBank(bank.id)}
                            className={`px-3.5 py-1.5 rounded-full border font-body text-body-sm transition-colors ${
                              selectedBank === bank.id
                                ? 'border-primary bg-primary text-on-primary'
                                : 'border-outline-variant bg-surface-container-low text-on-surface hover:border-primary'
                            }`}
                          >
                            {bank.label}
                          </button>
                        ))}
                      </div>
                      <select
                        aria-label="Select your bank"
                        value={selectedBank}
                        onChange={(e) => setSelectedBank(e.target.value)}
                        className="w-full bg-surface-container border border-outline rounded px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                      >
                        <option value="">Choose a bank...</option>
                        {ALL_BANKS.map((bank) => (
                          <option key={bank} value={bank}>
                            {bank}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* 4. Cash on Delivery */}
                <div
                  className={`border rounded p-4 flex flex-col gap-2 transition-colors ${
                    !codAllowed ? 'opacity-55' : ''
                  } ${method === 'cod' ? 'border-primary' : 'border-outline-variant'}`}
                >
                  <label
                    className={`flex items-center justify-between gap-3 ${
                      codAllowed ? 'cursor-pointer' : 'cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="cod"
                        disabled={!codAllowed}
                        checked={method === 'cod'}
                        onChange={() => handleMethodChange('cod')}
                        className="text-primary focus:ring-primary"
                      />
                      <div>
                        <span className="font-headline text-title-md text-on-surface block">
                          Cash on Delivery
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant">
                          {codAllowed
                            ? 'Pay via cash or UPI upon delivery (orders below ₹5,000)'
                            : `Unavailable for orders ₹5,000 and above (current total: ${formatINR(
                                totals.payable
                              )}).`}
                        </span>
                      </div>
                    </div>
                  </label>
                </div>
              </div>
            </section>
          </div>

          {/* Right: SECTION C — STICKY ORDER SUMMARY */}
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

              <div className="flex flex-col gap-3 max-h-64 overflow-y-auto pr-1">
                {bag.map((item) => {
                  const prod = PRODUCT_MAP[item.id];
                  if (!prod) return null;
                  return (
                    <div
                      key={`${item.id}-${item.variant}`}
                      className="flex items-center justify-between gap-3 py-2 border-b border-outline-variant last:border-b-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="w-12 h-12 rounded-sm object-cover bg-surface-container-low shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-body text-body-md text-on-surface font-medium truncate">
                            {prod.name}
                          </p>
                          <p className="font-body text-body-sm text-on-surface-variant">
                            {item.variant} · Qty {item.qty}
                          </p>
                        </div>
                      </div>
                      <span className="font-body text-body-md text-on-surface tabular-nums shrink-0">
                        {formatINR(prod.price * item.qty)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <dl className="border-t border-outline-variant pt-4 flex flex-col gap-2.5 text-body-md">
                <div className="flex items-center justify-between">
                  <dt className="text-on-surface-variant">Items subtotal</dt>
                  <dd className="text-on-surface tabular-nums">
                    {formatINR(totals.subtotal)}
                  </dd>
                </div>
                {totals.couponDiscount > 0 && (
                  <div className="flex items-center justify-between">
                    <dt className="text-on-surface-variant">
                      Coupon ({totals.coupon?.code})
                    </dt>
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
                <div className="border-t border-outline-variant pt-3 flex items-baseline justify-between">
                  <dt className="font-headline text-title-md text-on-surface">
                    Payable amount
                  </dt>
                  <dd className="font-headline text-headline-md text-on-surface tabular-nums">
                    {formatINR(totals.payable)}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                disabled={!isMethodValid || isProcessing}
                onClick={handlePay}
                className="hidden lg:inline-flex items-center justify-center gap-2 w-full bg-primary text-on-primary px-6 py-3.5 rounded-full hover:bg-near-black/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-state-change"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span className="font-body text-label-lg">Processing payment...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" aria-hidden="true" />
                    <span className="font-body text-label-lg tabular-nums">
                      Pay {formatINR(totals.payable)}
                    </span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-on-surface-variant pt-1">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span className="font-body text-body-sm">
                  Secure simulated checkout · Instant order confirmation
                </span>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Mobile Sticky Bottom Payment Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface-container border-t border-outline-variant px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <span className="font-label text-label-sm text-on-surface-variant uppercase">
            PAYABLE
          </span>
          <span className="font-headline text-title-lg text-on-surface tabular-nums">
            {formatINR(totals.payable)}
          </span>
        </div>
        <button
          type="button"
          disabled={!isMethodValid || isProcessing}
          onClick={handlePay}
          className="flex-1 inline-flex items-center justify-center gap-2 bg-primary text-on-primary px-5 py-3 rounded-full font-body text-label-lg disabled:opacity-40 disabled:cursor-not-allowed tabular-nums"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Processing...</span>
            </>
          ) : (
            <span>Pay {formatINR(totals.payable)}</span>
          )}
        </button>
      </div>

      {/* Address Modal */}
      {addrModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="addr-modal-title"
        >
          <div
            className="fixed inset-0 bg-near-black/40"
            onClick={() => setAddrModalOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 bg-surface-container text-on-surface border border-outline-variant rounded-md p-6 max-w-lg w-full shadow-xl flex flex-col gap-4">
            <header className="flex items-center justify-between pb-4 border-b border-outline-variant">
              <h2 id="addr-modal-title" className="font-headline text-title-lg">
                {showNewAddrForm ? 'Add new address' : 'Select delivery address'}
              </h2>
              <button
                type="button"
                onClick={() => setAddrModalOpen(false)}
                aria-label="Close dialog"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-outline-variant text-on-surface"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </header>

            <div className="flex flex-col gap-3 max-h-60 overflow-y-auto">
              {addresses.map((addr) => (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => {
                    selectAddress(addr.id);
                    setAddrModalOpen(false);
                  }}
                  className={`text-left p-3.5 rounded border transition-colors ${
                    addr.id === activeAddress.id
                      ? 'border-primary bg-surface-container-low'
                      : 'border-outline-variant hover:border-primary'
                  }`}
                >
                  <p className="font-headline text-title-md text-on-surface">{addr.name}</p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {addr.line1}, {addr.line2}
                  </p>
                  <p className="font-label text-label-sm text-on-surface mt-1">
                    Phone: {addr.phone}
                  </p>
                </button>
              ))}
            </div>

            {showNewAddrForm ? (
              <form
                onSubmit={handleSaveNewAddress}
                className="pt-3 border-t border-outline-variant flex flex-col gap-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Full name"
                  value={newAddr.name}
                  onChange={(e) => setNewAddr({ ...newAddr, name: e.target.value })}
                  className="w-full bg-surface-container border border-outline rounded px-3 py-2 text-body-md"
                />
                <input
                  type="text"
                  required
                  placeholder="Street / Institute / Building"
                  value={newAddr.line1}
                  onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
                  className="w-full bg-surface-container border border-outline rounded px-3 py-2 text-body-md"
                />
                <input
                  type="text"
                  required
                  placeholder="City, State — PIN, India"
                  value={newAddr.line2}
                  onChange={(e) => setNewAddr({ ...newAddr, line2: e.target.value })}
                  className="w-full bg-surface-container border border-outline rounded px-3 py-2 text-body-md"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone (+91 ...)"
                  value={newAddr.phone}
                  onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                  className="w-full bg-surface-container border border-outline rounded px-3 py-2 text-body-md"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-primary text-on-primary font-body text-label-lg"
                >
                  Save &amp; use address
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setShowNewAddrForm(true)}
                className="self-start font-body text-body-sm font-semibold underline underline-offset-4"
              >
                + Add another address
              </button>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}
