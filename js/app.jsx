import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createPortal } from 'react-dom';
import { products, productData, productAlt } from './data.js';
import { About, ChatWidget, StoreMap, RecentlyViewed } from './store-extras.jsx';
import { ShopProvider } from './shop-context.jsx';
import { FavoriteButton, AddToCart, ShopTools, Checkout } from './shop-ui.jsx';
import { formatPrice, calculateDiscount, calculateFinalPrice, getProductStatus, createProductSummary } from './main.js';
import '../css/style.css';
import '../css/responsive.css';
import '../css/store-extras.css';

const images = import.meta.glob('../images/*.svg', { eager: true, query: '?url', import: 'default' });
const image = name => images[`../images/${name}`];
const price = product => calculateFinalPrice(product.price, product.discountPercent);
const links = [['index.html', 'Главная'], ['catalog.html', 'Каталог'], ['about.html', 'О нас'], ['contacts.html', 'Контакты']];
const route = location.pathname.split('/').pop() || 'index.html';
function Logo() {
  return <a className="brand" href="index.html" aria-label="ЛИНИЯ — главная"><svg className="shop-logo" viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="12" fill="currentColor"/><path d="M15 34V14h7v14h12v6H15Z" fill="var(--surface)"/><path d="m28 14 6 6m-6 0 6-6" stroke="var(--surface)" strokeWidth="2"/></svg><span>ЛИНИЯ</span></a>;
}

function ThemeToggle() {
  const [theme, setTheme] = useState(() => {
    try { const saved = localStorage.getItem('liniya-theme'); if (saved === 'light' || saved === 'dark') return saved; } catch {}
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const [zip, setZip] = useState(null);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('liniya-theme', theme); } catch {}
  }, [theme]);
  useEffect(() => {
    if (!zip) return;
    const timer = setTimeout(() => setZip(null), 1200);
    return () => clearTimeout(timer);
  }, [zip]);
  function toggle() {
    if (zip) return;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setZip(theme);
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }
  return <><button type="button" className="theme-toggle" onClick={toggle} disabled={!!zip} aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'} aria-pressed={theme === 'dark'}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">{theme === 'dark' ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></> : <path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10Z"/>}</svg></button>{zip && createPortal(<div className={`theme-zip theme-zip--${zip}`} aria-hidden="true"><div className="theme-zip__half theme-zip__half--left"/><div className="theme-zip__half theme-zip__half--right"/><div className="theme-zip__slider"><svg viewBox="0 0 36 64" fill="none"><rect x="6" y="2" width="24" height="28" rx="7" fill="#c9ced2" stroke="#58616a" strokeWidth="2"/><rect x="13" y="19" width="10" height="40" rx="5" fill="#eef0f2" stroke="#58616a" strokeWidth="2"/><rect x="16" y="32" width="4" height="18" rx="2" fill="#58616a"/></svg></div></div>, document.body)}</>;
}

function ContactIcon({ type }) {
  const paths = {
    address: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    phone: <path d="m8 3 3 5-3 3a15 15 0 0 0 5 5l3-3 5 3-1 4c-1 3-8 0-12-4S1 5 4 4l4-1Z"/>,
    fitting: <><path d="M9 4a3 3 0 0 1 6 0c0 2-3 2-3 4v2L2 17v3h20v-3l-10-7"/></>,
    email: <><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></>
  };
  return <svg className="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[type]}</svg>;
}
function ContactDetails() {
  return <ul className="contact-list">
    <li><ContactIcon type="address"/><span>Адрес: г. Москва, ул. Лесная, д. 12</span></li>
    <li><ContactIcon type="phone"/><span>Поддержка: <a href="tel:+74953427800">+7 (495) 342-78-00</a>, с 9:00 до 18:00</span></li>
    <li><ContactIcon type="fitting"/><span>Примерка: сб–вс с 12:00, по записи</span></li>
    <li><ContactIcon type="email"/><span>Почта: <a href="mailto:hello@liniya.example">hello@liniya.example</a></span></li>
  </ul>;
}

function Footer() {
  return <footer className="site-footer"><div className="site-footer__inner"><div className="footer-grid">
    <section className="footer-brand"><Logo/><p>Вещи, в которых удобно быть собой</p></section>
    <section><h2>Навигация</h2><nav className="site-footer__nav" aria-label="Навигация в подвале">{links.map(([url,label]) => <a href={url} key={url} aria-current={route === url ? 'page' : undefined}>{label}</a>)}</nav></section>
    <section><h2>Контакты</h2><ContactDetails/><h2 className="footer-social-heading">Мы в соцсетях</h2><div className="footer-socials"><a href="https://t.me/" target="_blank" rel="noreferrer">Telegram</a><a href="https://vk.com/" target="_blank" rel="noreferrer">ВКонтакте</a></div></section>
  </div><div className="footer-bottom"><p>© 2026 ЛИНИЯ. Все права защищены.</p></div></div></footer>;
}

