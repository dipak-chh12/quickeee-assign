import Header from './Header';
import Footer from './Footer';
import Toast from './Toast';
import WishlistDrawer from './WishlistDrawer';

export default function Layout({ children, hasStickyMobileBar = false }) {
  return (
    <div
      className={`min-h-screen flex flex-col bg-surface text-on-surface ${
        hasStickyMobileBar ? 'pb-20 lg:pb-0' : ''
      }`}
    >
      <Header />
      <div className="flex-1 flex flex-col">{children}</div>
      <Footer />
      <WishlistDrawer />
      <Toast />
    </div>
  );
}
