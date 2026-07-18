const API_BASE_URL = 'http://localhost:5248';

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

// Token helper
export const getToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('jewelry_shop_token');
  }
  return null;
};

export const setToken = (token: string) => {
  localStorage.setItem('jewelry_shop_token', token);
};

export const clearToken = () => {
  localStorage.removeItem('jewelry_shop_token');
  localStorage.removeItem('jewelry_shop_user');
};

export const getCurrentUser = (): { username: string; role: string } | null => {
  if (typeof window !== 'undefined') {
    const userStr = localStorage.getItem('jewelry_shop_user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
  }
  return null;
};

export const setCurrentUser = (username: string, role: string) => {
  localStorage.setItem('jewelry_shop_user', JSON.stringify({ username, role }));
};

// Fetch wrapper with auth header
async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers || {});

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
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
      setToken(data.token);
      setCurrentUser(data.username, data.role);
      return data;
    },
    register: async (username: string, password: string): Promise<User> => {
      const data = await apiFetch<User>('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      setToken(data.token);
      setCurrentUser(data.username, data.role);
      return data;
    },
    googleLogin: async (idToken: string): Promise<User> => {
      const data = await apiFetch<User>('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });
      setToken(data.token);
      setCurrentUser(data.username, data.role);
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
