import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const emptyProfile = { name: '', email: '', phone: '' };
function loadProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem('liniya-profile'));
    return Object.fromEntries(Object.keys(emptyProfile).map(key => [key, typeof saved?.[key] === 'string' ? saved[key].slice(0, 150) : '']));
  } catch { return { ...emptyProfile }; }
}

export function ProfileButton() {
  const dialog = useRef(null);
  const trigger = useRef(null);
  const [profile, setProfile] = useState(loadProfile);
  const [message, setMessage] = useState('');
  function save(event) {
    event.preventDefault();
    const normalized = Object.fromEntries(Object.entries(profile).map(([key, value]) => [key, value.trim()]));
    if (normalized.name.length < 2) { setMessage('Введите имя: не менее двух символов без пробелов по краям.'); return; }
    try {
      localStorage.setItem('liniya-profile', JSON.stringify(normalized));
      setProfile(normalized);
      setMessage('Профиль сохранён в этом браузере. Данные не отправлялись на сервер.');
    } catch { setMessage('Браузер не разрешил сохранение. Данные доступны только до закрытия страницы.'); }
  }
  function clear() {
    try {
      localStorage.removeItem('liniya-profile');
      setProfile({ ...emptyProfile });
      setMessage('Сохранённые данные профиля удалены из этого браузера.');
    } catch { setMessage('Не удалось удалить сохранённые данные: проверьте разрешения браузера.'); }
  }
  return <><button ref={trigger} type="button" className="shop-tool profile-trigger" aria-label="Открыть профиль" title="Профиль" onClick={() => { setProfile(loadProfile()); setMessage(''); dialog.current.showModal(); }}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg></button>{createPortal(<dialog ref={dialog} className="dialog profile-dialog" aria-labelledby="profile-title" onClose={() => trigger.current?.focus()}><div className="dialog__body"><button type="button" className="dialog__close" aria-label="Закрыть профиль" onClick={() => dialog.current.close()}>×</button><h2 id="profile-title">Мой профиль</h2><p className="profile-note">Контактные данные сохраняются только в этом браузере. Это локальный профиль — без регистрации и входа в аккаунт.</p><form onSubmit={save}><div className="profile-fields">{[['name','Имя','text'],['email','E-mail','email'],['phone','Телефон','tel']].map(([key,label,type]) => <div className="form-field" key={key}><label htmlFor={`profile-${key}`}>{label}{key !== 'phone' ? ' (обязательно)' : ''}</label><input id={`profile-${key}`} name={key} type={type} autoComplete={key === 'phone' ? 'tel' : key} value={profile[key]} onChange={event => { setProfile(previous => ({ ...previous, [key]: event.target.value })); setMessage(''); }} minLength={key === 'name' ? 2 : undefined} maxLength="150" required={key !== 'phone'}/></div>)}</div><div className="form-actions"><button type="submit" className="button button--primary">Сохранить</button><button type="button" className="button button--outline" onClick={clear}>Удалить данные</button></div><p className="form-status" role="status">{message}</p></form></div></dialog>, document.body)}</>;
}