function Card({ product }) {
  return <article className="product-card"><FavoriteButton product={product}/><img className="product-card__image" src={image(product.image)} width="480" height="320" alt={productAlt(product)} loading="lazy" /><div className="product-card__body"><p className="product-card__status">{getProductStatus(product)}</p><h3>{product.name}</h3><p>{product.description}</p><p className="product-price">{formatPrice(price(product))} {product.discountPercent > 0 && <s className="old-price">{formatPrice(product.price)}</s>}</p><div className="product-card__actions"><a className="button button--outline button--small" href={`product.html?id=${product.id}`}>Подробнее</a><AddToCart product={product}/></div></div></article>;
}

function Form({ order = false, prefix = 'contact' }) {
  const initial = new URLSearchParams(location.search).get('product') || '';
  const [selected, setSelected] = useState(products.some(p => p.id === initial && p.isAvailable) ? initial : '');
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const selectedProduct = products.find(p => p.id === selected);
  const field = (name, label, type = 'text') => <div className="form-field"><label htmlFor={`${prefix}-${name}`}>{label} (обязательно)</label><input id={`${prefix}-${name}`} name={name} type={type} required minLength={name === 'name' ? 2 : undefined} autoComplete={name === 'name' ? 'name' : name === 'email' ? 'email' : 'tel'} pattern={type === 'tel' ? '[+0-9() \\-]{10,25}' : undefined} /></div>;
  return <form onInput={() => setMessage('')} onSubmit={event => { event.preventDefault(); setMessage('Форма заполнена. Отправка на сервер пока не подключена, данные не переданы.'); }}><div className="form-grid">{field('name', 'Имя')}{field('email', 'E-mail', 'email')}{order && <>{field('phone', 'Телефон', 'tel')}<div className="form-field"><label htmlFor={`${prefix}-product`}>Товар (обязательно)</label><select id={`${prefix}-product`} required value={selected} onChange={event => { setSelected(event.target.value); setMessage(''); }}><option value="">Выберите товар</option>{products.filter(p => p.isAvailable).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div><div className="form-field"><label htmlFor={`${prefix}-size`}>Размер (обязательно)</label><select key={selected} id={`${prefix}-size`} defaultValue="" required><option value="">Выберите размер</option>{selectedProduct?.sizes.map(size => <option key={size}>{size}</option>)}</select></div><div className="form-field"><label htmlFor={`${prefix}-quantity`}>Количество</label><input id={`${prefix}-quantity`} type="number" min="1" max="10" step="1" required value={quantity} onChange={event => setQuantity(event.target.value)} /></div></>}<div className="form-field form-field--full"><label htmlFor={`${prefix}-message`}>{order ? 'Комментарий' : 'Сообщение (обязательно)'}</label><textarea id={`${prefix}-message`} name="message" rows="4" maxLength="2000" required={!order} /></div></div><label className="consent-label"><input type="checkbox" required />Согласие на обработку данных (обязательно)</label>{order && <p role="status">{selectedProduct && Number(quantity) >= 1 && Number(quantity) <= 10 ? `Итого: ${formatPrice(price(selectedProduct) * Number(quantity))}` : 'Выберите товар и количество от 1 до 10.'}</p>}<div className="form-actions"><button className="button button--primary" type="submit">Отправить заявку</button></div><p className="form-status" role="status">{message}</p></form>;
}

function Consultation() {
  const dialog = useRef(null);
  const opener = useRef(null);
  return <><button ref={opener} className="button button--outline" onClick={() => dialog.current.showModal()}>Помочь с размером</button><dialog ref={dialog} className="dialog" aria-labelledby="consultation-title" onClose={() => opener.current.focus()} onClick={event => { const r = event.currentTarget.getBoundingClientRect(); if (event.target === event.currentTarget && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)) dialog.current.close(); }}><div className="dialog__body"><button className="dialog__close" aria-label="Закрыть окно" onClick={() => dialog.current.close()}>×</button><h2 id="consultation-title">Помочь с размером</h2><p>Оставьте заявку — поможем подобрать размер.</p><Form prefix="consultation" /></div></dialog></>;
}

