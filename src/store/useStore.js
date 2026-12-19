import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  COUPONS,
  FREE_DELIVERY_THRESHOLD,
  STANDARD_DELIVERY_FEE,
  findCouponByCode,
  getCouponSavings,
} from '../data/coupons';
import { INITIAL_ADDRESSES } from '../data/addresses';
import { PRODUCT_MAP } from '../data/products';

/**
 * Computes consistent order totals from the current bag and active coupon code.
 */
export function computeBagTotals(bag, couponCode) {
  let totalQty = 0;
  let totalMrp = 0;
  let subtotal = 0;

  for (const item of bag) {
    const product = PRODUCT_MAP[item.id];
    if (!product) continue;
    totalQty += item.qty;
    totalMrp += product.mrp * item.qty;
    subtotal += product.price * item.qty;
  }

  const productDiscount = Math.max(0, totalMrp - subtotal);
  const coupon = couponCode ? findCouponByCode(couponCode) : null;
  const isCouponEligible = Boolean(coupon && subtotal >= coupon.minOrder);
  const effectiveCoupon = isCouponEligible ? coupon : null;

  let deliveryFee =
    subtotal === 0 ? 0 : subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;

  let couponDiscount = 0;
  if (effectiveCoupon) {
    if (effectiveCoupon.freeShip) {
      deliveryFee = 0;
    } else {
      couponDiscount = effectiveCoupon.calcDiscount(subtotal);
    }
  }

  const payable = Math.max(0, subtotal - couponDiscount + deliveryFee);
  const shippingSavedByCoupon =
    effectiveCoupon?.freeShip && subtotal > 0 && subtotal < FREE_DELIVERY_THRESHOLD
      ? STANDARD_DELIVERY_FEE
      : 0;
  const totalSavings = productDiscount + couponDiscount + shippingSavedByCoupon;
  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const freeDeliveryProgress =
    subtotal === 0 ? 0 : Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));

  return {
    totalQty,
    totalMrp,
    subtotal,
    productDiscount,
    coupon: effectiveCoupon,
    couponDiscount,
    deliveryFee,
    payable,
    totalSavings,
    remainingForFreeDelivery,
    freeDeliveryProgress,
  };
}

let toastTimer = null;

