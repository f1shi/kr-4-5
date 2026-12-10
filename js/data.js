"use strict";

// ПР15: строки, числа, логические значения, массивы и вложенный объект.
export const products = [
  { id: "shirt", name: "Рубашка Oxford", category: "shirts", categoryName: "Рубашки", price: 3990, discountPercent: 10, isAvailable: true, image: "shirt.svg", color: "Голубой", material: "100% хлопок", sizes: ["S", "M", "L", "XL"], description: "Хлопковая рубашка свободного кроя. Плотная ткань Oxford держит форму и подходит для повседневных образов." },
  { id: "coat", name: "Пальто прямого кроя", category: "outerwear", categoryName: "Верхняя одежда", price: 12990, discountPercent: 0, isAvailable: true, image: "coat.svg", color: "Песочный", material: "70% шерсть, 30% полиэстер", sizes: ["S", "M", "L"], description: "Демисезонное пальто с подкладкой, глубокими карманами и лаконичным воротником." },
  { id: "tee", name: "Футболка Everyday", category: "basics", categoryName: "Базовая одежда", price: 1490, discountPercent: 0, isAvailable: true, image: "tee.svg", color: "Молочный", material: "100% хлопок", sizes: ["XS", "S", "M", "L", "XL"], description: "Базовая футболка из мягкого хлопкового джерси с круглым вырезом и прямой посадкой." },
  { id: "linen", name: "Рубашка из льна", category: "shirts", categoryName: "Рубашки", price: 4590, discountPercent: 15, isAvailable: true, image: "shirt.svg", color: "Светло-голубой", material: "60% лён, 40% хлопок", sizes: ["S", "M", "L"], description: "Лёгкая рубашка из смеси льна и хлопка для тёплых дней." },
  { id: "trench", name: "Тренч City", category: "outerwear", categoryName: "Верхняя одежда", price: 9990, discountPercent: 20, isAvailable: true, image: "coat.svg", color: "Бежевый", material: "65% хлопок, 35% полиэстер", sizes: ["S", "M", "L", "XL"], description: "Лёгкий тренч с поясом и подкладкой для прогулок по городу." },
  { id: "longsleeve", name: "Лонгслив Soft", category: "basics", categoryName: "Базовая одежда", price: 2490, discountPercent: 0, isAvailable: false, image: "longsleeve.svg", color: "Молочный", material: "95% хлопок, 5% эластан", sizes: ["S", "M", "L"], description: "Мягкий повседневный лонгслив. Временно отсутствует; доступна консультация по новой поставке." }
];
export const productData = products[0];

const illustrationDescriptions = {
  'shirt.svg': 'голубая рубашка спереди, с отложным воротником, длинными рукавами, рядом пуговиц и накладным нагрудным карманом',
  'coat.svg': 'песочная верхняя одежда спереди, с широкими лацканами, длинными рукавами, пуговицами и двумя боковыми карманами',
  'tee.svg': 'молочная футболка спереди, с короткими рукавами, круглым вырезом и прямым нижним краем',
  'longsleeve.svg': 'молочный лонгслив спереди, с длинными рукавами, круглым вырезом, отделкой манжет и прямым нижним краем'
};
export function productAlt(product) {
  return `${product.name}. Схематичная иллюстрация: ${illustrationDescriptions[product.image] || product.description}.`;
}
