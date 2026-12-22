import { Outlet } from 'react-router-dom';
import { CartDrawer } from '../components/cart/CartDrawer';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';

export function StorefrontLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-alabaster text-ink">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