export const useStore = create(
  persist(
    (set, get) => ({
      bag: [],
      wishlist: [],
      couponCode: null,
      addresses: INITIAL_ADDRESSES,
      selectedAddressId: INITIAL_ADDRESSES[0].id,
      lastUsedPaymentMethod: 'upi',
      lastOrder: null,
      activeCategory: 'All',
      searchQuery: '',
      wishlistOpen: false,
      lastRemovedItem: null,
      toast: null,

      showToast: (message, actionLabel = null, onAction = null) => {
        if (toastTimer) clearTimeout(toastTimer);
        set({ toast: { id: Date.now(), message, actionLabel, onAction } });
        toastTimer = setTimeout(() => {
          set({ toast: null });
        }, 4000);
      },

      dismissToast: () => {
        if (toastTimer) clearTimeout(toastTimer);
        set({ toast: null });
      },

      setActiveCategory: (category) => set({ activeCategory: category }),
      setSearchQuery: (query) => set({ searchQuery: query }),
      setWishlistOpen: (open) => set({ wishlistOpen: open }),

      addToBag: (productId, variant, qty = 1) => {
        const product = PRODUCT_MAP[productId];
        if (!product) return;
        const chosenVariant = variant || product.variants[0];
        const bag = [...get().bag];
        const existingIndex = bag.findIndex(
          (item) => item.id === productId && item.variant === chosenVariant
        );

        if (existingIndex >= 0) {
          bag[existingIndex] = {
            ...bag[existingIndex],
            qty: bag[existingIndex].qty + qty,
          };
        } else {
          bag.push({ id: productId, variant: chosenVariant, qty });
        }

        set({ bag });
        get().showToast(`Added ${product.name} (${chosenVariant}) to bag.`);
      },

      updateBagQty: (productId, variant, delta) => {
        const bag = get().bag;
        const target = bag.find((i) => i.id === productId && i.variant === variant);
        if (!target) return;

        if (target.qty + delta <= 0) {
          get().removeFromBag(productId, variant);
          return;
        }

        const nextBag = bag.map((i) =>
          i.id === productId && i.variant === variant ? { ...i, qty: i.qty + delta } : i
        );
        set({ bag: nextBag });
        get().reconcileCoupon(nextBag);
      },

      changeBagVariant: (productId, oldVariant, newVariant) => {
        if (oldVariant === newVariant) return;
        const bag = get().bag;
        const target = bag.find((i) => i.id === productId && i.variant === oldVariant);
        if (!target) return;

        const duplicate = bag.find((i) => i.id === productId && i.variant === newVariant);
        let nextBag;
        if (duplicate) {
          nextBag = bag
            .filter((i) => !(i.id === productId && i.variant === oldVariant))
            .map((i) =>
              i.id === productId && i.variant === newVariant
                ? { ...i, qty: i.qty + target.qty }
                : i
            );
        } else {
          nextBag = bag.map((i) =>
            i.id === productId && i.variant === oldVariant ? { ...i, variant: newVariant } : i
          );
        }
        set({ bag: nextBag });
      },

      removeFromBag: (productId, variant) => {
        const bag = get().bag;
        const idx = bag.findIndex((i) => i.id === productId && i.variant === variant);
        if (idx === -1) return;

        const removed = bag[idx];
        const nextBag = bag.filter((_, i) => i !== idx);
        set({ bag: nextBag, lastRemovedItem: { item: removed, index: idx } });
        get().reconcileCoupon(nextBag);

        const product = PRODUCT_MAP[productId];
        get().showToast(
          `Removed ${product ? product.name : 'item'} from bag.`,
          'Undo',
          () => get().undoRemove()
        );
      },

      undoRemove: () => {
        const last = get().lastRemovedItem;
        if (!last) return;
        const bag = [...get().bag];
        const existingIdx = bag.findIndex(
          (i) => i.id === last.item.id && i.variant === last.item.variant
        );
        if (existingIdx >= 0) {
          bag[existingIdx] = {
            ...bag[existingIdx],
            qty: bag[existingIdx].qty + last.item.qty,
          };
        } else {
          const insertAt = Math.min(last.index, bag.length);
          bag.splice(insertAt, 0, last.item);
        }
        set({ bag, lastRemovedItem: null });
        get().showToast('Item restored to your bag.');
      },

      moveToWishlist: (productId, variant) => {
        const wishlist = get().wishlist;
        if (!wishlist.includes(productId)) {
          set({ wishlist: [...wishlist, productId] });
        }
        const nextBag = get().bag.filter(
          (i) => !(i.id === productId && i.variant === variant)
        );
        set({ bag: nextBag });
        get().reconcileCoupon(nextBag);
        const product = PRODUCT_MAP[productId];
        get().showToast(`Moved ${product ? product.name : 'item'} to wishlist.`);
      },

      toggleWishlist: (productId) => {
        const wishlist = get().wishlist;
        const exists = wishlist.includes(productId);
        const next = exists
          ? wishlist.filter((id) => id !== productId)
          : [...wishlist, productId];
        set({ wishlist: next });
        const product = PRODUCT_MAP[productId];
        if (product) {
          get().showToast(
            exists ? `Removed ${product.name} from wishlist.` : `Saved ${product.name} to wishlist.`
          );
        }
      },

      reconcileCoupon: (nextBag) => {
        const code = get().couponCode;
        if (!code) return;
        const coupon = findCouponByCode(code);
        const subtotal = nextBag.reduce((sum, item) => {
          const prod = PRODUCT_MAP[item.id];
          return sum + (prod ? prod.price * item.qty : 0);
        }, 0);
        if (!coupon || subtotal < coupon.minOrder) {
          set({ couponCode: null });
        }
      },

      applyCoupon: (code) => {
        const coupon = findCouponByCode(code);
        if (!coupon) return { ok: false, error: 'Invalid coupon code.' };
        const totals = computeBagTotals(get().bag, null);
        if (totals.subtotal < coupon.minOrder) {
          const diff = coupon.minOrder - totals.subtotal;
          return {
            ok: false,
            error: `Add ₹${diff.toLocaleString('en-IN')} more to unlock ${coupon.code}.`,
          };
        }
        set({ couponCode: coupon.code });
        const saved = getCouponSavings(coupon, totals.subtotal);
        get().showToast(
          coupon.freeShip
            ? `${coupon.code} applied — Free delivery unlocked.`
            : `${coupon.code} applied — You save ₹${saved.toLocaleString('en-IN')}.`
        );
        return { ok: true, coupon };
      },

      removeCoupon: () => {
        set({ couponCode: null });
        get().showToast('Coupon removed.');
      },

      selectAddress: (id) => set({ selectedAddressId: id }),

      addAddress: (newAddr) => {
        const id = 'addr-' + Date.now();
        const entry = { id, label: 'SAVED', ...newAddr };
        set({
          addresses: [...get().addresses, entry],
          selectedAddressId: id,
        });
        get().showToast('Delivery address saved.');
      },

      setLastUsedPaymentMethod: (method) => set({ lastUsedPaymentMethod: method }),

      placeOrder: (orderPayload) => {
        set({ lastOrder: orderPayload });
      },

      clearBagAndCoupon: () => {
        set({ bag: [], couponCode: null, lastRemovedItem: null });
      },
    }),
    {
      name: 'silq_objects_store_v1',
      partialize: (state) => ({
        bag: state.bag,
        wishlist: state.wishlist,
        couponCode: state.couponCode,
        addresses: state.addresses,
        selectedAddressId: state.selectedAddressId,
        lastUsedPaymentMethod: state.lastUsedPaymentMethod,
        lastOrder: state.lastOrder,
      }),
    }
  )
);

export { COUPONS };
