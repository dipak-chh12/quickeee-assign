import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownRight,
  Heart,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import Layout from '../components/Layout';
import { useStore } from '../store/useStore';
import { CATEGORIES, PRICE_FILTERS, PRODUCTS } from '../data/products';
import { formatINR, getDiscountPercent } from '../utils/format';

export default function ProductListing() {
  const activeCategory = useStore((s) => s.activeCategory);
  const setActiveCategory = useStore((s) => s.setActiveCategory);
  const searchQuery = useStore((s) => s.searchQuery);
  const setSearchQuery = useStore((s) => s.setSearchQuery);
  const wishlist = useStore((s) => s.wishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const addToBag = useStore((s) => s.addToBag);

  const [priceFilterId, setPriceFilterId] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [isLoading, setIsLoading] = useState(true);
  const [quickAddProductId, setQuickAddProductId] = useState(null);
  const [selectedVariants, setSelectedVariants] = useState(() =>
    Object.fromEntries(PRODUCTS.map((p) => [p.id, p.variants[0]]))
  );
  const [detailProduct, setDetailProduct] = useState(null);
  const [detailQty, setDetailQty] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 380);
    return () => clearTimeout(timer);
  }, []);

  const activePriceFilter =
    PRICE_FILTERS.find((pf) => pf.id === priceFilterId) || PRICE_FILTERS[0];

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      const catOk = activeCategory === 'All' || p.category === activeCategory;
      const priceOk = activePriceFilter.match(p.price);
      const searchOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.variants.some((v) => v.toLowerCase().includes(q));
      return catOk && priceOk && searchOk;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'discount') {
      return [...list].sort(
        (a, b) => getDiscountPercent(b.price, b.mrp) - getDiscountPercent(a.price, a.mrp)
      );
    }
    return [...list].sort((a, b) => a.featuredOrder - b.featuredOrder);
  }, [activeCategory, activePriceFilter, searchQuery, sortBy]);

  const hasActiveFilters =
    activeCategory !== 'All' || priceFilterId !== 'all' || searchQuery.trim() !== '';

  function clearAllFilters() {
    setActiveCategory('All');
    setPriceFilterId('all');
    setSearchQuery('');
    setSortBy('featured');
  }

  function openQuickView(product) {
    setDetailProduct(product);
    setDetailQty(1);
  }

  return (
    <Layout>
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-12 py-8 lg:py-14 flex flex-col gap-12 lg:gap-16">
        {/* Hero Editorial Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center border-b border-outline-variant pb-12">
          <div className="lg:col-span-6 flex flex-col items-start gap-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-accent text-on-accent font-label text-label-sm uppercase tracking-wider">
              THE EVERYDAY COLLECTION
            </span>

            <h1 className="font-display text-display-lg-mobile sm:text-[44px] sm:leading-[50px] lg:text-display-lg text-on-surface">
              Better things for everyday.
            </h1>

            <p className="font-body text-body-lg text-on-surface-variant max-w-lg">
              Thoughtfully selected objects. Designed to make everyday life work better.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#catalogue"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-primary text-on-primary font-body text-label-lg hover:bg-near-black/90 transition-colors duration-state-change"
              >
                <span>Explore collection</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <Link
                to="/coupons"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-outline bg-surface-container text-on-surface font-body text-label-lg hover:border-primary transition-colors duration-state-change"
              >
                <span>View offers</span>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-4 border-t border-outline-variant w-full max-w-md">
              <div>
                <span className="font-headline text-title-lg text-on-surface block tabular-nums">
                  12
                </span>
                <span className="font-label text-[11px] text-on-surface-variant uppercase">
                  OBJECTS
                </span>
              </div>
              <div>
                <span className="font-headline text-title-lg text-on-surface block tabular-nums">
                  ₹699+
                </span>
                <span className="font-label text-[11px] text-on-surface-variant uppercase">
                  STARTING AT
                </span>
              </div>
              <div>
                <span className="font-headline text-title-lg text-on-surface block">
                  24H
                </span>
                <span className="font-label text-[11px] text-on-surface-variant uppercase">
                  DISPATCH
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative bg-surface-container border border-outline-variant rounded overflow-hidden">
              <img
                src="/images/hero-collection.jpg"
                alt="SILQ OBJECTS Everyday Collection desk setup"
                className="w-full aspect-[16/10] object-cover"
              />
              <div className="border-t border-outline-variant bg-surface-container px-4 py-3 flex items-center justify-between gap-4">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">
                  EDITION 01 · DESK, EDC &amp; TECH
                </span>
                <span className="font-label text-label-sm text-on-surface uppercase">
                  FREE DELIVERY &gt; ₹999
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Catalogue Controls & Grid */}
        <section id="catalogue" className="flex flex-col gap-6 scroll-mt-24">
          {/* Controls Header */}
          <div className="flex flex-col gap-5 border-b border-outline-variant pb-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="font-label text-label-sm text-on-surface-variant uppercase">
                  CATALOGUE
                </span>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface mt-1">
                  All objects.
                </h2>
              </div>

              {/* Search Input */}
              <div className="relative w-full md:w-80">
                <Search
                  className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <label htmlFor="product-search-input" className="sr-only">
                  Search products
                </label>
                <input
                  id="product-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search lamps, chargers, wallets..."
                  className="w-full bg-surface-container border border-outline rounded-full pl-10 pr-9 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* Category Pills + Price Filter + Sort */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter by category">
                {CATEGORIES.map((category) => {
                  const active = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveCategory(category)}
                      className={`px-4 py-2 rounded-full font-body text-body-sm font-medium border transition-colors duration-state-change ${
                        active
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-container text-on-surface-variant border-outline-variant hover:border-primary hover:text-on-surface'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal
                    className="w-4 h-4 text-on-surface-variant"
                    aria-hidden="true"
                  />
                  <label htmlFor="price-filter" className="sr-only">
                    Filter by price
                  </label>
                  <select
                    id="price-filter"
                    value={priceFilterId}
                    onChange={(e) => setPriceFilterId(e.target.value)}
                    className="bg-surface-container border border-outline-variant rounded-full px-3.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-0"
                  >
                    {PRICE_FILTERS.map((pf) => (
                      <option key={pf.id} value={pf.id}>
                        {pf.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="sort-select" className="sr-only">
                    Sort products
                  </label>
                  <select
                    id="sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-surface-container border border-outline-variant rounded-full px-3.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-0"
                  >
                    <option value="featured">Sort: Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="discount">Highest Discount</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Active Filter Chips */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-label text-label-sm text-on-surface-variant uppercase tabular-nums">
                  {isLoading
                    ? 'LOADING OBJECTS...'
                    : `${filteredProducts.length} ${
                        filteredProducts.length === 1 ? 'OBJECT' : 'OBJECTS'
                      }`}
                </span>

                {activeCategory !== 'All' && (
                  <button
                    type="button"
                    onClick={() => setActiveCategory('All')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-surface-container-low border border-outline-variant font-label text-[11px] uppercase text-on-surface"
                  >
                    <span>{activeCategory}</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                )}

                {priceFilterId !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setPriceFilterId('all')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-surface-container-low border border-outline-variant font-label text-[11px] uppercase text-on-surface"
                  >
                    <span>{activePriceFilter.label}</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                )}

                {searchQuery.trim() !== '' && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-surface-container-low border border-outline-variant font-label text-[11px] uppercase text-on-surface"
                  >
                    <span>&ldquo;{searchQuery.trim()}&rdquo;</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                )}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="font-label text-label-sm uppercase text-on-surface underline underline-offset-4 hover:text-on-surface-variant"
                >
                  Clear all filters
                </button>
              )}
            </div>
          </div>

          {/* Grid States: Skeleton -> Empty -> Products */}
          {isLoading ? (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              aria-busy="true"
              aria-label="Loading products"
            >
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-surface-container border border-outline-variant rounded overflow-hidden animate-pulse"
                >
                  <div className="aspect-square bg-surface-container-low" />
                  <div className="p-4 flex flex-col gap-3">
                    <div className="h-3 w-20 bg-surface-container-high rounded-sm" />
                    <div className="h-5 w-3/4 bg-surface-container-high rounded-sm" />
                    <div className="h-4 w-1/2 bg-surface-container-low rounded-sm" />
                    <div className="h-10 w-full bg-surface-container-low rounded-full mt-2" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-surface-container border border-outline-variant rounded py-16 px-6 text-center flex flex-col items-center gap-4">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                NO MATCHES FOUND
              </span>
              <h3 className="font-headline text-headline-md text-on-surface">
                No objects match your filters.
              </h3>
              <p className="font-body text-body-md text-on-surface-variant max-w-md">
                Try clearing your search query or switching back to all categories to explore
                all 12 SILQ objects.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-2 px-6 py-3 rounded-full bg-primary text-on-primary font-body text-label-lg hover:bg-near-black/90"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => {
                const discountPct = getDiscountPercent(product.price, product.mrp);
                const isWishlisted = wishlist.includes(product.id);
                const chosenVariant = selectedVariants[product.id] || product.variants[0];
                const isQuickAddOpen = quickAddProductId === product.id;

                return (
                  <article
                    key={product.id}
                    className="group bg-surface-container border border-outline-variant rounded flex flex-col justify-between overflow-hidden hover:border-primary transition-colors duration-state-change"
                  >
                    <div>
                      {/* Image Container */}
                      <div className="relative aspect-square bg-surface-container-low overflow-hidden">
                        <button
                          type="button"
                          onClick={() => openQuickView(product)}
                          className="block w-full h-full text-left focus-visible:outline-offset-[-2px]"
                          aria-label={`View details for ${product.name}`}
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-surface-enter"
                          />
                        </button>

                        {/* Discount Badge */}
                        <span className="absolute top-3 left-3 px-2 py-0.5 rounded-sm bg-accent text-on-accent font-label text-[11px] uppercase tabular-nums">
                          {discountPct}% OFF
                        </span>

                        {/* Wishlist Toggle */}
                        <button
                          type="button"
                          aria-pressed={isWishlisted}
                          aria-label={
                            isWishlisted
                              ? `Remove ${product.name} from wishlist`
                              : `Add ${product.name} to wishlist`
                          }
                          onClick={() => toggleWishlist(product.id)}
                          className={`absolute top-3 right-3 w-9 h-9 rounded-full border flex items-center justify-center transition-colors duration-state-change ${
                            isWishlisted
                              ? 'bg-primary text-on-primary border-primary'
                              : 'bg-surface-container/90 text-on-surface border-outline-variant hover:border-primary'
                          }`}
                        >
                          <Heart
                            className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      {/* Card Body */}
                      <div className="p-4 flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-label text-[11px] text-on-surface-variant uppercase">
                            {product.brand}
                          </span>
                          <span className="font-label text-[11px] text-on-surface-variant uppercase">
                            {product.category}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => openQuickView(product)}
                          className="text-left font-headline text-title-md text-on-surface hover:underline underline-offset-4"
                        >
                          {product.name}
                        </button>

                        <div className="flex items-baseline gap-2 pt-0.5">
                          <span className="font-headline text-title-md text-on-surface tabular-nums">
                            {formatINR(product.price)}
                          </span>
                          <span className="font-body text-body-sm text-on-surface-variant line-through tabular-nums">
                            {formatINR(product.mrp)}
                          </span>
                          <span className="font-label text-[11px] text-success uppercase">
                            ({discountPct}% off)
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Variant Quick Add Footer */}
                    <div className="px-4 pb-4 pt-1 flex flex-col gap-2.5">
                      {isQuickAddOpen ? (
                        <div className="bg-surface-container-low border border-outline-variant rounded p-3 flex flex-col gap-2.5">
                          <div className="flex items-center justify-between">
                            <span className="font-label text-[11px] text-on-surface-variant uppercase">
                              Choose finish
                            </span>
                            <button
                              type="button"
                              onClick={() => setQuickAddProductId(null)}
                              aria-label="Close variant selector"
                              className="text-on-surface-variant hover:text-on-surface"
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {product.variants.map((variant) => (
                              <button
                                key={variant}
                                type="button"
                                onClick={() =>
                                  setSelectedVariants((prev) => ({
                                    ...prev,
                                    [product.id]: variant,
                                  }))
                                }
                                className={`px-2.5 py-1 rounded-full font-body text-body-sm border transition-colors ${
                                  chosenVariant === variant
                                    ? 'bg-primary text-on-primary border-primary'
                                    : 'bg-surface-container text-on-surface border-outline-variant hover:border-primary'
                                }`}
                              >
                                {variant}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              addToBag(product.id, chosenVariant, 1);
                              setQuickAddProductId(null);
                            }}
                            className="w-full py-2 rounded-full bg-accent text-on-accent font-body text-body-sm font-semibold hover:brightness-95 transition"
                          >
                            Add {chosenVariant} — {formatINR(product.price)}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setQuickAddProductId(product.id)}
                          className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full border border-outline bg-surface-container text-on-surface font-body text-label-lg hover:bg-primary hover:text-on-primary hover:border-primary transition-colors duration-state-change"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                          <span>Quick Add</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Product Quick-View Modal */}
      {detailProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-view-title"
        >
          <div
            className="fixed inset-0 bg-near-black/45"
            onClick={() => setDetailProduct(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 bg-surface-container text-on-surface border border-outline-variant rounded-md max-w-3xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2">
            <div className="bg-surface-container-low relative">
              <img
                src={detailProduct.image}
                alt={detailProduct.name}
                className="w-full h-full max-h-96 md:max-h-none object-cover"
              />
              <span className="absolute top-4 left-4 px-2.5 py-1 rounded-sm bg-accent text-on-accent font-label text-label-sm uppercase">
                {getDiscountPercent(detailProduct.price, detailProduct.mrp)}% OFF
              </span>
            </div>

            <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      {detailProduct.brand} · {detailProduct.category}
                    </span>
                    <h2
                      id="quick-view-title"
                      className="font-headline text-headline-md text-on-surface mt-1"
                    >
                      {detailProduct.name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDetailProduct(null)}
                    aria-label="Close product view"
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-outline-variant text-on-surface shrink-0"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-baseline gap-2.5">
                  <span className="font-headline text-headline-md text-on-surface tabular-nums">
                    {formatINR(detailProduct.price)}
                  </span>
                  <span className="font-body text-body-md text-on-surface-variant line-through tabular-nums">
                    {formatINR(detailProduct.mrp)}
                  </span>
                </div>

                <p className="font-body text-body-md text-on-surface-variant">
                  {detailProduct.tagline}
                </p>

                <ul className="flex flex-wrap gap-2 pt-1">
                  {detailProduct.specs.map((spec) => (
                    <li
                      key={spec}
                      className="px-2.5 py-1 rounded-sm bg-surface-container-low border border-outline-variant font-label text-[11px] uppercase text-on-surface"
                    >
                      {spec}
                    </li>
                  ))}
                </ul>

                <div className="pt-2 flex flex-col gap-2">
                  <span className="font-label text-label-sm text-on-surface uppercase">
                    Variant
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {detailProduct.variants.map((variant) => {
                      const active =
                        (selectedVariants[detailProduct.id] || detailProduct.variants[0]) ===
                        variant;
                      return (
                        <button
                          key={variant}
                          type="button"
                          onClick={() =>
                            setSelectedVariants((prev) => ({
                              ...prev,
                              [detailProduct.id]: variant,
                            }))
                          }
                          className={`px-3.5 py-1.5 rounded-full font-body text-body-sm border transition-colors ${
                            active
                              ? 'bg-primary text-on-primary border-primary'
                              : 'bg-surface-container text-on-surface border-outline-variant hover:border-primary'
                          }`}
                        >
                          {variant}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2 border-t border-outline-variant">
                <div className="inline-flex items-center border border-outline-variant rounded-full bg-surface-container-low">
                  <button
                    type="button"
                    onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-9 h-10 flex items-center justify-center text-on-surface"
                  >
                    -
                  </button>
                  <span className="px-2.5 font-label text-label-md tabular-nums">
                    {detailQty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDetailQty((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="w-9 h-10 flex items-center justify-center text-on-surface"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const chosen =
                      selectedVariants[detailProduct.id] || detailProduct.variants[0];
                    addToBag(detailProduct.id, chosen, detailQty);
                    setDetailProduct(null);
                  }}
                  className="flex-1 py-3 px-6 rounded-full bg-primary text-on-primary font-body text-label-lg hover:bg-near-black/90 transition-colors tabular-nums"
                >
                  Add to bag — {formatINR(detailProduct.price * detailQty)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
