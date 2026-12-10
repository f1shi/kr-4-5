import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { products } from './data.js';

export function SizeGuide() {
  return <details className="size-guide"><summary>Таблица размеров</summary><p>Измеряйте обхваты сантиметровой лентой без натяжения. Грудь — по самой широкой части, талию — по естественной линии, бёдра — по выступающим точкам.</p><div className="size-guide__scroll" tabIndex="0" role="region" aria-label="Ориентировочная размерная таблица"><table><caption>Ориентировочные обхваты тела, см</caption><thead><tr><th scope="col">Размер</th><th scope="col">Грудь</th><th scope="col">Талия</th><th scope="col">Бёдра</th></tr></thead><tbody>{[['XS','80–84','60–64','86–90'],['S','84–88','64–68','90–94'],['M','88–94','68–74','94–100'],['L','94–100','74–80','100–106'],['XL','100–106','80–86','106–112']].map(row => <tr key={row[0]}><th scope="row">{row[0]}</th>{row.slice(1).map((cell,i) => <td key={i}>{cell}</td>)}</tr>)}</tbody></table></div><p>Это ориентир: посадка зависит от кроя и ткани. Если вы между размерами, уточните посадку через форму контактов.</p></details>;
}

export function RecentlyViewed({ currentId, CardComponent }) {
  const [ids, setIds] = useState([]);
  useEffect(() => {
    let saved = [];
    try {
      const parsed = JSON.parse(localStorage.getItem('liniya-recent') || '[]');
      if (Array.isArray(parsed)) saved = [...new Set(parsed.filter(id => products.some(p => p.id === id)))].slice(0,6);
    } catch {}
    if (products.some(p => p.id === currentId)) saved = [currentId, ...saved.filter(id => id !== currentId)].slice(0,6);
    setIds(saved);
    try { localStorage.setItem('liniya-recent', JSON.stringify(saved)); } catch {}
  }, [currentId]);
  const visible = ids.filter(id => id !== currentId);
  if (!visible.length) return null;
  return <section className="section recently-viewed"><div className="section-heading recent-heading"><h2>Вы недавно смотрели</h2><button className="shop-remove" type="button" onClick={() => { setIds([]); try { localStorage.removeItem('liniya-recent'); } catch {} }}>Очистить историю</button></div><div className="products-grid">{visible.map(id => <CardComponent key={id} product={products.find(p => p.id === id)}/>)}</div></section>;
}

export function StoreMap() {
  const [loaded, setLoaded] = useState(false);
  const query = encodeURIComponent('Москва, улица Лесная, 12');
  return <section className="store-map" aria-labelledby="map-title"><h2 id="map-title">Как нас найти</h2><p>г. Москва, ул. Лесная, д. 12</p>{loaded ? <iframe src={`https://maps.google.com/maps?q=${query}&output=embed`} title="Карта поиска адреса: Москва, улица Лесная, дом 12" loading="lazy" referrerPolicy="no-referrer" allowFullScreen/> : <div className="map-placeholder"><p>Интерактивная карта загружается с внешнего сервиса после нажатия.</p><button className="button button--primary" type="button" onClick={() => setLoaded(true)}>Показать карту</button></div>}<a href={`https://www.google.com/maps/search/?api=1&query=${query}`} target="_blank" rel="noreferrer">Открыть адрес в картах</a></section>;
}

export function About() {
  return <><section className="section about-intro"><p className="eyebrow">ЛИНИЯ</p><h1>Одежда, которая остаётся с вами</h1><p className="about-lead">Мы за гардероб, в котором вещи сочетаются друг с другом, а не спорят за внимание. Рубашка, любимая футболка, пальто простого кроя — основа для ваших собственных сочетаний.</p><a className="button button--primary" href="catalog.html">Выбрать вещи</a></section><section className="section"><div className="process-grid">{[['Продуманный гардероб','Начните с нескольких базовых вещей, которые подходят вашему ритму жизни. Добавляйте цвет и фактуру, не теряя удобства.'],['Материалы без загадок','В карточке каждой вещи указан состав. Хлопок подходит на каждый день, лён — для тёплой погоды, а шерсть помогает сохранить тепло.'],['Посадка важнее ярлыка','Сравните свои мерки с таблицей размеров и обратите внимание на описание кроя. Если сомневаетесь, задайте вопрос через контакты.']].map(([title,text]) => <article className="process" key={title}><h2>{title}</h2><p>{text}</p></article>)}</div></section><section className="section about-care"><h2>Вещам нужен уход</h2><p>Следуйте инструкции на ярлыке, стирайте похожие цвета вместе и выбирайте деликатный режим там, где он рекомендован. Не перегружайте барабан и сушите вещи с учётом состава ткани.</p><p>Вопросы о выборе размера, составе или заказе? <a href="contacts.html#contact-form">Напишите нам</a>.</p><SizeGuide/></section></>;
}

