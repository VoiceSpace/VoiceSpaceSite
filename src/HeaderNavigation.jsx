import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, ChevronDown, Globe, Menu, X } from 'lucide-react';
import { useI18n } from './i18n';
import { botUrl, platformProductPath, productPath } from './releases';

const sections = [
  { id: 'products', label: 'Продукт', title: 'Голос становится текстом', description: 'Выберите удобный способ работать с VoiceSpace.' },
  { id: 'platforms', label: 'Платформы', title: 'На ваших устройствах', description: 'VoiceSpace для компьютера и телефона.' },
  { id: 'developer', label: 'Разработчик', title: 'Создаём VoiceSpace', description: 'Репозитории проекта и инструменты для разработчиков.' },
  { id: 'policy', label: 'Политика', title: 'Ваши данные под контролем', description: 'Узнайте о безопасности и условиях использования.' },
];

export default function HeaderNavigation({ brand, products, onDownload, onInfo }) {
  const { language, setLanguage, t } = useI18n();
  const [active, setActive] = useState('products');
  const [opened, setOpened] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [hidden, setHidden] = useState(false);
  const header = useRef(null);
  const triggers = useRef([]);
  const close = () => { setOpened(false); setMobile(false); };

  useEffect(() => {
    const media = matchMedia('(max-width: 850px)');
    media.addEventListener('change', close);
    return () => media.removeEventListener('change', close);
  }, []);

  useEffect(() => {
    let previous = Math.max(0, scrollY);
    const update = () => {
      const current = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight));
      if (mobile) { previous = current; return; }
      if (current <= 10) {
        setHidden(false);
        previous = current;
        return;
      }
      const delta = current - previous;
      if (Math.abs(delta) < 6) return;
      if (delta > 0 && current > 80) {
        setHidden(true);
        setOpened(false);
      } else if (delta < 0) setHidden(false);
      previous = current;
    };
    addEventListener('scroll', update, { passive: true });
    return () => removeEventListener('scroll', update);
  }, [mobile]);

  useEffect(() => {
    const outside = event => { if (!header.current?.contains(event.target)) close(); };
    const escape = event => {
      if (event.key !== 'Escape') return;
      if (opened) {
        setOpened(false);
        triggers.current[sections.findIndex(section => section.id === active)]?.focus();
      } else setMobile(false);
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [opened, active]);

  const links = {
    products: products.map(product => ({ title: product.title, href: product.id === 'bot' ? botUrl : `/product/${product.id}/`, external: product.id === 'bot', detail: { app: 'Для Windows и macOS', bot: 'В Telegram', mobile: 'Для Android и iOS', api: 'Скоро для разработчиков' }[product.id] })),
    platforms: ['Windows', 'macOS', 'Android', 'iOS'].map(platform => ({ title: platform, detail: ['Windows', 'macOS'].includes(platform) ? 'На компьютере' : 'На телефоне', href: platformProductPath(platform) })),
    developer: [
      { title: 'GitHub', detail: 'Профиль разработчика', href: 'https://github.com/redjex', external: true },
      { title: 'VoiceSpace API', detail: 'Скоро', href: '/product/api/' },
    ],
    policy: [{ title: 'Политика конфиденциальности', detail: 'Информация о проекте', href: '/privacy/' }, { title: 'Правила использования', detail: 'Информация о проекте', href: '/terms/' }],
  };
  const selected = sections.find(section => section.id === active);

  return <>
    <div className={`nav-scrim${opened ? ' visible' : ''}`} aria-hidden="true" onClick={close} />
    <header ref={header} className={`site-header${opened ? ' dropdown-open' : ''}${hidden ? ' header-hidden' : ''}`} inert={hidden ? '' : undefined} onPointerLeave={event => {
      if (event.pointerType === 'mouse' && matchMedia('(min-width: 851px)').matches) setOpened(false);
    }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}>
      {brand}
      <nav className={`main-nav${mobile ? ' open' : ''}`} aria-label={t('Главная навигация')}>
        {sections.map((section, index) => <div className="nav-dropdown" key={section.id}>
          <button ref={node => { triggers.current[index] = node; }} aria-expanded={opened && active === section.id} aria-controls={`${section.id}-menu`}
            onPointerEnter={event => {
              if (event.pointerType === 'mouse' && matchMedia('(min-width: 851px)').matches) { setActive(section.id); setOpened(true); }
            }}
            onClick={() => {
              setActive(section.id);
              setOpened(matchMedia('(max-width: 850px)').matches ? !(opened && active === section.id) : true);
            }}
            onKeyDown={event => {
              if (event.key === 'ArrowDown') {
                event.preventDefault(); setActive(section.id); setOpened(true);
                requestAnimationFrame(() => header.current?.querySelector(`#${section.id}-menu a, #${section.id}-menu button`)?.focus());
              }
              if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                event.preventDefault();
                const next = (index + (event.key === 'ArrowRight' ? 1 : -1) + sections.length) % sections.length;
                triggers.current[next]?.focus(); setActive(sections[next].id);
              }
            }}>{t(section.label)}<ChevronDown size={15} /></button>
        </div>)}
      </nav>
      <div className="header-actions"><button className="button blue header-download" onClick={() => { close(); onDownload(); }}>{t('Скачать')} <ArrowDown size={17} /></button><label className="language"><Globe size={18} aria-hidden="true" /><select aria-label={t('Язык сайта')} value={language} onChange={event => { setLanguage(event.target.value); close(); }}><option value="ru" lang="ru">RU</option><option value="en" lang="en">EN</option></select></label><button className="menu-toggle icon-button" aria-label={t(mobile ? 'Закрыть меню' : 'Открыть меню')} aria-expanded={mobile} onClick={() => { setMobile(!mobile); setOpened(false); }}>{mobile ? <X /> : <Menu />}</button></div>
      <div className={`nav-expansion${opened ? ' expanded' : ''}`} inert={!opened ? '' : undefined}>
        <div className="nav-expansion-clip">
          <div className="nav-mega-panel" key={active}>
            <div className="nav-intro"><h2>{t(selected.title)}</h2><p>{t(selected.description)}</p>{(active === 'products' || active === 'platforms') && <a className="nav-overview" href={active === 'products' ? '/product/' : productPath()} onClick={close}>{t(active === 'products' ? 'Все продукты' : 'Выбрать платформу')} <ArrowUpRight size={16} /></a>}</div>
            {sections.map(section => <div id={`${section.id}-menu`} key={section.id} className="nav-link-grid" hidden={active !== section.id}>
              {links[section.id].map((link, index) => {
                const content = <><span><strong>{t(link.title)}</strong><small>{t(link.detail)}</small></span><ArrowUpRight size={19} /></>;
                const props = { className: 'nav-card', 'aria-label': t(link.title), 'aria-current': link.href && location.pathname.replace(/\/$/, '') === link.href.replace(/\/$/, '') ? 'page' : undefined, style: { '--item-index': index }, onClick: () => { close(); link.action?.(); } };
                return link.href ? <a key={link.title} {...props} href={link.href} target={link.external ? '_blank' : undefined} rel={link.external ? 'noreferrer' : undefined}>{content}</a> : <button key={link.title} {...props}>{content}</button>;
              })}
            </div>)}
          </div>
        </div>
      </div>
    </header>
  </>;
}
