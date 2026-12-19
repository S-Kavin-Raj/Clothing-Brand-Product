import "@fontsource-variable/inter";
import "@fontsource-variable/playfair-display";
import "./global.css";
import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Route, Routes, useLocation } from "react-router-dom";
import { storeName } from "@ds/brands";
import { Layout } from "./components/Layout";
import { EmptyState, QuickAddModal, SizeGuideModal, Toast } from "./components/Overlays";
import { AccountPage, AddressesPage, AuthPage } from "./pages/Account";
import { BrandHubPage } from "./pages/BrandHub";
import { BagPage, CheckoutPage, PaymentProcessingPage } from "./pages/CartCheckout";
import { CatalogPage } from "./pages/Catalog";
import { HomePage } from "./pages/Home";
import { AboutPage, ContactPage, PolicyPage } from "./pages/InfoPages";
import { OrderDetailPage, OrdersPage, WishlistPage } from "./pages/Orders";
import { ProductDetailPage } from "./pages/ProductDetail";
import { StoreProvider } from "./store";

export function AppRoutes() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    const segment = pathname.split("/").filter(Boolean).pop();
    const label = segment ? segment[0].toUpperCase() + segment.slice(1).replaceAll("-", " ") : "";
    document.title = label ? `${label} | ${storeName}` : storeName;
  }, [pathname]);

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/brands/:brand" element={<BrandHubPage />} />
        <Route path="/shop" element={<CatalogPage />} />
        <Route path="/shop/:category" element={<CatalogPage />} />
        <Route path="/collections/:slug" element={<CatalogPage />} />
        <Route path="/search" element={<CatalogPage isSearch />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/bag" element={<BagPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/checkout/processing" element={<PaymentProcessingPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/orders/:ref/confirmed" element={<OrderDetailPage confirmed />} />
        <Route path="/orders/:ref" element={<OrderDetailPage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/forgot-password" element={<AuthPage mode="forgot" />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/account/addresses" element={<AddressesPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/info/:policy" element={<PolicyPage />} />
        <Route path="*" element={<EmptyState title="Page not found" ctaTo="/" ctaLabel="Go Home" />} />
      </Routes>
      <QuickAddModal />
      <SizeGuideModal />
      <Toast />
    </Layout>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HashRouter>
      <StoreProvider>
        <AppRoutes />
      </StoreProvider>
    </HashRouter>
  </StrictMode>,
);