function Home() {
  return <><section className="hero"><div className="hero__content"><p className="eyebrow">Одежда на каждый день</p><h1 className="hero__title">Ваш стиль.<br />Без лишнего.</h1><p className="hero__text">Базовые вещи, понятные силуэты и приятные ткани. Соберите гардероб, который работает каждый день.</p><div className="hero__actions"><a className="button button--sun" href="catalog.html">Смотреть коллекцию</a><a className="button button--outline" href="contacts.html">Контакты</a></div></div><picture className="hero__image"><source media="(max-width: 767px)" srcSet={image('collection-mobile.svg')} width="480" height="560" /><img src={image('collection.svg')} width="960" height="540" alt="Схематичная иллюстрация коллекции одежды ЛИНИЯ на светлом серо-голубом фоне. Слева расположено крупное песочное пальто с длинными рукавами, широкими угловатыми лацканами и вертикальной линией застёжки. Справа — голубая рубашка меньшего размера с воротником, длинными рукавами и светлым прямоугольным нагрудным карманом. Оба изделия показаны спереди, без людей; контуры и детали выделены тёмными линиями. Вверху справа виден светлый круг солнца, вдоль нижнего края проходит приглушённая серо-зелёная полоса; мобильная версия использует более узкое кадрирование той же композиции" /></picture></section><section className="section" id="about"><div className="section-heading"><h2>Вещи, в которых удобно быть собой</h2></div><div className="process-grid">{[['Натуральные ткани', 'Состав каждой вещи указан в карточке товара.'], ['Понятные размеры', 'Подскажем посадку и поможем выбрать размер.'], ['Простая заявка', 'Выберите вещь, размер и удобный способ связи.']].map(([title, text]) => <article className="process" key={title}><h3>{title}</h3><p>{text}</p></article>)}</div></section><section className="section"><div className="section-heading"><h2>Основа вашего гардероба</h2></div><div className="products-grid">{products.slice(0, 3).map(product => <Card key={product.id} product={product} />)}</div></section><section className="section"><div className="learning-card"><div><h2>Расчёт стоимости</h2><p>{createProductSummary(productData)}</p></div></div></section><RecentlyViewed CardComponent={Card}/></>;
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
  return <><nav className="breadcrumbs" aria-label="Хлебные крошки"><a href="index.html">Главная</a><a className="breadcrumbs__current" href="catalog.html">Каталог</a><span className="breadcrumbs__current">{product.name}</span></nav><section className="section"><div className="product-layout"><div className="product-layout__image"><img src={image(product.image)} width="480" height="320" alt={productAlt(product)} /></div><div><p className="eyebrow">{product.categoryName}</p><h1>{product.name}</h1><p className="status">{getProductStatus(product)}</p><p className="product-layout__lead">{product.description}</p><p className="product-price">{formatPrice(price(product))}</p><div className="product-purchase"><FavoriteButton product={product}/><AddToCart key={product.id} product={product} expanded/></div></div></div></section><section className="section"><h2>О вещи</h2><div className="table-wrap" tabIndex="0" role="region" aria-label="Характеристики товара"><table className="specs-table"><caption>Характеристики: {product.name}</caption><tbody>{[['Состав', product.material], ['Цвет', product.color], ['Размеры', product.sizes.join(', ')], ['Уход', 'Следуйте инструкции на ярлыке изделия']].map(([label,value]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}</tbody></table></div></section><RecentlyViewed currentId={product.id} CardComponent={Card}/></>;
}

function Contacts() {
  return <section className="section"><div className="section-heading"><h1>Контакты</h1><p>Вопросы о размерах, составе и доставке.</p></div><div className="info-layout"><aside className="contact-card"><h2>ЛИНИЯ</h2><ContactDetails/></aside><div className="form-card" id="contact-form"><h2>Обратная связь</h2><Form /></div></div><StoreMap/></section>;
}
function App() {
  const pages = { 'index.html': <Home />, 'catalog.html': <Catalog />, 'product.html': <Product />, 'order.html': <Checkout/>, 'contacts.html': <Contacts />, 'about.html': <About/> };
  return <><a className="skip-link" href="#main-content">Перейти к основному содержимому</a><header className="site-header"><div className="site-header__inner"><Logo/><nav className="site-nav" aria-label="Основная навигация"><ul className="site-nav__list">{links.map(([url,label]) => <li key={url}><a className={`site-nav__link${route === url ? ' site-nav__link--active' : ''}`} href={url} aria-current={route === url ? 'page' : undefined}>{label}</a></li>)}</ul></nav><div className="header-actions"><ShopTools/><ThemeToggle/></div></div></header><main id="main-content">{pages[route] || pages['index.html']}</main><Footer/><ChatWidget/><a className="to-top" href="#main-content" aria-label="Наверх">↑</a></>;
}

console.group('ПР15: JavaScript');
console.log('Объект товара:', productData);
console.log('formatPrice:', formatPrice(productData.price));
console.log('calculateDiscount:', calculateDiscount(productData.price, productData.discountPercent));
console.log('calculateFinalPrice:', price(productData));
console.log('getProductStatus:', getProductStatus(productData));
console.log('createProductSummary:', createProductSummary(productData));
console.groupEnd();
createRoot(document.getElementById('root')).render(<ShopProvider><App /></ShopProvider>);
