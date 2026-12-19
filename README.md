# SILQ OBJECTS — Quickeee Shopping Flow

A responsive 5-screen D2C storefront and checkout experience built for the **Quickeee Software Development Intern Engineering Assignment**.

**Tagline:** *Everyday, reconsidered.*

## Stack Choice

- **UI Design Baseline:** Google Stitch (custom warm-ivory `#F7F6F2`, near-black `#171816`, and electric-lime `#C5F36B` design system)
- **Framework:** React 19 + Vite
- **Routing:** React Router (`react-router-dom`)
- **Styling:** Tailwind CSS v3 + `@tailwindcss/forms`
- **Icons & Motion:** `lucide-react` & `framer-motion`
- **State & Persistence:** Zustand with `localStorage` persistence (`silq_objects_store_v1`)

## Features Implemented

1. **01 — Product Listing (`/`)**
   - Editorial hero section and 12 SILQ OBJECTS products across *Desk Essentials*, *Everyday Carry*, and *Tech*.
   - Live search, category filters, price-range filter, and sort (Featured, Price Low → High, Price High → Low, Highest Discount).
   - Active filter chips, clear-all action, initial skeleton loader state, and empty-search state.
   - Product Quick-View modal and inline Quick Add variant selector, wishlist toggle with slide-over Wishlist drawer, and live bag count badge.
2. **02 — Shopping Bag (`/bag`)**
   - Quantity stepper, inline variant switching, item removal with **Undo** toast, and **Move to wishlist**.
   - Live price breakdown (Total MRP, Product discount, Coupon discount, Delivery fee, Total payable).
   - Free delivery threshold progress bar (`₹999` free delivery; `₹49` otherwise) and savings highlight banner.
   - Empty bag state with CTA back to catalogue.
3. **03 — Coupons & Offers (`/coupons`)**
   - 5 coupons (`FIRST200`, `SILQ15`, `EVERYDAY10`, `EXTRA300`, `FREESHIP`) covering flat, percentage-with-cap, and free-shipping rules.
   - Automatically split into **Available for you** (with **BEST OFFER** badge) and **Not quite there** (showing exact shortfall to unlock).
   - Manual coupon entry with validation feedback, one-click copy, and collapsible terms.
4. **04 — Checkout & Payment (`/checkout`)**
   - Saved delivery address with **Change address** and **Add new address** modal.
   - Simulated payment methods: **UPI** (quick apps + regex validation + `fail@upi` failure & retry path), **Card** (4-digit grouping, expiry/CVV validation, live Visa/Mastercard/RuPay detection), **Net Banking** (quick picks + full bank select), and **Cash on Delivery** (automatically disabled at `₹5,000+`).
   - Remembers last used payment method, blocks double submissions during simulated processing, and keeps the order summary sticky on desktop and pinned to the bottom bar on mobile.
5. **05 — Order Success (`/success`)**
   - Animated confirmation checkmark, unique order ID (`SLQ-XXXXXX`), payment method, timestamp, estimated delivery date, and itemized summary.
   - **Download receipt** (`.txt` download + copyable modal), **Share order details**, and **Continue shopping** (clears bag and active coupon).

## Project Structure

```text
├── public/images/          # Studio product photography & editorial hero image
├── src/
│   ├── components/         # Header, Footer, Layout, Toast, WishlistDrawer
│   ├── data/               # 12 products, 5 coupons, mock addresses & banks
│   ├── pages/              # 5 screens: ProductListing, ShoppingBag, CouponsOffers, CheckoutPayment, OrderSuccess
│   ├── store/              # Zustand store with localStorage persistence & computeBagTotals
│   └── utils/              # Indian Rupee formatting, discount math & card network detection
├── THOUGHT_PROCESS.md      # Design direction, trade-offs & future improvements
└── vercel.json             # Optional SPA rewrite config if needed
```

## Setup & Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

> See [THOUGHT_PROCESS.md](./THOUGHT_PROCESS.md) for the design direction, architectural trade-offs, and planned improvements.

---
Made with ❤️ by Dipak
