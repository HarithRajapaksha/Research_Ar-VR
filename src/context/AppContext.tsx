import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  api, 
  Cart, 
  getToken, 
  getCurrentUser, 
  clearToken, 
  getApiBaseUrl, 
  setApiBaseUrl 
} from '../api/api';

interface AppContextType {
  user: { username: string; role: string } | null;
  isReady: boolean;
  cart: Cart;
  wishlist: number[];
  cartLoading: boolean;
  apiBaseUrl: string;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  googleLogin: (idToken: string) => Promise<void>;
  logout: () => void;
  addToCart: (itemId: number, quantity?: number) => Promise<void>;
  updateCartQty: (cartItemId: number, quantity: number) => Promise<void>;
  removeFromCart: (cartItemId: number) => Promise<void>;
  toggleWishlist: (itemId: number) => Promise<void>;
  fetchCart: () => Promise<void>;
  updateApiBaseUrl: (url: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppContextProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<{ username: string; role: string } | null>(null);
  // isReady = true once we've loaded user/token from storage on startup
  const [isReady, setIsReady] = useState(false);
  const [cart, setCart] = useState<Cart>({ items: [] });
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [cartLoading, setCartLoading] = useState(false);
  const [apiBaseUrl, setApiBaseUrlState] = useState('');
  
  const router = useRouter();

  // Load initial state from storage on mount
  useEffect(() => {
    async function loadInitialState() {
      try {
        const [currentUser, activeUrl, savedWishlist] = await Promise.all([
          getCurrentUser(),
          getApiBaseUrl(),
          AsyncStorage.getItem('jewelry_shop_wishlist'),
        ]);

        if (currentUser) {
          setUser(currentUser);
        }
        setApiBaseUrlState(activeUrl);
        if (savedWishlist) {
          try {
            setWishlist(JSON.parse(savedWishlist));
          } catch {}
        }
      } catch (e) {
        console.error('Error loading initial state from storage:', e);
      } finally {
        // Always mark as ready so the app is unblocked
        setIsReady(true);
      }
    }
    loadInitialState();
  }, []);

  // Fetch cart whenever user or API URL updates
  useEffect(() => {
    if (user && apiBaseUrl) {
      fetchCart();
    } else {
      setCart({ items: [] });
    }
  }, [user, apiBaseUrl]);

  const fetchCart = async () => {
    const token = await getToken();
    if (!token) return;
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

  const logout = async () => {
    await clearToken();
    setUser(null);
    setCart({ items: [] });
    router.replace('/');
  };

  const addToCart = async (itemId: number, quantity = 1) => {
    // Check storage token — more reliable than user state which may not be
    // restored yet after a hot-reload or background re-launch
    const token = await getToken();
    if (!token) {
      throw new Error('AUTH_REQUIRED');
    }

    setCartLoading(true);
    try {
      const updatedCart = await api.cart.add(itemId, quantity);
      setCart(updatedCart);
      // Ensure user state is hydrated from storage if it got wiped
      if (!user) {
        const stored = await getCurrentUser();
        if (stored) setUser(stored);
      }
      router.navigate('/cart');
    } catch (err: any) {
      const msg: string = err.message || '';
      // Detect 401 Unauthorized from the backend
      if (
        msg.toLowerCase().includes('unauthorized') ||
        msg.includes('401') ||
        msg.toLowerCase().includes('you are not logged in')
      ) {
        throw new Error('AUTH_REQUIRED');
      }
      throw new Error(msg || 'Failed to add item to cart');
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

  const toggleWishlist = async (itemId: number) => {
    let updated;
    if (wishlist.includes(itemId)) {
      updated = wishlist.filter(id => id !== itemId);
    } else {
      updated = [...wishlist, itemId];
    }
    setWishlist(updated);
    try {
      await AsyncStorage.setItem('jewelry_shop_wishlist', JSON.stringify(updated));
    } catch (err) {
      console.error('Error saving wishlist:', err);
    }
  };

  const updateApiBaseUrl = async (url: string) => {
    await setApiBaseUrl(url);
    setApiBaseUrlState(url);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        isReady,
        cart,
        wishlist,
        cartLoading,
        apiBaseUrl,
        login,
        register,
        googleLogin,
        logout,
        addToCart,
        updateCartQty,
        removeFromCart,
        toggleWishlist,
        fetchCart,
        updateApiBaseUrl,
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
