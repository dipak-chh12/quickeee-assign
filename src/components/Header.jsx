import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, Heart, ShoppingBag, X } from 'lucide-react';
import { useStore, computeBagTotals } from '../store/useStore';

const NAV_CATEGORIES = [
  { label: 'All Products', category: 'All' },
  { label: 'Desk Essentials', category: 'Desk Essentials' },
  { label: 'Everyday Carry', category: 'Everyday Carry' },
  { label: 'Tech', category: 'Tech' },
];

export default function Header({ onSearchFocus }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const bag = useStore((s) => s.bag);
  const wishlist = useStore((s) => s.wishlist);
  const activeCategory = useStore((s) => s.activeCategory);
  const setActiveCategory = useStore((s) => s.setActiveCategory);
  const setWishlistOpen = useStore((s) => s.setWishlistOpen);

  const { totalQty } = computeBagTotals(bag, null);

  function handleCategoryClick(category) {
    setActiveCategory(category);
    setDrawerOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
    } else {
      const el = document.getElementById('catalogue');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleSearchClick() {
    if (location.pathname !== '/') {
      navigate('/#catalogue');
      setTimeout(() => {
        const input = document.getElementById('product-search-input');
        if (input) input.focus();
      }, 150);
    } else if (onSearchFocus) {
      onSearchFocus();
    } else {
      const input = document.getElementById('product-search-input');
      if (input) {
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        input.focus();
      }
    }
  }

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-primary text-on-primary py-2 px-4 sm:px-6 lg:px-12">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
          <span className="font-label text-label-sm uppercase tracking-wider">
            FREE DELIVERY ABOVE ₹999
          </span>
          <Link
            to="/coupons"
            className="font-label text-label-sm text-accent hover:underline uppercase tracking-wider"
          >
            USE FIRST200 FOR ₹200 OFF →
          </Link>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-outline-variant text-on-surface hover:border-primary transition-colors duration-state-change"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <Link
              to="/"
              onClick={() => setActiveCategory('All')}
              className="font-headline text-title-lg tracking-tight text-on-surface font-semibold"
            >
              SILQ OBJECTS
            </Link>
          </div>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-8">
            {NAV_CATEGORIES.map((item) => {
              const isActive = location.pathname === '/' && activeCategory === item.category;
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => handleCategoryClick(item.category)}
                  className={`font-body text-label-lg transition-colors duration-state-change ${
                    isActive
                      ? 'text-on-surface underline underline-offset-8 decoration-2 decoration-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleSearchClick}
              aria-label="Search products"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-outline-variant text-on-surface hover:border-primary transition-colors duration-state-change"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label={`Wishlist (${wishlist.length} saved)`}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full border border-outline-variant text-on-surface hover:border-primary transition-colors duration-state-change"
            >
              <Heart
                className={`w-4 h-4 ${wishlist.length > 0 ? 'fill-primary text-primary' : ''}`}
                aria-hidden="true"
              />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-on-primary font-label text-[10px] leading-[18px] text-center tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </button>

            <Link
              to="/bag"
              aria-label={`Shopping bag (${totalQty} items)`}
              className={`relative inline-flex items-center gap-2 px-3.5 h-10 rounded-full bg-surface-container border transition-colors duration-state-change ${
                location.pathname === '/bag'
                  ? 'border-primary text-on-surface'
                  : 'border-outline-variant text-on-surface hover:border-primary'
              }`}
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span
                className={`font-label text-label-sm px-1.5 py-0.5 rounded-full tabular-nums ${
                  totalQty > 0
                    ? 'bg-accent text-on-accent'
                    : 'bg-surface-container-low text-on-surface'
                }`}
              >
                {totalQty}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-drawer-title"
        >
          <div
            className="fixed inset-0 bg-near-black/40"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 bg-surface text-on-surface border-r border-outline-variant p-6 max-w-xs w-full min-h-screen flex flex-col">
            <header className="flex items-center justify-between pb-6 border-b border-outline-variant">
              <h2 id="mobile-drawer-title" className="font-headline text-title-lg font-semibold">
                SILQ OBJECTS
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-outline-variant text-on-surface"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </header>

            <nav className="py-6 flex flex-col gap-4">
              {NAV_CATEGORIES.map((item) => (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => handleCategoryClick(item.category)}
                  className="text-left font-headline text-title-md text-on-surface py-1"
                >
                  {item.label}
                </button>
              ))}
              <div className="border-t border-outline-variant pt-4 mt-2 flex flex-col gap-3">
                <Link
                  to="/bag"
                  onClick={() => setDrawerOpen(false)}
                  className="font-headline text-title-md text-on-surface"
                >
                  Shopping Bag ({totalQty})
                </Link>
                <Link
                  to="/coupons"
                  onClick={() => setDrawerOpen(false)}
                  className="font-headline text-title-md text-on-surface-variant"
                >
                  Coupons &amp; Offers
                </Link>
                <Link
                  to="/checkout"
                  onClick={() => setDrawerOpen(false)}
                  className="font-headline text-title-md text-on-surface-variant"
                >
                  Checkout
                </Link>
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
