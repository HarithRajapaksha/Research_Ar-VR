'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag,
  Heart,
  User as UserIcon,
  Settings,
  LogOut
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api, Category } from '../api';

export default function Header() {
  const { user, cart, wishlist, openCart, logout } = useApp();
  const [categories, setCategories] = useState<Category[]>([]);
  const router = useRouter();

  useEffect(() => {
    async function loadCategories() {
      try {
        const cats = await api.categories.list();
        setCategories(cats);
      } catch (err) {
        console.error('Failed to load categories in header:', err);
      }
    }
    loadCategories();
  }, []);

  const cartItemsCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="border-b border-brand-beige sticky top-0 bg-white/95 backdrop-blur-md z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Main Header Line */}
        <div className="flex items-center justify-between py-5 border-b border-brand-beige/50">

          {/* Left Info Links */}
          <div className="hidden md:flex items-center space-x-4 text-[11px] text-gray-500 tracking-wider">

          </div>

          {/* Center Luxury Branding */}
          <div className="flex-1 text-center md:absolute md:left-1/2 md:-translate-x-1/2">
            <Link href="/" className="inline-block">
              <h1 className="font-serif text-2xl sm:text-3xl tracking-[0.25em] text-brand-teal font-medium hover:opacity-85 transition-opacity">
                RANRU JEWELLERS
              </h1>
            </Link>
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center space-x-5 text-brand-teal">
            {/* User Session Dropdown */}
            {user ? (
              <div className="relative group flex items-center space-x-1 text-xs cursor-pointer py-1">
                <UserIcon className="w-4.5 h-4.5 text-brand-gold" />
                <span className="max-w-[80px] truncate font-medium hidden sm:inline text-gray-600">
                  {user.username}
                </span>
                {/* Hover Dropdown */}
                <div className="absolute right-0 top-full pt-2 hidden group-hover:block z-50">
                  <div className="bg-white border border-brand-beige shadow-xl rounded-md py-2 w-40 text-sm">
                    {user.role === 'Admin' && (
                      <Link
                        href="/admin"
                        className="flex items-center w-full px-4 py-2 hover:bg-brand-cream text-left text-gray-700"
                      >
                        <Settings className="w-4 h-4 mr-2 text-brand-gold" />
                        Admin Panel
                      </Link>
                    )}
                    <Link
                      href="/cart"
                      className="flex items-center w-full px-4 py-2 hover:bg-brand-cream text-left text-gray-700"
                    >
                      <ShoppingBag className="w-4 h-4 mr-2 text-brand-gold" />
                      View Checkout
                    </Link>
                    <button
                      onClick={logout}
                      className="flex items-center w-full px-4 py-2 hover:bg-brand-cream text-left text-red-600 border-t border-brand-beige/30 mt-1"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Log Out
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Link
                href="/login"
                className="hover:text-brand-gold transition-colors"
                aria-label="Login page"
              >
                <UserIcon className="w-5 h-5" />
              </Link>
            )}

            {/* Wishlist */}
            <button
              onClick={() => alert(`Wishlist contains ${wishlist.length} item(s) \nItems are favorited in local storage.`)}
              className="hover:text-brand-gold relative transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-brand-gold text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Shopping Cart Drawer Toggle */}
            <button
              onClick={openCart}
              className="hover:text-brand-gold relative transition-colors"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-brand-teal text-brand-cream text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {cartItemsCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Navigation Categories Row */}
        <nav className="flex items-center justify-center space-x-6 sm:space-x-8 py-3 text-xs tracking-[0.15em] font-medium text-gray-700 uppercase overflow-x-auto whitespace-nowrap scrollbar-none">
          <Link
            href="/"
            className="pb-1 border-b border-transparent transition-colors hover:text-brand-teal hover:border-brand-gold"
          >
            Storefront
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/?categoryId=${cat.id}`}
              className="pb-1 border-b border-transparent transition-colors hover:text-brand-teal hover:border-brand-gold"
            >
              {cat.name}
            </Link>
          ))}
          <Link
            href="/cart"
            className="pb-1 border-b border-transparent transition-colors hover:text-brand-teal hover:border-brand-gold"
          >
            Shopping Cart
          </Link>
        </nav>
      </div>
    </header>
  );
}
