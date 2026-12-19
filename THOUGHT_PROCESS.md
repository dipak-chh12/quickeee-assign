# SILQ OBJECTS — Design & Engineering Thought Process

**Assignment:** Quickeee Software Development Intern · Engineering Assignment  
**Author:** Dipak Chhetri  
**Live Stack:** React 19 · Vite · Tailwind CSS · Zustand · Framer Motion · Lucide React  

---

## 1. Design Direction

Instead of reskinning a generic marketplace template, I created **SILQ OBJECTS** (*"Everyday, reconsidered."*)—a fictional D2C industrial-design storefront selling desk essentials, everyday carry, and minimal tech accessories.

- **Visual Language & Palette:** Built around warm ivory surfaces (`#F7F6F2`), crisp 1px architectural borders (`#E3E2DF`), high-contrast near-black typography (`#171816`), and selective electric-lime accents (`#C5F36B`). Electric lime is reserved intentionally for high-signal moments: discount pills, free-delivery progress, `"BEST OFFER"` badges, and order confirmation.
- **Typography Hierarchy:** `Manrope` handles expressive display headings and clean product copy, while `Spline Sans Mono` with `tabular-nums` handles prices, metadata labels, coupon codes, and order IDs so numbers never jitter when stepping quantities.
- **Responsive Architecture (`360px` to `1440px`):** Desktop views use multi-column asymmetric grids and sticky order summaries; mobile views keep single-column flows with a compact navigation drawer and sticky bottom checkout/payment bars padded (`pb-20 lg:pb-0`) so the persistent `"Made with ❤️ by Dipak"` footer is never obscured.

---

## 2. Key Decisions & Trade-offs

### Single Derived Pricing Engine (`computeBagTotals`)
- **Decision:** Bag subtotal, product discount, coupon discount, delivery fee (`FREE` at `₹999+`, else `₹49`), total savings, and final payable amount are never stored as mutable state. Every screen computes them from `(bag, couponCode)` through one pure function, `computeBagTotals`.
- **Trade-off:** Slightly more computation per render (negligible for client cart sizes) in exchange for eliminating state drift across the Bag, Coupons, Checkout, and Success screens. When a quantity reduction drops the bag below an active coupon's minimum order, `reconcileCoupon` automatically clears the coupon.

### Zustand + `localStorage` Persistence
- **Decision:** Used Zustand with `persist` middleware (`silq_objects_store_v1`) instead of Redux Toolkit or manual `React Context` + `useEffect` synchronization.
- **Trade-off:** Adds a tiny dependency (`zustand`), but keeps bag items, wishlist, saved addresses, active coupon, last-used payment method, and the latest order synchronized across page refreshes with minimal boilerplate.

### Locally Bundled Studio Product Photography
- **Decision:** Stored all 12 product studio photographs and the editorial hero composite locally in `public/images/` rather than hotlinking external design-tool URLs.
- **Trade-off:** Slightly larger static asset footprint (~5.5 MB total), but guarantees fast loading and zero broken images or authentication redirects on Vercel deployments.

### Honest, Guardrailed Simulated Checkout
- **Decision:** Clearly labeled Checkout as simulated while implementing real client-side UX safeguards: `Pay ₹X` stays disabled until the active payment method passes validation, double submissions are blocked during the simulated 850ms processing window, Visa/Mastercard/RuPay networks are detected live, Cash on Delivery is automatically disabled at `₹5,000+`, and entering `fail@upi` triggers a realistic failure-and-retry path.

### SPA Routing on Vercel
- **Decision:** Added `vercel.json` with a catch-all rewrite to `/index.html` so direct visits or browser refreshes on `/bag`, `/coupons`, `/checkout`, or `/success` resolve cleanly instead of returning a static 404.

---

## 3. What I Would Improve With More Time

1. **Automated Test Suite:** Add Vitest + React Testing Library tests covering `computeBagTotals`, coupon threshold edge cases (`₹999` free delivery boundary, `SILQ15` ₹300 cap), and Checkout form validation / `fail@upi` recovery.
2. **Route-Level Code Splitting:** Lazy-load each screen with `React.lazy` and `Suspense` to shrink the initial JavaScript bundle below 500 kB.
3. **Accessibility Polish:** Add focus trapping and Escape-key focus restoration to the Quick-View, Address, and Receipt modals.
4. **Delivery Slot Picker & Order History:** Add a scheduled delivery slot selector on Checkout and a persistent order history drawer on the storefront.
