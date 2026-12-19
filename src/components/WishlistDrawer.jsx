import { X, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../store/useStore';
import { PRODUCT_MAP } from '../data/products';
import { formatINR } from '../utils/format';

export default function WishlistDrawer() {
  const wishlistOpen = useStore((s) => s.wishlistOpen);
  const setWishlistOpen = useStore((s) => s.setWishlistOpen);
  const wishlist = useStore((s) => s.wishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const addToBag = useStore((s) => s.addToBag);

  if (!wishlistOpen) return null;

  const savedProducts = wishlist.map((id) => PRODUCT_MAP[id]).filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wishlist-drawer-title"
    >
      <div
        className="fixed inset-0 bg-near-black/40"
        onClick={() => setWishlistOpen(false)}
        aria-hidden="true"
      />
      <aside className="relative z-10 bg-surface text-on-surface border-l border-outline-variant w-full max-w-md min-h-screen flex flex-col">
        <header className="px-6 py-5 border-b border-outline-variant flex items-center justify-between">
          <div>
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              SAVED OBJECTS
            </span>
            <h2 id="wishlist-drawer-title" className="font-headline text-title-lg font-semibold">
              Wishlist ({savedProducts.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setWishlistOpen(false)}
            aria-label="Close wishlist"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-outline-variant text-on-surface hover:border-primary"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
          {savedProducts.length === 0 ? (
            <div className="py-12 text-center flex flex-col items-center gap-3">
              <p className="font-headline text-title-md text-on-surface">
                Your wishlist is empty.
              </p>
              <p className="font-body text-body-sm text-on-surface-variant max-w-xs">
                Tap the heart icon on any SILQ object to bookmark it for later.
              </p>
            </div>
          ) : (
            savedProducts.map((product) => (
              <div
                key={product.id}
                className="bg-surface-container border border-outline-variant rounded p-4 flex items-center gap-4"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-20 h-20 object-cover rounded-sm bg-surface-container-low shrink-0"
                />
                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <p className="font-headline text-title-md text-on-surface truncate">
                    {product.name}
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="font-body text-body-md font-semibold text-on-surface tabular-nums">
                      {formatINR(product.price)}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant line-through tabular-nums">
                      {formatINR(product.mrp)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        addToBag(product.id, product.variants[0], 1);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-body text-body-sm font-medium hover:bg-near-black/90"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add to bag</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-outline-variant text-on-surface-variant hover:text-error hover:border-error"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
