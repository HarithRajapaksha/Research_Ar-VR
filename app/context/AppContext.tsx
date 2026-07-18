'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api, Cart, CartItem, getToken, getCurrentUser, clearToken, setToken, setCurrentUser } from '../api';

interface AppContextType {
  user: { username: string; role: string } | null;
  cart: Cart;
  wishlist: number[];
  isCartOpen: boolean;
  cartLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  googleLogin: (idToken: string) => Promise<void>;
  logout: () => void;
  addToCart: (itemId: number, quantity?: number) => Promise<void>;
  updateCartQty: (cartItemId: number, quantity: number) => Promise<void>;
  removeFromCart: (cartItemId: number) => Promise<void>;
  toggleWishlist: (itemId: number) => void;
  openCart: () => void;
  closeCart: () => void;
  fetchCart: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppContextProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<{ username: string; role: string } | null>(null);
  const [cart, setCart] = useState<Cart>({ items: [] });
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);
  
  const router = useRouter();

  // Load initial state from localStorage
  useEffect(() => {
    const currentUser = getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }

    const savedWishlist = localStorage.getItem('jewelry_shop_wishlist');
    if (savedWishlist) {
      try {
        setWishlist(JSON.parse(savedWishlist));
      } catch (e) {
        console.error('Error loading wishlist from storage:', e);
      }
    }
  }, []);

  // Fetch cart whenever user updates
  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      setCart({ items: [] });
    }
  }, [user]);

  const fetchCart = async () => {
    if (!getToken()) return;
    try {
      const currentCart = await api.cart.get();
      setCart(currentCart);
    } catch (err) {
      console.error('Error loading cart:', err);
    }
  };

  const login = async (username: string, password: string) => {
    const data = await api.auth.login(username, password);
    setUser({ username: data.username, role: data.role });
  };

  const register = async (username: string, password: string) => {
    const data = await api.auth.register(username, password);
    setUser({ username: data.username, role: data.role });
  };

  const googleLogin = async (idToken: string) => {
    const data = await api.auth.googleLogin(idToken);
    setUser({ username: data.username, role: data.role });
  };

  const logout = () => {
    clearToken();
    setUser(null);
    setCart({ items: [] });
    router.push('/');
  };

  const addToCart = async (itemId: number, quantity = 1) => {
    if (!getToken()) {
      router.push('/login');
      return;
    }
    setCartLoading(true);
    try {
      const updatedCart = await api.cart.add(itemId, quantity);
      setCart(updatedCart);
      setIsCartOpen(true); // Auto-open cart drawer
    } catch (err: any) {
      throw new Error(err.message || 'Failed to add item to cart');
    } finally {
      setCartLoading(false);
    }
  };

  const updateCartQty = async (cartItemId: number, quantity: number) => {
    if (quantity < 1) return;
    setCartLoading(true);
    try {
      const updatedCart = await api.cart.update(cartItemId, quantity);
      setCart(updatedCart);
    } catch (err: any) {
      throw new Error(err.message || 'Failed to update quantity');
    } finally {
      setCartLoading(false);
    }
  };

  const removeFromCart = async (cartItemId: number) => {
    setCartLoading(true);
    try {
      const updatedCart = await api.cart.remove(cartItemId);
      setCart(updatedCart);
    } catch (err: any) {
      throw new Error(err.message || 'Failed to remove item');
    } finally {
      setCartLoading(false);
    }
  };

  const toggleWishlist = (itemId: number) => {
    let updated;
    if (wishlist.includes(itemId)) {
      updated = wishlist.filter(id => id !== itemId);
    } else {
      updated = [...wishlist, itemId];
    }
    setWishlist(updated);
    localStorage.setItem('jewelry_shop_wishlist', JSON.stringify(updated));
  };

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  return (
    <AppContext.Provider
      value={{
        user,
        cart,
        wishlist,
        isCartOpen,
        cartLoading,
        login,
        register,
        googleLogin,
        logout,
        addToCart,
        updateCartQty,
        removeFromCart,
        toggleWishlist,
        openCart,
        closeCart,
        fetchCart
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppContextProvider');
  }
  return context;
}
