import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  Shield,
  ShoppingBag,
  User as UserIcon,
  X,
} from 'lucide-react';
import { LuxoraMonogram } from './LuxoraMonogram';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const EXPLORE_DROPDOWN = [
  { label: 'Living Room', to: '/designs?room=Living+Room' },
  { label: 'Bedroom', to: '/designs?room=Bedroom' },
  { label: 'Modular Kitchen', to: '/designs?room=Modular+Kitchen' },
  { label: 'Dining Room', to: '/designs?room=Dining+Room' },
  { label: 'Bathroom', to: '/designs?room=Bathroom' },
  { label: 'Balcony', to: '/designs?room=Balcony' },
  { label: 'Home Office', to: '/designs?room=Home+Office' },
  { label: 'Kids Room', to: '/designs?room=Kids+Room' },
  { label: 'Full Home Interiors', to: '/designs' },
];

const SHOP_DROPDOWN = [
  { label: 'All Collections', to: '/shop' },
  { label: 'Living Room Furniture', to: '/shop?category=Living+Room' },
  { label: 'Bedroom & Wardrobes', to: '/shop?category=Bedroom' },
  { label: 'Kitchen & Dining', to: '/shop?category=Kitchen' },
  { label: 'Luxury Lighting', to: '/shop?category=Lighting' },
  { label: 'Home Decor & Rugs', to: '/shop?category=Home+Decor' },
  { label: 'Bathroom Vanities & Fixtures', to: '/shop?category=Bathroom' },
  { label: 'Study & Consoles', to: '/shop?category=Other+Furniture' },
];

