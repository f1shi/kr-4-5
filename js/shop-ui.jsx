import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { products, productAlt } from './data.js';
import { SizeGuide } from './store-extras.jsx';
import { formatPrice, calculateFinalPrice } from './main.js';
import { useShop } from './shop-context.jsx';

const assets = import.meta.glob('../images/*.svg', { eager: true, query: '?url', import: 'default' });
const picture = product => assets[`../images/${product.image}`];
const price = product => calculateFinalPrice(product.price, product.discountPercent);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function HeartIcon() {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21 3.5 12.5C-2 7 5.5-1 12 6c6.5-7 14 1 8.5 6.5Z"/></svg>;
}
export function FavoriteButton({ product }) {
  const { favorites, toggleFavorite } = useShop();
  const active = favorites.includes(product.id);
  function toggle(event) {
    const button = event.currentTarget;
    if (!reduced()) {
      if (active) {
        const shake = button.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-20deg)' }, { transform: 'rotate(18deg)' }, { transform: 'rotate(-12deg)' }, { transform: 'rotate(0)' }], { duration: 380 });
        // Let the shake finish before removing a row from the favorites dialog.
        if (button.closest('dialog')) {
          button.disabled = true;
          shake.onfinish = () => { button.disabled = false; toggleFavorite(product.id); };
          return;
        }
      }
      else {
        const r = button.getBoundingClientRect();
        window.dispatchEvent(new CustomEvent('liniya-favorite-flight', { detail: { x: r.left + r.width / 2, y: r.top + r.height / 2 } }));
      }
    }
    toggleFavorite(product.id);
  }
  return <button className={`favorite-button${active ? ' is-favorite' : ''}`} type="button" aria-pressed={active} aria-label={`${active ? 'Удалить из избранного' : 'Добавить в избранное'}: ${product.name}`} onClick={toggle}><HeartIcon/></button>;
}
export function AddToCart({ product, expanded = false }) {
  const { addToCart } = useShop();
  const [open, setOpen] = useState(expanded);
  const [size, setSize] = useState('');
  const [message, setMessage] = useState('');
  const id = useId();
  if (!product.isAvailable) return <p className="stock-unavailable">Нет в наличии</p>;
  if (!open) return <button className="button button--primary button--small" type="button" onClick={() => setOpen(true)}>В корзину</button>;
  return <form className="add-to-cart" onSubmit={event => { event.preventDefault(); addToCart(product.id, size); setMessage(`Добавлено в корзину: ${product.name}, ${size}`); }}><label htmlFor={id}>Размер</label><select id={id} required value={size} onChange={event => { setSize(event.target.value); setMessage(''); }}><option value="">Выберите размер</option>{product.sizes.map(value => <option key={value}>{value}</option>)}</select><button className="button button--primary button--small" type="submit">В корзину</button><p className="shop-feedback" role="status">{message}</p><SizeGuide/></form>;
}
export function CartContents() {
  const { cart, changeQuantity, removeFromCart, total } = useShop();
  if (!cart.length) return <div className="shop-empty"><p>В корзине пока нет товаров.</p><a href="catalog.html" className="button button--primary">Перейти в каталог</a></div>;
  return <><ul className="shopping-list">{cart.map(row => {
    const product = products.find(p => p.id === row.productId);
    return <li className="shopping-row" key={`${row.productId}-${row.size}`}><img src={picture(product)} width="100" height="80" alt={productAlt(product)}/><div className="shopping-row__info"><a href={`product.html?id=${product.id}`}>{product.name}</a><p>Размер: {row.size}</p><p>{formatPrice(price(product))} за шт.</p><label>Количество <select aria-label={`Количество: ${product.name}, ${row.size}`} value={row.quantity} onChange={event => changeQuantity(product.id, row.size, Number(event.target.value))}>{Array.from({ length: 10 }, (_, i) => <option key={i + 1}>{i + 1}</option>)}</select></label></div><div className="shopping-row__actions"><strong>{formatPrice(price(product) * row.quantity)}</strong><button type="button" className="shop-remove" onClick={() => removeFromCart(product.id, row.size)}>Удалить</button></div></li>;
  })}</ul><p className="cart-total" role="status">Сумма товаров: <strong>{formatPrice(total)}</strong></p></>;
}
function FlyingHeart({ origin, onFinish }) {
  const ref = useRef(null);
  useEffect(() => {
    const target = document.getElementById('favorites-trigger');
    if (!target || !ref.current) { onFinish(); return; }
    const r = target.getBoundingClientRect();
    const dx = r.left + r.width / 2 - origin.x;
    const dy = r.top + r.height / 2 - origin.y;
    const frames = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24;
      return { transform: `translate(${dx * t}px, ${dy * t - 140 * 4 * t * (1 - t)}px) scale(${1 - .6 * t}) rotate(${25 * t}deg)`, opacity: t > .9 ? (1 - t) * 10 : 1 };
    });
    const animation = ref.current.animate(frames, { duration: 720, easing: 'ease-in-out', fill: 'forwards' });
    animation.onfinish = () => { target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 260 }); onFinish(); };
    return () => animation.cancel();
  }, []);
  return createPortal(<span ref={ref} className="flying-heart" style={{ left: origin.x - 15, top: origin.y - 15 }} aria-hidden="true"><HeartIcon/></span>, document.body);
}
export function ShopTools() {
  const { favorites, count, cart } = useShop();
  const favoritesDialog = useRef(null);
  const cartDialog = useRef(null);
  const favoriteTrigger = useRef(null);
  const cartTrigger = useRef(null);
  const [flights, setFlights] = useState([]);
  const sequence = useRef(0);
  useEffect(() => {
    const fly = event => setFlights(previous => [...previous, { ...event.detail, id: ++sequence.current }]);
    window.addEventListener('liniya-favorite-flight', fly);
    return () => window.removeEventListener('liniya-favorite-flight', fly);
  }, []);
  return <><div className="shop-tools"><button id="favorites-trigger" ref={favoriteTrigger} type="button" className="shop-tool" aria-label={`Избранное: ${favorites.length}`} onClick={() => favoritesDialog.current.showModal()}><HeartIcon/><span className="shop-tool__label">Избранное</span><span className="shop-count">{favorites.length}</span></button><button ref={cartTrigger} className="shop-tool" type="button" aria-label={`Корзина: ${count}`} onClick={() => cartDialog.current.showModal()}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 3h2l3 13h11l3-9H6M9 21h.01M18 21h.01" strokeLinecap="round"/></svg><span className="shop-tool__label">Корзина</span><span className="shop-count">{count}</span></button></div>{flights.map(flight => <FlyingHeart key={flight.id} origin={flight} onFinish={() => setFlights(previous => previous.filter(item => item.id !== flight.id))}/>)}{createPortal(<><dialog ref={favoritesDialog} className="dialog shopping-dialog" aria-labelledby="favorites-title" onClose={() => favoriteTrigger.current?.focus()}><div className="dialog__body"><button type="button" className="dialog__close" aria-label="Закрыть избранное" onClick={() => favoritesDialog.current.close()}>×</button><h2 id="favorites-title">Избранное</h2>{!favorites.length ? <p>Сохраняйте понравившиеся вещи сердечком.</p> : <ul className="shopping-list">{products.filter(p => favorites.includes(p.id)).map(product => <li className="shopping-row" key={product.id}><img src={picture(product)} width="100" height="80" alt={productAlt(product)}/><div className="shopping-row__info"><a href={`product.html?id=${product.id}`}>{product.name}</a><p>{formatPrice(price(product))}</p><AddToCart product={product}/></div><FavoriteButton product={product}/></li>)}</ul>}</div></dialog><dialog ref={cartDialog} className="dialog shopping-dialog" aria-labelledby="cart-title" onClose={() => cartTrigger.current?.focus()}><div className="dialog__body"><button type="button" className="dialog__close" aria-label="Закрыть корзину" onClick={() => cartDialog.current.close()}>×</button><h2 id="cart-title">Корзина</h2><CartContents/>{cart.length > 0 && <a href="order.html" className="button button--primary">Оформить заказ</a>}</div></dialog></>, document.body)}</>;
}
export function Checkout() {
  const { cart, total } = useShop();
  const [message, setMessage] = useState('');
  const [promo, setPromo] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoMessage, setPromoMessage] = useState('');
  const [delivery, setDelivery] = useState('pickup');
  const productId = new URLSearchParams(location.search).get('product');
  const directProduct = products.find(product => product.id === productId);
  const subtotalCents = Math.round(total * 100);
  const discountCents = promoApplied ? Math.round(subtotalCents * .1) : 0;
  const shippingCents = delivery === 'courier' ? 35000 : 0;
  const finalTotal = (subtotalCents - discountCents + shippingCents) / 100;
  function applyPromo(event) {
    event.preventDefault();
    const valid = promo.trim().toUpperCase() === 'LINE10';
    setPromoApplied(valid);
    setPromoMessage(valid ? 'LINE10 применён: скидка 10% на сумму товаров.' : 'Такой код не найден. Проверьте написание. Доступный код: LINE10.');
    setMessage('');
  }
  return <section className="section"><h1>Оформление заказа</h1>
    {directProduct && <div className="checkout-direct"><h2>{directProduct.name}</h2><AddToCart product={directProduct} expanded/></div>}
    <CartContents/>
    {cart.length > 0 && <div className="checkout-options">
      <form className="promo-form" onSubmit={applyPromo}>
        <div className="form-field"><label htmlFor="promo-code">Промокод</label><input id="promo-code" value={promo} onChange={event => setPromo(event.target.value)} placeholder="LINE10" maxLength="32" autoComplete="off" required/></div>
        <button type="submit" className="button button--outline">Применить</button>
        {promoApplied && <button type="button" className="shop-remove" onClick={() => { setPromo(''); setPromoApplied(false); setPromoMessage('Промокод удалён.'); setMessage(''); }}>Удалить промокод</button>}
        <p className="promo-message" role="status">{promoMessage || 'LINE10 — дополнительная скидка 10% на товары. Доставка оплачивается отдельно.'}</p>
      </form>
      <form className="form-card checkout-form" onInput={() => setMessage('')} onSubmit={event => { event.preventDefault(); setMessage('Данные заполнены. Отправка заказа на сервер пока не подключена; заказ не отправлен. Корзина сохранена.'); }}>
        <h2>Контактные данные</h2>
        <div className="form-grid">
          <div className="form-field"><label htmlFor="checkout-name">Имя</label><input id="checkout-name" name="name" autoComplete="name" minLength="2" required/></div>
          <div className="form-field"><label htmlFor="checkout-email">E-mail</label><input id="checkout-email" name="email" type="email" autoComplete="email" required/></div>
          <div className="form-field"><label htmlFor="checkout-phone">Телефон</label><input id="checkout-phone" name="phone" type="tel" autoComplete="tel" required/></div>
        </div>
        <fieldset className="delivery-options"><legend>Способ получения</legend>
          <label><input type="radio" name="delivery" value="pickup" checked={delivery === 'pickup'} onChange={() => { setDelivery('pickup'); setMessage(''); }}/>Самовывоз — бесплатно</label>
          <label><input type="radio" name="delivery" value="courier" checked={delivery === 'courier'} onChange={() => { setDelivery('courier'); setMessage(''); }}/>Курьер — 350 ₽</label>
        </fieldset>
        {delivery === 'courier' ? <div className="form-field"><label htmlFor="checkout-address">Адрес доставки</label><input id="checkout-address" name="address" autoComplete="street-address" minLength="5" required/></div> : <p>Самовывоз: г. Москва, ул. Лесная, д. 12. Время получения уточняется при связи с поддержкой.</p>}
        <div role="status" aria-label="Расчёт заказа"><dl className="order-breakdown"><dt>Товары с учётом скидок</dt><dd>{formatPrice(total)}</dd><dt>Промокод{promoApplied ? ' LINE10' : ''}</dt><dd>−{formatPrice(discountCents / 100)}</dd><dt>Доставка</dt><dd>{shippingCents ? formatPrice(shippingCents / 100) : 'Бесплатно'}</dd><dt>К оплате</dt><dd>{formatPrice(finalTotal)}</dd></dl></div>
        <label className="consent-label"><input type="checkbox" required/>Согласен на обработку персональных данных</label>
        <button className="button button--primary" type="submit">Оформить заказ</button><p className="form-status" role="status">{message}</p>
      </form>
    </div>}
  </section>;
}
