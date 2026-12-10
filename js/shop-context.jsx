import React, { createContext, useContext, useEffect, useState } from 'react';
import { products } from './data.js';
import { calculateFinalPrice } from './main.js';

const ShopContext = createContext(null);
const find = id => products.find(p => p.id === id);
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function cleanCart(value) {
  if (!Array.isArray(value)) return [];
  const result = [];
  for (const row of value) {
    const product = find(row?.productId);
    if (!product?.isAvailable || !product.sizes.includes(row.size) || !Number.isInteger(row.quantity) || row.quantity < 1) continue;
    const previous = result.find(p => p.productId === row.productId && p.size === row.size);
    if (previous) previous.quantity = Math.min(10, previous.quantity + row.quantity);
    else result.push({ productId: row.productId, size: row.size, quantity: Math.min(10, row.quantity) });
  }
  return result;
}
export function ShopProvider({ children }) {
  const [favorites, setFavorites] = useState(() => {
    const stored = load('liniya-favorites', []);
    return Array.isArray(stored) ? [...new Set(stored.filter(id => find(id)))] : [];
  });
  const [cart, setCart] = useState(() => cleanCart(load('liniya-cart', [])));
  useEffect(() => { try { localStorage.setItem('liniya-favorites', JSON.stringify(favorites)); } catch {} }, [favorites]);
  useEffect(() => { try { localStorage.setItem('liniya-cart', JSON.stringify(cart)); } catch {} }, [cart]);
  function toggleFavorite(id) {
    if (!find(id)) return;
    setFavorites(previous => previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id]);
  }
  function addToCart(productId, size, quantity = 1) {
    const product = find(productId);
    if (!product?.isAvailable || !product.sizes.includes(size) || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) return;
    setCart(previous => cleanCart([...previous, { productId, size, quantity }]));
  }
  function changeQuantity(productId, size, quantity) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) return;
    setCart(previous => previous.map(row => row.productId === productId && row.size === size ? { ...row, quantity } : row));
  }
  function removeFromCart(productId, size) {
    setCart(previous => previous.filter(row => row.productId !== productId || row.size !== size));
  }
  const total = cart.reduce((sum, row) => {
    const product = find(row.productId);
    return sum + calculateFinalPrice(product.price, product.discountPercent) * row.quantity;
  }, 0);
  return <ShopContext.Provider value={{ favorites, toggleFavorite, cart, addToCart, changeQuantity, removeFromCart, total, count: cart.reduce((sum, row) => sum + row.quantity, 0) }}>{children}</ShopContext.Provider>;
}
export const useShop = () => useContext(ShopContext);
