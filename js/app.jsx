import React, { useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { products, productData } from './data.js';
import { formatPrice, calculateDiscount, calculateFinalPrice, getProductStatus, createProductSummary } from './main.js';
import '../css/style.css';
import '../css/responsive.css';

const images = import.meta.glob('../images/*.svg', { eager: true, query: '?url', import: 'default' });
const image = name => images[`../images/${name}`];
const price = product => calculateFinalPrice(product.price, product.discountPercent);
const links = [['index.html', 'Главная'], ['catalog.html', 'Каталог'], ['product.html', 'Товар'], ['order.html', 'Заявка'], ['contacts.html', 'Контакты']];
const route = location.pathname.split('/').pop() || 'index.html';
const requisites = <><p>ИП Рыбаков Фёдор Иванович</p><p>ИНН: 771701732093</p><p>ОГРНИП: 326774600915222</p></>;

function Card({ product }) {
  return <article className="product-card"><img className="product-card__image" src={image(product.image)} width="480" height="320" alt={`${product.name}, ${product.color}`} loading="lazy" /><div className="product-card__body"><p className="product-card__status">{getProductStatus(product)}</p><h3>{product.name}</h3><p>{product.description}</p><p className="product-price">{formatPrice(price(product))} {product.discountPercent > 0 && <s className="old-price">{formatPrice(product.price)}</s>}</p><div className="product-card__actions"><a className="button button--outline button--small" href={`product.html?id=${product.id}`}>Подробнее</a>{product.isAvailable && <a className="button button--primary button--small" href={`order.html?product=${product.id}`}>В заявку</a>}</div></div></article>;
}

function Form({ order = false, prefix = 'contact' }) {
  const initial = new URLSearchParams(location.search).get('product') || '';
  const [selected, setSelected] = useState(products.some(p => p.id === initial && p.isAvailable) ? initial : '');
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const selectedProduct = products.find(p => p.id === selected);
  const field = (name, label, type = 'text') => <div className="form-field"><label htmlFor={`${prefix}-${name}`}>{label} (обязательно)</label><input id={`${prefix}-${name}`} name={name} type={type} required minLength={name === 'name' ? 2 : undefined} autoComplete={name === 'name' ? 'name' : name === 'email' ? 'email' : 'tel'} pattern={type === 'tel' ? '[+0-9() \\-]{10,25}' : undefined} /></div>;
  return <form onInput={() => setMessage('')} onSubmit={event => { event.preventDefault(); setMessage('Учебная заявка успешно оформлена. Данные не отправляются на сервер, оплата не принимается.'); }}><div className="form-grid">{field('name', 'Имя')}{field('email', 'E-mail', 'email')}{order && <>{field('phone', 'Телефон', 'tel')}<div className="form-field"><label htmlFor={`${prefix}-product`}>Товар (обязательно)</label><select id={`${prefix}-product`} required value={selected} onChange={event => { setSelected(event.target.value); setMessage(''); }}><option value="">Выберите товар</option>{products.filter(p => p.isAvailable).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div><div className="form-field"><label htmlFor={`${prefix}-size`}>Размер (обязательно)</label><select key={selected} id={`${prefix}-size`} defaultValue="" required><option value="">Выберите размер</option>{selectedProduct?.sizes.map(size => <option key={size}>{size}</option>)}</select></div><div className="form-field"><label htmlFor={`${prefix}-quantity`}>Количество</label><input id={`${prefix}-quantity`} type="number" min="1" max="10" step="1" required value={quantity} onChange={event => setQuantity(event.target.value)} /></div></>}<div className="form-field form-field--full"><label htmlFor={`${prefix}-message`}>{order ? 'Комментарий' : 'Сообщение (обязательно)'}</label><textarea id={`${prefix}-message`} name="message" rows="4" maxLength="2000" required={!order} /></div></div><label className="consent-label"><input type="checkbox" required />Согласие на обработку данных (обязательно)</label>{order && <p role="status">{selectedProduct && Number(quantity) >= 1 && Number(quantity) <= 10 ? `Итого: ${formatPrice(price(selectedProduct) * Number(quantity))}` : 'Выберите товар и количество от 1 до 10.'}</p>}<div className="form-actions"><button className="button button--primary" type="submit">Отправить заявку</button></div><p className="form-status" role="status">{message}</p></form>;
}

function Consultation() {
  const dialog = useRef(null);
  const opener = useRef(null);
  return <><button ref={opener} className="button button--outline" onClick={() => dialog.current.showModal()}>Помочь с размером</button><dialog ref={dialog} className="dialog" aria-labelledby="consultation-title" onClose={() => opener.current.focus()} onClick={event => { const r = event.currentTarget.getBoundingClientRect(); if (event.target === event.currentTarget && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)) dialog.current.close(); }}><div className="dialog__body"><button className="dialog__close" aria-label="Закрыть окно" onClick={() => dialog.current.close()}>×</button><h2 id="consultation-title">Помочь с размером</h2><p>Оставьте учебную заявку на консультацию.</p><Form prefix="consultation" /></div></dialog></>;
}

function Home() {
  return <><section className="hero"><div className="hero__content"><p className="eyebrow">Одежда на каждый день</p><h1 className="hero__title">Ваш стиль.<br />Без лишнего.</h1><p className="hero__text">Базовые вещи, понятные силуэты и приятные ткани. Соберите гардероб, который работает каждый день.</p><div className="hero__actions"><a className="button button--sun" href="catalog.html">Смотреть коллекцию</a><a className="button button--outline" href="contacts.html">Контакты</a></div></div><picture className="hero__image"><source media="(max-width: 767px)" srcSet={image('collection-mobile.svg')} width="480" height="560" /><img src={image('collection.svg')} width="960" height="540" alt="Коллекция одежды: голубая рубашка и песочное пальто" /></picture></section><section className="section"><div className="section-heading"><h2>Вещи, в которых удобно быть собой</h2></div><div className="process-grid">{[['Натуральные ткани', 'Состав каждой вещи указан в карточке товара.'], ['Понятные размеры', 'Подскажем посадку и поможем выбрать размер.'], ['Простая заявка', 'Выберите вещь, размер и удобный способ связи.']].map(([title, text]) => <article className="process" key={title}><h3>{title}</h3><p>{text}</p></article>)}</div></section><section className="section"><div className="section-heading"><h2>Основа вашего гардероба</h2></div><div className="products-grid">{products.slice(0, 3).map(product => <Card key={product.id} product={product} />)}</div></section><section className="section"><div className="learning-card"><div><h2>Расчёт стоимости</h2><p>{createProductSummary(productData)}</p></div></div></section></>;
}

function Catalog() {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('default');
  const [available, setAvailable] = useState(false);
  const [sale, setSale] = useState(false);
  const filtered = useMemo(() => {
    const result = products.filter(p => (category === 'all' || p.category === category) && p.name.toLocaleLowerCase('ru').includes(query.trim().toLocaleLowerCase('ru')) && (!available || p.isAvailable) && (!sale || p.discountPercent > 0));
    if (sort === 'price-asc') result.sort((a,b) => price(a) - price(b));
    if (sort === 'price-desc') result.sort((a,b) => price(b) - price(a));
    if (sort === 'name') result.sort((a,b) => a.name.localeCompare(b.name, 'ru'));
    return result;
  }, [category, query, sort, available, sale]);
  return <section className="section"><div className="catalog-toolbar"><div><h1>Каталог одежды</h1><p role="status">Найдено товаров: {filtered.length}</p></div><Consultation /></div><div className="catalog-layout"><aside className="catalog-filters"><h2>Подобрать одежду</h2><div className="form-field"><label htmlFor="search">Поиск по названию</label><input id="search" type="search" value={query} onChange={e => setQuery(e.target.value)} /></div><fieldset className="filter-group"><legend>Категория</legend>{[['all', 'Всё'], ['shirts', 'Рубашки'], ['outerwear', 'Верхняя одежда'], ['basics', 'Базовая одежда']].map(([value,label]) => <label className="check-label" key={value}><input type="radio" name="category" value={value} checked={category === value} onChange={() => setCategory(value)} />{label}</label>)}</fieldset><label className="check-label"><input type="checkbox" checked={available} onChange={e => setAvailable(e.target.checked)} />Только в наличии</label><label className="check-label"><input type="checkbox" checked={sale} onChange={e => setSale(e.target.checked)} />Со скидкой</label><button className="button button--outline" onClick={() => { setCategory('all'); setQuery(''); setSort('default'); setAvailable(false); setSale(false); }}>Сбросить</button></aside><div><label htmlFor="sort">Сортировка</label><select id="sort" className="select-control" value={sort} onChange={e => setSort(e.target.value)}><option value="default">По умолчанию</option><option value="price-asc">Сначала дешевле</option><option value="price-desc">Сначала дороже</option><option value="name">По названию</option></select><div className="products-grid">{filtered.map(product => <Card key={product.id} product={product} />)}</div>{!filtered.length && <p>Ничего не найдено. Измените запрос или сбросьте фильтры.</p>}</div></div></section>;
}

function Product() {
  const id = new URLSearchParams(location.search).get('id');
  const product = id ? products.find(p => p.id === id) : productData;
  if (!product) return <section className="section"><h1>Товар не найден</h1><a href="catalog.html">Вернуться в каталог</a></section>;
  return <><nav className="breadcrumbs" aria-label="Хлебные крошки"><a href="index.html">Главная</a><a className="breadcrumbs__current" href="catalog.html">Каталог</a><span className="breadcrumbs__current">{product.name}</span></nav><section className="section"><div className="product-layout"><div className="product-layout__image"><img src={image(product.image)} width="480" height="320" alt={`${product.name}, ${product.color}`} /></div><div><p className="eyebrow">{product.categoryName}</p><h1>{product.name}</h1><p className="status">{getProductStatus(product)}</p><p className="product-layout__lead">{product.description}</p><p className="product-price">{formatPrice(price(product))}</p>{product.isAvailable && <a className="button button--primary" href={`order.html?product=${product.id}`}>Оставить заявку</a>}</div></div></section><section className="section"><h2>О вещи</h2><div className="table-wrap" tabIndex="0" role="region" aria-label="Характеристики товара"><table className="specs-table"><caption>Характеристики: {product.name}</caption><tbody>{[['Состав', product.material], ['Цвет', product.color], ['Размеры', product.sizes.join(', ')], ['Уход', 'Следуйте инструкции на ярлыке изделия']].map(([label,value]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}</tbody></table></div></section></>;
}

function Contacts() {
  return <section className="section"><div className="section-heading"><h1>Контакты и реквизиты</h1><p>Вопросы о размерах, составе и доставке.</p></div><div className="info-layout"><aside className="contact-card"><h2>ЛИНИЯ</h2>{requisites}<p>Учебный интернет-магазин. Обратная связь на этой странице демонстрационная: сообщения не отправляются.</p></aside><div className="form-card"><h2>Обратная связь</h2><Form /></div></div></section>;
}
function App() {
  const pages = { 'index.html': <Home />, 'catalog.html': <Catalog />, 'product.html': <Product />, 'order.html': <section className="section"><div className="form-card"><h1>Заявка на заказ</h1><p>Учебная форма. Реальные заказы и оплата не принимаются.</p><Form order prefix="order" /></div></section>, 'contacts.html': <Contacts /> };
  return <><a className="skip-link" href="#main-content">Перейти к основному содержимому</a><header className="site-header"><div className="site-header__inner"><a className="brand" href="index.html">ЛИНИЯ</a><nav className="site-nav" aria-label="Основная навигация"><ul className="site-nav__list">{links.map(([url,label]) => <li key={url}><a className={`site-nav__link${route === url ? ' site-nav__link--active' : ''}`} href={url} aria-current={route === url ? 'page' : undefined}>{label}</a></li>)}</ul></nav></div></header><main id="main-content">{pages[route] || pages['index.html']}</main><footer className="site-footer"><div className="site-footer__inner"><div><p>© 2026 ЛИНИЯ. Учебный интернет-магазин одежды.</p>{requisites}</div><nav className="site-footer__nav" aria-label="Навигация в подвале"><a href="catalog.html">Каталог</a><a href="order.html">Заявка</a><a href="contacts.html">Контакты</a></nav></div></footer><a className="to-top" href="#main-content" aria-label="Наверх">↑</a></>;
}

console.group('ПР15: JavaScript');
console.log('Объект товара:', productData);
console.log('formatPrice:', formatPrice(productData.price));
console.log('calculateDiscount:', calculateDiscount(productData.price, productData.discountPercent));
console.log('calculateFinalPrice:', price(productData));
console.log('getProductStatus:', getProductStatus(productData));
console.log('createProductSummary:', createProductSummary(productData));
console.groupEnd();
createRoot(document.getElementById('root')).render(<App />);
