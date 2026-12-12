import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, AudioLines, FileText, Mic, ShieldCheck, Smartphone, Sparkles } from 'lucide-react';
import './pages.css';
import { useI18n } from './i18n';
import { botUrl, detectPlatform, productPath, releases } from './releases';

const details = {
  app: {
    label: 'Для Windows и macOS', headline: 'Мысли быстрее клавиш.',
    intro: 'Диктуйте, записывайте встречи и превращайте аудио в текст. VoiceSpace App помогает сосредоточиться на разговоре, а не на конспекте.',
    featureTitle: 'Ваш голос.\nВаш рабочий процесс.',
    features: [
      [Mic, 'Просто скажите вслух', 'Диктуйте в активное окно. Горячая клавиша запускает распознавание без переключения между приложениями.'],
      [AudioLines, 'Разговор становится текстом', 'Записывайте встречу или импортируйте аудиофайл. Возвращайтесь к транскрипции в библиотеке записей.'],
      [ShieldCheck, 'Обработка на компьютере', 'Локальные модели распознают речь на вашем устройстве. Для транскрибации аудио не отправляется на сервер.'],
    ],
    steps: [['Выберите свою платформу', 'Перейдите к загрузкам и выберите Windows или macOS. Публичные установщики будут доступны после публикации.'], ['Подготовьте распознавание', 'После установки скачайте локальную модель в приложении. Она нужна для обработки аудио на компьютере.'], ['Начните с первой мысли', 'Запишите разговор, импортируйте файл или используйте диктовку. Готовый текст можно скопировать или сохранить.']],
  },
  mobile: {
    label: 'Для Android и iOS', headline: 'Хорошие идеи\nне сидят на месте.',
    intro: 'Лекция, встреча или мысль по дороге домой. Записывайте с телефона и возвращайтесь к словам, которые не хочется потерять.',
    featureTitle: 'В вашем темпе.\nВ вашем кармане.',
    features: [
      [Mic, 'Запись в нужный момент', 'Сохраняйте голосовые заметки, лекции и разговоры прямо на телефоне.'],
      [FileText, 'Аудио, которое можно читать', 'Импортируйте аудио и просматривайте готовую расшифровку по времени или по спикерам.'],
      [ShieldCheck, 'Локальное распознавание', 'Модели работают на устройстве. Готовые записи и текст доступны в библиотеке приложения.'],
    ],
    steps: [['Выберите Android или iOS', 'На странице скачивания собраны мобильные платформы. Ссылки появятся после публикации сборок.'], ['Загрузите модель', 'Подготовьте локальное распознавание в приложении. Для первой загрузки модели нужен интернет.'], ['Сохраните момент', 'Начните запись или импортируйте аудио. После обработки откройте текст в библиотеке.']],
  },
  bot: {
    label: 'В Telegram', headline: 'Ещё ближе.\nВ привычном чате.',
    intro: 'Отдельный способ взаимодействовать с VoiceSpace — прямо в Telegram. Откройте бота, чтобы узнать о доступных сценариях.',
    featureTitle: 'Привычное место.\nНовый формат.',
    features: [
      [Smartphone, 'Прямо в Telegram', 'Переходите в VoiceSpace Bot из привычного мессенджера.'],
      [Sparkles, 'Отдельный формат', 'Бот — самостоятельная точка входа в проект. Его функции могут отличаться от приложений.'],
      [FileText, 'Актуальное — у бота', 'Подробности о доступных командах, запуске и работе с аудио уточняйте в самом боте.'],
    ],
    steps: [['Откройте Telegram', 'Используйте кнопку перехода в официальный аккаунт @VoiceSpaceRobot.'], ['Начните диалог', 'Нажмите «Запустить» в Telegram и ознакомьтесь с приветственным сообщением.'], ['Следуйте подсказкам', 'Ориентируйтесь на актуальные команды и условия, которые показывает бот.']],
  },
  api: {
    label: 'Для разработчиков · скоро', headline: 'Новые возможности.\nВ ваших продуктах.',
    intro: 'Будущий способ интегрировать возможности VoiceSpace в приложения и сервисы. Готовим следующий шаг для разработчиков.',
    featureTitle: 'Пространство\nдля интеграций.',
    features: [
      [Sparkles, 'Продукт в разработке', 'VoiceSpace API ещё не запущен. Публичного доступа к интерфейсам пока нет.'],
      [FileText, 'Документация впереди', 'Методы, примеры и ограничения будут опубликованы вместе с запуском.'],
      [ShieldCheck, 'Условия появятся позже', 'Способы обработки данных и правила доступа будут описаны в документации API.'],
    ],
    steps: [['Познакомьтесь с проектом', 'Пока API готовится к запуску, изучите приложения VoiceSpace и подход к работе с речью.'], ['Следите за обновлениями', 'Новости разработки доступны в профиле redjex на GitHub.'], ['Вернитесь после запуска', 'Документация, способы авторизации и условия доступа появятся после публикации API.']],
  },
};

function Reveal({ children, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const node = ref.current;
    node.classList.add('page-reveal-pending');
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { node.classList.remove('page-reveal-pending'); observer.disconnect(); } }, { threshold: .08 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`page-reveal ${className}`}>{children}</div>;
}

