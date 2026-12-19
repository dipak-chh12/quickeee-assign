import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Receipt, Share2, X } from 'lucide-react';
import Layout from '../components/Layout';
import { useStore } from '../store/useStore';
import { formatINR, getEstimatedDeliveryDate } from '../utils/format';

export default function OrderSuccess() {
  const navigate = useNavigate();
  const lastOrder = useStore((s) => s.lastOrder);
  const clearBagAndCoupon = useStore((s) => s.clearBagAndCoupon);
  const showToast = useStore((s) => s.showToast);

  const [receiptOpen, setReceiptOpen] = useState(false);

  const order = lastOrder || {
    orderId: 'SLQ-849201',
    amountPaid: 3798,
    method: 'UPI (dipak@okaxis)',
    date: new Date().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }),
    estimatedDelivery: getEstimatedDeliveryDate(),
    address: {
      name: 'Dipak Chhetri',
      line1: 'Haldia Institute of Technology',
      line2: 'Haldia, West Bengal — 721657, India',
    },
    items: [
      {
        id: 'arc-desk-lamp',
        name: 'SILQ Arc Desk Lamp',
        variant: 'Matte Black',
        qty: 1,
        price: 2499,
        image: '/images/arc-desk-lamp.jpg',
      },
      {
        id: 'magdock-charger',
        name: 'SILQ MagDock Wireless Charger',
        variant: 'Anodized Slate',
        qty: 1,
        price: 1299,
        image: '/images/magdock-charger.jpg',
      },
    ],
  };

  const receiptText = [
    'SILQ OBJECTS — ORDER RECEIPT',
    '--------------------------------',
    `Order ID:       ${order.orderId}`,
    `Date:           ${order.date}`,
    `Payment Method: ${order.method}`,
    `Amount Paid:    ${formatINR(order.amountPaid)}`,
    `Est. Delivery:  ${order.estimatedDelivery}`,
    '--------------------------------',
    'Items:',
    ...order.items.map(
      (i) => `- ${i.name} (${i.variant}) x${i.qty}  ${formatINR(i.price * i.qty)}`
    ),
    '--------------------------------',
    `Delivering to: ${order.address?.name}, ${order.address?.line1}, ${order.address?.line2}`,
    'Thank you for shopping with SILQ OBJECTS.',
  ].join('\n');

  function handleContinueShopping() {
    clearBagAndCoupon();
    navigate('/');
  }

  function handleDownloadReceiptFile() {
    const blob = new Blob([receiptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${order.orderId}-receipt.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Receipt downloaded.');
  }

  function handleCopyReceipt() {
    try {
      navigator.clipboard?.writeText(receiptText);
    } catch {
      // ignore clipboard errors
    }
    showToast('Receipt copied to clipboard.');
  }

  async function handleShare() {
    const summary = `My SILQ OBJECTS order ${order.orderId} (${formatINR(
      order.amountPaid
    )}) is confirmed!`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'SILQ OBJECTS Order', text: summary });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      navigator.clipboard?.writeText(summary);
    } catch {
      // ignore
    }
    showToast('Order details copied to clipboard.');
  }

  return (
    <Layout>
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-12 py-12 lg:py-16 flex flex-col gap-10">
        {/* Celebration Header */}
        <section className="flex flex-col items-start gap-5 border-b border-outline-variant pb-8">
          <motion.div
            initial={{ scale: 0.75, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="w-16 h-16 rounded-full bg-accent flex items-center justify-center"
          >
            <svg
              className="w-8 h-8 text-on-accent"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
            >
              <path
                className="check-path"
                d="M7 16.5L13 22.5L25 10.5"
                stroke="currentColor"
                strokeWidth="2.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              ORDER CONFIRMATION
            </span>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface">
              It&apos;s yours.
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant max-w-prose">
              Your order is confirmed. Good things are on their way.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleContinueShopping}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-primary text-on-primary font-body text-label-lg hover:bg-near-black/90 transition-colors duration-state-change"
            >
              <span>Continue shopping</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setReceiptOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-surface-container border border-outline text-on-surface font-body text-label-lg hover:border-primary transition-colors duration-state-change"
            >
              <Receipt className="w-4 h-4" aria-hidden="true" />
              <span>Download receipt</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-surface-container border border-outline text-on-surface font-body text-label-lg hover:border-primary transition-colors duration-state-change"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              <span>Share order details</span>
            </button>
          </div>
        </section>

        {/* Order Metadata Grid */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-surface-container border border-outline-variant rounded p-4 flex flex-col gap-1">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              Order ID
            </span>
            <span className="font-label text-title-md text-on-surface tabular-nums">
              {order.orderId}
            </span>
          </div>
          <div className="bg-surface-container border border-outline-variant rounded p-4 flex flex-col gap-1">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              Amount paid
            </span>
            <span className="font-headline text-title-md text-on-surface tabular-nums">
              {formatINR(order.amountPaid)}
            </span>
          </div>
          <div className="bg-surface-container border border-outline-variant rounded p-4 flex flex-col gap-1">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              Payment method
            </span>
            <span className="font-body text-body-md text-on-surface font-medium truncate">
              {order.method}
            </span>
          </div>
          <div className="bg-surface-container border border-outline-variant rounded p-4 flex flex-col gap-1">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              Est. delivery
            </span>
            <span className="font-body text-body-md text-on-surface font-medium">
              {order.estimatedDelivery}
            </span>
          </div>
        </section>

        {/* Order Summary Items */}
        <section className="bg-surface-container border border-outline-variant rounded p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant pb-4">
            <h2 className="font-headline text-title-lg text-on-surface">
              Items in your order
            </h2>
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              {order.date}
            </span>
          </div>

          <div className="flex flex-col gap-4">
            {order.items.map((item) => (
              <div
                key={`${item.id}-${item.variant}`}
                className="flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-14 rounded-sm object-cover bg-surface-container-low shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-headline text-title-md text-on-surface truncate">
                      {item.name}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {item.variant} · Qty {item.qty}
                    </p>
                  </div>
                </div>
                <span className="font-headline text-title-md text-on-surface tabular-nums shrink-0">
                  {formatINR(item.price * item.qty)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-outline-variant pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="font-body text-body-sm text-on-surface-variant">
              Delivering to: {order.address?.name}, {order.address?.line1},{' '}
              {order.address?.line2}
            </span>
            <span className="font-headline text-title-md text-on-surface tabular-nums shrink-0">
              Total: {formatINR(order.amountPaid)}
            </span>
          </div>
        </section>
      </main>

      {/* Receipt Modal */}
      {receiptOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="receipt-title"
        >
          <div
            className="fixed inset-0 bg-near-black/40"
            onClick={() => setReceiptOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 bg-surface-container text-on-surface border border-outline-variant rounded-md p-6 max-w-md w-full shadow-xl">
            <header className="flex items-center justify-between pb-4 border-b border-outline-variant">
              <h2 id="receipt-title" className="font-headline text-title-lg">
                SILQ OBJECTS — Receipt
              </h2>
              <button
                type="button"
                onClick={() => setReceiptOpen(false)}
                aria-label="Close receipt"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-outline-variant text-on-surface"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </header>

            <pre className="py-4 font-label text-body-sm text-on-surface whitespace-pre-wrap overflow-x-auto">
              {receiptText}
            </pre>

            <footer className="pt-4 border-t border-outline-variant flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleCopyReceipt}
                className="px-4 py-2 rounded-full border border-outline text-on-surface font-body text-label-lg hover:border-primary"
              >
                Copy
              </button>
              <button
                type="button"
                onClick={handleDownloadReceiptFile}
                className="px-5 py-2 rounded-full bg-primary text-on-primary font-body text-label-lg"
              >
                Download .txt
              </button>
            </footer>
          </div>
        </div>
      )}
    </Layout>
  );
}
