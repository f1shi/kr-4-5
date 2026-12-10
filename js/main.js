"use strict";

// ПР15: чистые функции используются и тестируются независимо от React.
function validAmount(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}
export function formatPrice(price) {
  if (!validAmount(price)) return "Некорректная сумма";
  return new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 2 }).format(price);
}
export function calculateDiscount(price, discountPercent) {
  if (!validAmount(price) || !validAmount(discountPercent) || discountPercent > 100) return NaN;
  return Math.round(price * discountPercent) / 100;
}
export function calculateFinalPrice(price, discountPercent) {
  if (!validAmount(price)) return NaN;
  return Math.round((price - calculateDiscount(price, discountPercent)) * 100) / 100;
}
export function getProductStatus(product) {
  if (!product || !product.isAvailable) return "Нет в наличии";
  if (product.isAvailable && product.discountPercent > 0) return "В наличии со скидкой";
  return "В наличии";
}
export function createProductSummary(product) {
  if (!product) return "Товар не найден";
  return `${product.name}: ${formatPrice(calculateFinalPrice(product.price, product.discountPercent))}. ${getProductStatus(product)}.`;
}
