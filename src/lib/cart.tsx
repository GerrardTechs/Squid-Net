'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api';
import { errorText, useAuth } from './auth';

export type CartItem = {
  productId: string;
  name: string;
  image: string | null;
  sellingPrice: number;
  quantity: number;
  availableStock: number;
  isAvailable: boolean;
};

export type Cart = {
  subtotal: number;
  items: CartItem[];
};

type Ctx = {
  cart: Cart | null;
  count: number;
  send: (method: string, path?: string, body?: object) => Promise<string | null>;
};

const CartContext = createContext<Ctx | null>(null);
export const useCart = () => useContext(CartContext)!;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);

  const send: Ctx['send'] = useCallback(async (method, path = '', body) => {
    try {
      const r = await api<Cart>(`/api/cart${path}`, {
        method,
        ...(body && { body: JSON.stringify(body) }),
      });
      if (!r.success) return errorText(r);
      setCart(r.data);
      return null;
    } catch {
      return 'Server tidak bisa dihubungi.';
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'CUSTOMER') {
      void send('GET');
    } else {
      setCart(null);
    }
  }, [user, send]);

  const count = cart?.items.reduce((n, i) => n + i.quantity, 0) ?? 0;
  return <CartContext.Provider value={{ cart, count, send }}>{children}</CartContext.Provider>;
}