export function ProductAction({ product, secondary = false }) {
  const { t } = useI18n();
  if (product.id === 'bot') return <a className={`button ${secondary ? 'secondary' : 'blue'}`} href={botUrl} target="_blank" rel="noreferrer">{t('Открыть в Telegram')} <ArrowUpRight size={18} /></a>;
  if (product.id === 'api') return <a className={`button ${secondary ? 'secondary' : 'blue'}`} href="https://github.com/redjex" target="_blank" rel="noreferrer">{t('Следить за разработкой')} <ArrowUpRight size={18} /></a>;
  const platforms = product.id === 'app' ? ['macOS', 'Windows'] : ['Android', 'iOS'];
  const requested = new URLSearchParams(location.search).get('platform');
  const preferred = platforms.includes(requested) ? requested : detectPlatform();
  const ordered = platforms.includes(preferred) ? [preferred, ...platforms.filter(platform => platform !== preferred)] : platforms;
  return <div className="product-release-actions">{ordered.map((platform, index) => <a key={platform} className={`button ${secondary || index > 0 ? 'secondary' : 'blue'}`} href={releases[platform]} target="_blank" rel="noreferrer" data-platform={platform}>{t('Скачать для {platform}', { platform })} <ArrowUpRight size={18} /></a>)}</div>;
}

export function ProductOverview({ products, renderArtwork }) {
  const { t } = useI18n();
  return <div className="inner-page overview-page">
    <section className="page-hero content-width"><p className="page-eyebrow">{t('ПРОДУКТЫ VOICESPACE')}</p><h1>{t('Один голос.')}<br /><span>{t('Больше возможностей.')}</span></h1><p className="page-lead">{t('На компьютере, на телефоне, в Telegram.')}<br />{t('Выберите своё пространство для работы с речью.')}</p>{detectPlatform() && <a className="button blue" href={productPath()}>{t('Скачать VoiceSpace')} <ArrowDown size={18} /></a>}</section>
    <section className="product-catalog content-width" aria-label={t('Все продукты')}>{products.map(product => <Reveal key={product.id} className="catalog-card"><a className="catalog-art" href={product.id === 'bot' ? botUrl : `/product/${product.id}/`} aria-label={t('Узнать о {product}', { product: t(product.title) })}>{renderArtwork(product)}</a><div className="catalog-copy"><h2><a href={product.id === 'bot' ? botUrl : `/product/${product.id}/`}>{t(product.title)}</a></h2><p>{t(details[product.id].intro)}</p><a className="page-text-link" href={product.id === 'bot' ? botUrl : `/product/${product.id}/`}>{t(product.id === 'bot' ? 'Открыть в Telegram' : 'Изучить продукт')} <ArrowRight size={18} /></a></div></Reveal>)}</section>
  </div>;
}

function ProductHero({ product, headline, renderArtwork }) {
  const surface = useRef(null);
  const frame = useRef(null);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const reset = () => {
    cancelAnimationFrame(frame.current);
    const node = surface.current;
    if (!node) return;
    for (const property of ['--card-x', '--card-y', '--card-rx', '--card-ry']) node.style.removeProperty(property);
  };
  const followPointer = event => {
    if (event.pointerType !== 'mouse' || !matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
    const y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const node = surface.current;
      if (!node) return;
      node.style.setProperty('--card-x', `${x * 10}px`);
      node.style.setProperty('--card-y', `${y * 8}px`);
      node.style.setProperty('--card-rx', `${-y * 4}deg`);
      node.style.setProperty('--card-ry', `${x * 5}deg`);
    });
  };

  return <Reveal className="product-hero-wrap content-width"><div ref={surface} className="product-hero-art" onPointerMove={followPointer} onPointerLeave={reset} onPointerCancel={reset}><div className="product-art-heading"><span>{headline}</span><span className="art-wordmark"><img src="/logo.svg" alt="" />VoiceSpace</span></div><div className="product-hero-image">{renderArtwork(product)}</div></div></Reveal>;
}

export function ProductPage({ product, renderArtwork }) {
  const { t } = useI18n();
  const source = details[product.id];
  const content = { ...source, intro: t(source.intro), headline: t(source.headline), featureTitle: t(source.featureTitle), features: source.features.map(([Icon, title, text]) => [Icon, t(title), t(text)]) };
  return <div className={`inner-page product-detail detail-${product.id}`}>
    <section className="page-hero content-width"><h1>{t(product.title.replace(' ( Скоро )', ''))}</h1><p className="page-lead">{content.intro}</p><ProductAction product={product} />{product.id === 'api' && <span className="coming-label">{t('В разработке · публичный API пока недоступен')}</span>}</section>
    <ProductHero product={product} headline={content.headline} renderArtwork={renderArtwork} />
    <section id="features" className="detail-features content-width"><Reveal><h2 className="page-section-title">{content.featureTitle}</h2></Reveal><div className="feature-media-grid"><Reveal className="feature-media-card"><div className="feature-media-art">{renderArtwork(product)}</div><h3>{content.features[0][1]}</h3><p>{content.features[0][2]}</p></Reveal><Reveal className="feature-media-card"><div className={`feature-media-art signal-art signal-${product.id}`} aria-hidden="true"><div className="signal-orbit" /><div className="signal-wave">{Array.from({ length: 41 }, (_, i) => <i key={i} style={{ '--signal-height': `${20 + Math.sin(i * .63) ** 2 * 90}px`, '--signal-delay': `${i * -.12}s` }} />)}</div><span className="signal-caption">{product.id === 'api' ? '{ coming soon }' : product.id === 'bot' ? '@VoiceSpaceRobot' : t('Ваш голос → текст')}</span></div><h3>{content.features[1][1]}</h3><p>{content.features[1][2]}</p></Reveal></div><div className="detail-feature-grid">{content.features.map(([Icon, title, text], i) => <Reveal key={title} className="detail-feature"><span className="feature-icon"><Icon size={26} strokeWidth={1.4} /></span><span className="feature-index">0{i + 1}</span><h3>{title}</h3><p>{text}</p></Reveal>)}</div></section>
  </div>;
}
