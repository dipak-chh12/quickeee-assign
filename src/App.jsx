import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ProductListing from './pages/ProductListing';
import ShoppingBag from './pages/ShoppingBag';
import CouponsOffers from './pages/CouponsOffers';
import CheckoutPayment from './pages/CheckoutPayment';
import OrderSuccess from './pages/OrderSuccess';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<ProductListing />} />
        <Route path="/bag" element={<ShoppingBag />} />
        <Route path="/coupons" element={<CouponsOffers />} />
        <Route path="/checkout" element={<CheckoutPayment />} />
        <Route path="/success" element={<OrderSuccess />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
