import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-outline-variant bg-surface mt-auto">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex flex-col gap-1">
          <span className="font-headline text-title-md text-on-surface font-semibold">
            SILQ OBJECTS
          </span>
          <span className="font-body text-body-sm text-on-surface-variant">
            Everyday, reconsidered.
          </span>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
          <Link
            to="/"
            className="font-body text-body-sm text-on-surface-variant hover:text-on-surface transition-colors"
          >
            Catalogue
          </Link>
          <Link
            to="/bag"
            className="font-body text-body-sm text-on-surface-variant hover:text-on-surface transition-colors"
          >
            Shopping Bag
          </Link>
          <Link
            to="/coupons"
            className="font-body text-body-sm text-on-surface-variant hover:text-on-surface transition-colors"
          >
            Offers
          </Link>
          <Link
            to="/checkout"
            className="font-body text-body-sm text-on-surface-variant hover:text-on-surface transition-colors"
          >
            Checkout
          </Link>
        </nav>

        <p className="font-body text-body-sm text-on-surface font-medium">
          Made with ❤️ by Dipak
        </p>
      </div>
    </footer>
  );
}
