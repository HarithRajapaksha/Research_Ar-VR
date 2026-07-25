import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const DEFAULT_BASE_URL = Platform.select({
  ios: 'http://localhost:5248',
  android: 'http://10.0.2.2:5248',
  default: 'http://localhost:5248',
});

const BASE_URL_STORAGE_KEY = 'jewelry_shop_api_base_url';
const TOKEN_STORAGE_KEY = 'jewelry_shop_token';
const USER_STORAGE_KEY = 'jewelry_shop_user';

export interface User {
  username: string;
  role: string;
  token: string;
}

export interface Category {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
}

export interface Item {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrls: string[];
  categoryId: number;
  categoryName: string;
}

export interface CartItem {
  cartItemId: number;
  itemId: number;
  itemName: string;
  itemDescription: string;
  itemPrice: number;
  imageUrls: string[];
  quantity: number;
}

export interface Cart {
  items: CartItem[];
}

// Dynamic Base URL helpers
export const getApiBaseUrl = async (): Promise<string> => {
  try {
    const stored = await AsyncStorage.getItem(BASE_URL_STORAGE_KEY);
    return stored || DEFAULT_BASE_URL;
  } catch {
    return DEFAULT_BASE_URL;
  }
};

export const setApiBaseUrl = async (url: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(BASE_URL_STORAGE_KEY, url);
  } catch (err) {
    console.error('Error saving API Base URL:', err);
  }
};

// Token & User session helpers
export const getToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
};

export const setToken = async (token: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch (err) {
    console.error('Error saving token:', err);
  }
};

export const clearToken = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
    await AsyncStorage.removeItem(USER_STORAGE_KEY);
  } catch (err) {
    console.error('Error clearing token:', err);
  }
};

export const getCurrentUser = async (): Promise<{ username: string; role: string } | null> => {
  try {
    const userStr = await AsyncStorage.getItem(USER_STORAGE_KEY);
    if (userStr) {
      return JSON.parse(userStr);
    }
  } catch {
    return null;
  }
  return null;
};

export const setCurrentUser = async (username: string, role: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify({ username, role }));
  } catch (err) {
    console.error('Error saving current user:', err);
  }
};

// Fetch wrapper with dynamic auth header and base URL
async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const baseUrl = await getApiBaseUrl();
  const token = await getToken();
  
  const reqHeaders: Record<string, string> = {};

  if (options.headers) {
    if (options.headers instanceof Headers) {
      options.headers.forEach((value, key) => {
        reqHeaders[key] = value;
      });
    } else if (Array.isArray(options.headers)) {
      options.headers.forEach(([key, value]) => {
        reqHeaders[key] = value;
      });
    } else {
      Object.assign(reqHeaders, options.headers);
    }
  }

  if (token) {
    reqHeaders['Authorization'] = `Bearer ${token}`;
  }

  const url = `${baseUrl.trim()}${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers: reqHeaders,
  });

  if (!response.ok) {
    let errorMsg = 'An error occurred';
    try {
      const errData = await response.text();
      errorMsg = errData || response.statusText;
    } catch {
      errorMsg = response.statusText;
    }
    throw new Error(errorMsg);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json() as Promise<T>;
}

export const api = {
  // Auth
  auth: {
    login: async (username: string, password: string): Promise<User> => {
      const data = await apiFetch<User>('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      await setToken(data.token);
      await setCurrentUser(data.username, data.role);
      return data;
    },
    register: async (username: string, password: string): Promise<User> => {
      const data = await apiFetch<User>('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      await setToken(data.token);
      await setCurrentUser(data.username, data.role);
      return data;
    },
    googleLogin: async (idToken: string): Promise<User> => {
      const data = await apiFetch<User>('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });
      await setToken(data.token);
      await setCurrentUser(data.username, data.role);
      return data;
    },
  },

  // Categories
  categories: {
    list: () => apiFetch<Category[]>('/api/category'),
    get: (id: number) => apiFetch<Category>(`/api/category/${id}`),
    create: async (formData: FormData): Promise<Category> => {
      return apiFetch<Category>('/api/category', {
        method: 'POST',
        body: formData,
      });
    },
    update: async (id: number, formData: FormData): Promise<void> => {
      return apiFetch<void>(`/api/category/${id}`, {
        method: 'PUT',
        body: formData,
      });
    },
    delete: (id: number) => apiFetch<void>(`/api/category/${id}`, { method: 'DELETE' }),
  },

  // Items (Products)
  items: {
    list: (categoryId?: number) => {
      const query = categoryId !== undefined ? `?categoryId=${categoryId}` : '';
      return apiFetch<Item[]>(`/api/item${query}`);
    },
    get: (id: number) => apiFetch<Item>(`/api/item/${id}`),
    create: async (formData: FormData): Promise<Item> => {
      return apiFetch<Item>('/api/item', {
        method: 'POST',
        body: formData,
      });
    },
    update: async (id: number, formData: FormData): Promise<void> => {
      return apiFetch<void>(`/api/item/${id}`, {
        method: 'PUT',
        body: formData,
      });
    },
    delete: (id: number) => apiFetch<void>(`/api/item/${id}`, { method: 'DELETE' }),
  },

  // Shopping Cart
  cart: {
    get: () => apiFetch<Cart>('/api/cart'),
    add: (itemId: number, quantity: number) => apiFetch<Cart>('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId, quantity }),
    }),
    update: (cartItemId: number, quantity: number) => apiFetch<Cart>(`/api/cart/${cartItemId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity }),
    }),
    remove: (cartItemId: number) => apiFetch<Cart>(`/api/cart/${cartItemId}`, {
      method: 'DELETE',
    }),
  },
};