const answers = [
  { label: 'Как выбрать размер?', words: ['размер','мерк','посадк'], text: 'Сравните обхваты груди, талии и бёдер с таблицей размеров рядом с выбором размера. Учитывайте крой; за индивидуальной рекомендацией обратитесь через контакты.' },
  { label: 'Доставка и самовывоз', words: ['достав','самовывоз','курьер','адрес'], text: 'При оформлении можно выбрать курьера за 350 ₽ или самовывоз без доплаты: Москва, ул. Лесная, 12. Итог пересчитывается после выбора способа.' },
  { label: 'Как обсудить возврат?', words: ['возврат','обмен','верну'], text: 'Для обсуждения возврата или обмена подготовьте название товара и детали заказа, затем обратитесь в поддержку: +7 (495) 342-78-00 или через форму контактов.' },
  { label: 'Есть промокод?', words: ['промо','скидк','код'], text: 'Код LINE10 даёт скидку 10% на сумму товаров при оформлении. Он применяется к текущей стоимости вещей, но не уменьшает доставку.' },
  { label: 'Как оформить заказ?', words: ['заказ','корзин','оплат'], text: 'Добавьте вещи нужного размера в корзину, нажмите «Оформить заказ» и заполните контакты. Отправка на сервер и оплата пока не подключены — реальный заказ не отправляется.' }
];
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [messages, setMessages] = useState([{ role: 'assistant', text: 'Здравствуйте! Я помощник магазина с готовыми ответами. Подскажу про размеры, доставку и оформление. Сообщения не отправляются оператору.' }]);
  const trigger = useRef(null);
  const input = useRef(null);
  const log = useRef(null);
  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const escape = event => { if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [open]);
  useEffect(() => { if (open && log.current) log.current.scrollTop = log.current.scrollHeight; }, [messages, open]);
  function send(value) {
    const question = value.trim().slice(0,500);
    if (!question) return;
    const normalized = question.toLocaleLowerCase('ru');
    const answer = answers.find(item => item.words.some(word => normalized.includes(word)));
    setMessages(previous => [...previous, { role: 'user', text: question }, { role: 'assistant', text: answer?.text || 'В готовых ответах нет этой темы. Свяжитесь с поддержкой по телефону +7 (495) 342-78-00 или через форму на странице контактов.' }].slice(-21));
    setText('');
  }
  return createPortal(<div className="chat-widget">{open && <section id="store-chat" className="chat-panel" aria-labelledby="chat-title"><div className="chat-heading"><h2 id="chat-title">Помощник ЛИНИЯ</h2><button type="button" aria-label="Закрыть чат" onClick={() => { setOpen(false); trigger.current?.focus(); }}>×</button></div><div ref={log} className="chat-log" role="log" aria-live="polite" aria-relevant="additions">{messages.map((message,i) => <p key={i} className={`chat-message chat-message--${message.role}`}><span className="visually-hidden">{message.role === 'user' ? 'Вы: ' : 'Помощник: '}</span>{message.text}</p>)}</div><div className="chat-questions">{answers.slice(0,4).map(answer => <button type="button" key={answer.label} onClick={() => send(answer.label)}>{answer.label}</button>)}</div><form className="chat-input" onSubmit={event => { event.preventDefault(); send(text); }}><label className="visually-hidden" htmlFor="chat-question">Ваш вопрос</label><input ref={input} id="chat-question" value={text} onChange={event => setText(event.target.value)} maxLength="500" placeholder="Напишите вопрос" autoComplete="off"/><button type="submit" disabled={!text.trim()} aria-label="Отправить вопрос помощнику">↑</button></form><a className="chat-contact" href="contacts.html#contact-form">Связаться с поддержкой</a></section>}<button ref={trigger} className="chat-trigger" type="button" aria-expanded={open} aria-controls="store-chat" onClick={() => setOpen(previous => !previous)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 4h16v12H9l-5 4V4Z"/><path d="M8 8h8M8 12h5"/></svg><span>{open ? 'Скрыть чат' : 'Чат'}</span></button></div>, document.body);
}
