# Design & Engineering Thought Process

## Design Direction
Rather than building a generic e-commerce template with swapped brand colors, I designed **SILQ OBJECTS** around an industrial-design D2C aesthetic: warm ivory surfaces (`#F7F6F2`), crisp 1px architectural borders (`#E3E2DF`), high-contrast near-black typography (`Manrope` + `Spline Sans Mono` for tabular metadata and prices), and selective electric-lime accents (`#C5F36B`) reserved for key status badges, free-delivery progress, and confirmation states.

## Key Engineering Decisions & Trade-offs

1. **Single Derived Pricing Selector (`computeBagTotals`)**
   - Instead of storing `subtotal`, `discount`, or `payable` independently in state—which risks drift when changing variants, removing items, or switching coupons—every screen derives totals from `(bag, couponCode)` through one pure function (`computeBagTotals`).
   - When a bag update drops the subtotal below an active coupon's `minOrder`, `reconcileCoupon` automatically clears the ineligible coupon so totals never go negative or show invalid discounts.

2. **Zustand + `localStorage` Persistence**
   - Chosen over heavier Redux boilerplate or raw `Context + useEffect` syncing because `zustand/middleware`'s `persist` keeps the bag, wishlist, saved addresses, active coupon, last used payment method, and last order intact across page refreshes cleanly.

3. **Locally Bundled Studio Product Imagery**
   - External design-tool image URLs can expire or require authentication headers, so every product image and the hero banner are stored locally under `public/images/` to guarantee fast, reliable rendering in any deployed environment.

4. **Accessible & Honest Mock Checkout**
   - All payment inputs are explicitly marked as simulated, with real client-side guardrails: `Pay ₹X` stays disabled until the active method passes validation, double-clicks are blocked via `isProcessing`, Cash on Delivery enforces the `< ₹5,000` rule dynamically, and `fail@upi` exercises the error-recovery UX.

## What I Would Improve With More Time
- Add unit tests (Vitest + React Testing Library) covering `computeBagTotals`, coupon eligibility boundaries, and checkout validation edge cases.
- Add route-level code splitting (`React.lazy`) so the production bundle splits cleanly per screen.
- Add keyboard trap & focus restoration inside modals/drawers and an interactive delivery time-slot picker on Checkout.
