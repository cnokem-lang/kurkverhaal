'use client';
// Cart lives in the browser. Prices are always re-checked on the server.
import { useEffect, useState } from 'react';

const KEY = 'kv_cart_v1';
const EVENT = 'kv-cart';

export function readCart() {
  try {
    const items = JSON.parse(window.localStorage.getItem(KEY) || '[]');
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

export function writeCart(items) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(items));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

export function addToCart(item) {
  writeCart([...readCart(), { ...item, key: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }]);
}

export function useCart() {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sync = () => setItems(readCart());
    sync();
    setReady(true);
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return { items, ready, setItems: writeCart };
}

export const euro = (cents) =>
  new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format((cents || 0) / 100);