export function Navbar({ onOpenSearch }: { onOpenSearch: () => void }) {
  const { user, isAdmin, openAuthModal } = useAuth();
  const { totalCount, wishlist, setCartOpen } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'explore' | 'shop' | null>(null);
  const location = useLocation();

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <header className="sticky top-0 z-40 bg-[#050705]/95 backdrop-blur-md border-b border-[#C99A42]/25">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-3 shrink-0 whitespace-nowrap group"
          onClick={() => setMobileOpen(false)}
        >
          <LuxoraMonogram size={38} />
          <div className="flex flex-col leading-none">
            <span className="font-serif-display text-lg lg:text-xl font-semibold tracking-[0.16em] text-[#E8C77E] group-hover:text-[#F3EBDD] transition-colors">
              LUXORA
            </span>
            <span className="text-[9px] tracking-[0.28em] uppercase text-[#BDB8AA] mt-0.5">
              Interiors
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex items-center gap-6 text-[13px] font-medium text-[#F3EBDD]/90">
          <Link
            to="/"
            className={`whitespace-nowrap shrink-0 py-2 border-b transition-colors ${
              isActive('/') ? 'border-[#C99A42] text-[#E8C77E]' : 'border-transparent hover:text-[#E8C77E]'
            }`}
          >
            Home
          </Link>

          {/* Explore Designs Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('explore')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <Link
              to="/designs"
              className={`flex items-center gap-1 whitespace-nowrap shrink-0 py-2 border-b transition-colors ${
                isActive('/designs') ? 'border-[#C99A42] text-[#E8C77E]' : 'border-transparent hover:text-[#E8C77E]'
              }`}
            >
              <span>Explore Designs</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#C99A42]" />
            </Link>
            {openMenu === 'explore' && (
              <div className="absolute left-0 top-full pt-2 w-60 z-50">
                <div className="bg-[#0A1710] border border-[#C99A42]/30 rounded-md py-2 shadow-2xl">
                  {EXPLORE_DROPDOWN.map((item) => (
                    <Link
                      key={item.label}
                      to={item.to}
                      onClick={() => setOpenMenu(null)}
                      className="block px-4 py-2 text-xs text-[#F3EBDD]/90 hover:bg-[#10251A] hover:text-[#E8C77E] transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            to="/design-your-home"
            className={`whitespace-nowrap shrink-0 py-2 border-b transition-colors ${
              isActive('/design-your-home')
                ? 'border-[#C99A42] text-[#E8C77E]'
                : 'border-transparent hover:text-[#E8C77E]'
            }`}
          >
            Design Your Home
          </Link>

          <Link
            to="/ai-designer"
            className={`whitespace-nowrap shrink-0 py-2 border-b transition-colors ${
              isActive('/ai-designer')
                ? 'border-[#C99A42] text-[#E8C77E]'
                : 'border-transparent hover:text-[#E8C77E]'
            }`}
          >
            AI Room Designer
          </Link>

          {/* Shop Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('shop')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <Link
              to="/shop"
              className={`flex items-center gap-1 whitespace-nowrap shrink-0 py-2 border-b transition-colors ${
                isActive('/shop') ? 'border-[#C99A42] text-[#E8C77E]' : 'border-transparent hover:text-[#E8C77E]'
              }`}
            >
              <span>Shop</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#C99A42]" />
            </Link>
            {openMenu === 'shop' && (
              <div className="absolute left-0 top-full pt-2 w-64 z-50">
                <div className="bg-[#0A1710] border border-[#C99A42]/30 rounded-md py-2 shadow-2xl">
                  {SHOP_DROPDOWN.map((item) => (
                    <Link
                      key={item.label}
                      to={item.to}
                      onClick={() => setOpenMenu(null)}
                      className="block px-4 py-2 text-xs text-[#F3EBDD]/90 hover:bg-[#10251A] hover:text-[#E8C77E] transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            to="/services"
            className={`whitespace-nowrap shrink-0 py-2 border-b transition-colors ${
              isActive('/services') || isActive('/packages')
                ? 'border-[#C99A42] text-[#E8C77E]'
                : 'border-transparent hover:text-[#E8C77E]'
            }`}
          >
            Services
          </Link>

          <Link
            to="/about"
            className={`whitespace-nowrap shrink-0 py-2 border-b transition-colors ${
              isActive('/about') ? 'border-[#C99A42] text-[#E8C77E]' : 'border-transparent hover:text-[#E8C77E]'
            }`}
          >
            About Us
          </Link>

          <Link
            to="/contact"
            className={`whitespace-nowrap shrink-0 py-2 border-b transition-colors ${
              isActive('/contact') ? 'border-[#C99A42] text-[#E8C77E]' : 'border-transparent hover:text-[#E8C77E]'
            }`}
          >
            Contact
          </Link>
        </nav>

        {/* Action Icons */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Global Search"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#F3EBDD]/85 hover:text-[#E8C77E] hover:bg-[#10251A] transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>

          <Link
            to="/dashboard?tab=wishlist"
            aria-label="Wishlist"
            className="relative w-10 h-10 rounded-full flex items-center justify-center text-[#F3EBDD]/85 hover:text-[#E8C77E] hover:bg-[#10251A] transition-colors"
          >
            <Heart className="w-4 h-4" />
            {wishlist.length > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#C99A42] text-[#050705] text-[10px] font-bold flex items-center justify-center tabular-nums">
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Shopping Bag"
            className="relative w-10 h-10 rounded-full flex items-center justify-center text-[#F3EBDD]/85 hover:text-[#E8C77E] hover:bg-[#10251A] transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            {totalCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#C99A42] text-[#050705] text-[10px] font-bold flex items-center justify-center tabular-nums">
                {totalCount}
              </span>
            )}
          </button>

          {isAdmin && (
            <Link
              to="/admin"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#C99A42]/45 text-xs font-medium text-[#E8C77E] hover:bg-[#C99A42]/10 whitespace-nowrap shrink-0"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin</span>
            </Link>
          )}

          {user ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded border border-[#C99A42]/40 bg-[#10251A] text-xs font-medium text-[#F3EBDD] hover:border-[#E8C77E] transition-colors whitespace-nowrap shrink-0"
            >
              <UserIcon className="w-3.5 h-3.5 text-[#C99A42]" />
              <span className="hidden sm:inline max-w-[110px] truncate">
                {user.displayName || 'Dashboard'}
              </span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="btn-gold-gradient px-4 py-2 rounded text-xs font-semibold tracking-wide whitespace-nowrap shrink-0 transition-transform active:scale-[0.98]"
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="xl:hidden w-10 h-10 rounded flex items-center justify-center text-[#E8C77E] hover:bg-[#10251A]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="xl:hidden bg-[#07130D] border-t border-[#C99A42]/20 max-h-[80vh] overflow-y-auto px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Link to="/" onClick={() => setMobileOpen(false)} className="py-2 text-[#F3EBDD] hover:text-[#E8C77E]">
              Home
            </Link>
            <Link to="/design-your-home" onClick={() => setMobileOpen(false)} className="py-2 text-[#E8C77E] font-medium">
              Design Your Home
            </Link>
            <Link to="/designs" onClick={() => setMobileOpen(false)} className="py-2 text-[#F3EBDD] hover:text-[#E8C77E]">
              Explore Designs
            </Link>
            <Link to="/ai-designer" onClick={() => setMobileOpen(false)} className="py-2 text-[#F3EBDD] hover:text-[#E8C77E]">
              AI Room Designer
            </Link>
            <Link to="/shop" onClick={() => setMobileOpen(false)} className="py-2 text-[#F3EBDD] hover:text-[#E8C77E]">
              Shop Furniture
            </Link>
            <Link to="/cart" onClick={() => setMobileOpen(false)} className="py-2 text-[#F3EBDD] hover:text-[#E8C77E]">
              Shopping Cart
            </Link>
            <Link to="/packages" onClick={() => setMobileOpen(false)} className="py-2 text-[#F3EBDD] hover:text-[#E8C77E]">
              Design Packages
            </Link>
            <Link to="/services" onClick={() => setMobileOpen(false)} className="py-2 text-[#F3EBDD] hover:text-[#E8C77E]">
              Services &amp; Booking
            </Link>
            <Link to="/about" onClick={() => setMobileOpen(false)} className="py-2 text-[#F3EBDD] hover:text-[#E8C77E]">
              About Us
            </Link>
            <Link to="/contact" onClick={() => setMobileOpen(false)} className="py-2 text-[#F3EBDD] hover:text-[#E8C77E]">
              Contact
            </Link>
            {isAdmin && (
              <Link to="/admin" onClick={() => setMobileOpen(false)} className="py-2 text-[#E8C77E] font-medium">
                Admin Console
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
