import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowUpRight, X, Play, Pause } from 'lucide-react';
import introVideo from '../1212 (1)(2).mp4?url';
import DownloadParticles from './DownloadParticles';
import HeaderNavigation from './HeaderNavigation';
import ScrollBlur from './ScrollBlur';
import artwork from './design-assets.json';
import { ProductAction, ProductOverview, ProductPage } from './ProductPages';
import { LanguageProvider, useI18n } from './i18n';
import { botUrl, githubUrl, platformPickerUrl, platformProductPath, productPath } from './releases';
import LegalPage, { legalTitle } from './LegalPages';
import './styles.css';

const products = [
  {
    id: 'app', platforms: ['Windows', 'macOS'], title: 'VoiceSpace App',
    description: 'VoiceSpace для Windows и macOS: диктуйте в активное окно, записывайте встречи и превращайте аудиофайлы в текст с разделением по спикерам. Распознавание работает локально — аудио остаётся на компьютере.',
  },
  {
    id: 'bot', platforms: [], title: 'VoiceSpace Bot',
    description: 'Отдельный формат VoiceSpace — бот в Telegram. Подробности о запуске, доступных командах и работе с аудио будут опубликованы здесь.',
  },
  {
    id: 'mobile', platforms: ['Android', 'iOS'], title: 'VoiceSpace Mobile App',
    description: 'VoiceSpace для Android и iPhone: записывайте лекции, встречи и свои мысли, импортируйте аудио и читайте расшифровки по времени или по спикерам. Всё сохраняется в библиотеке, а речь распознаётся на устройстве.',
  },
  {
    id: 'api', platforms: [], title: 'VoiceSpace API ( Скоро )',
    description: 'VoiceSpace API — будущий способ интегрировать возможности проекта в ваши приложения и сервисы. Документация и условия доступа появятся после запуска.',
  },
];

const heroPhrases = [
  'Откройте для себя\nиспользование AI',
  'Просто говорите.\nVoiceSpace запишет.',
  'Сохраняйте идеи.\nСоздавайте больше.',
  'Меньше рутины.\nБольше возможностей.',
  'От первой мысли —\nк большим открытиям.',
];

function HeroTitle({ reducedMotion }) {
  const { t } = useI18n();
  const phrases = heroPhrases.map(phrase => t(phrase));
  const [text, setText] = useState(heroPhrases[0]);

  useEffect(() => {
    const phrases = heroPhrases.map(phrase => t(phrase));
    setText(phrases[0]);
    if (reducedMotion) return;

    let phrase = 0;
    let length = phrases[0].length;
    let deleting = true;
    let timer;
    function tick() {
      const current = phrases[phrase];
      length += deleting ? -1 : 1;
      setText(current.slice(0, length));

      if (deleting && length === 0) {
        phrase = (phrase + 1) % phrases.length;
        deleting = false;
        timer = setTimeout(tick, 350);
      } else if (!deleting && length === current.length) {
        deleting = true;
        timer = setTimeout(tick, 3000);
      } else {
        timer = setTimeout(tick, deleting ? 25 : 65);
      }
    }
    timer = setTimeout(tick, 3000);
    return () => clearTimeout(timer);
  }, [reducedMotion, t]);

  return <h1 id="hero-title"><span className="sr-only">{t('VoiceSpace — ваш голос, идеи и возможности AI.')}</span><span className={`hero-typing${reducedMotion ? '' : ' animated'}`} aria-hidden="true">{reducedMotion ? phrases[0] : text}</span></h1>;
}

function Brand() {
  const { t } = useI18n();
  return <a className="brand" href="/" aria-label={t('VoiceSpace — главная')}><img src="/logo.svg" alt="" width="31" height="31" /><span>VoiceSpace</span></a>;
}

function AsciiSoon({ reducedMotion }) {
  const { t } = useI18n();
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const source = document.createElement('canvas');
    const sample = source.getContext('2d', { willReadFrequently: true });
    if (!context || !sample) return;
    let pixels = null;
    let columns = 0, rows = 0, width = 0, height = 0;
    let visible = false, frame = 0, lastFrame = -Infinity, disposed = false;
    const characters = ' .,:;+=xX#@';
    const draw = time => {
      if (!pixels) return;
      const cellWidth = width / columns, cellHeight = height / rows;
      context.clearRect(0, 0, width, height);
      context.font = `${cellHeight}px monospace`;
      context.textBaseline = 'top';
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < columns; x++) {
          const index = (y * columns + x) * 4;
          const r = pixels[index], g = pixels[index + 1], b = pixels[index + 2];
          const luminance = (.2126 * r + .7152 * g + .0722 * b) / 255;
          if (luminance < .12) continue;
          const wave = reducedMotion ? 0 : Math.sin(x * .24 + y * .18 - time * .002) * 2;
          const glyph = characters[Math.max(2, Math.min(characters.length - 1, Math.floor(luminance * (characters.length - 1) + wave)))];
          context.fillStyle = `rgba(255,255,255,${.45 + luminance * .55})`;
          context.fillText(glyph, x * cellWidth, y * cellHeight);
        }
      }
    };
    const animate = time => {
      frame = 0;
      if (!visible || document.hidden || reducedMotion || disposed) return;
      if (time - lastFrame >= 65) { draw(time); lastFrame = time; }
      frame = requestAnimationFrame(animate);
    };
    const start = () => {
      if (!frame && visible && !document.hidden && !reducedMotion && pixels) frame = requestAnimationFrame(animate);
    };
    const prepare = () => {
      if (disposed) return;
      width = container.clientWidth;
      height = container.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      columns = Math.min(160, Math.max(96, Math.floor(width / 5)));
      rows = Math.round(columns * .8);
      source.width = columns;
      source.height = rows;
      sample.fillStyle = '#000';
      sample.fillRect(0, 0, columns, rows);
      sample.fillStyle = '#fff';
      sample.font = `500 ${columns / 6}px Matter, Arial, sans-serif`;
      sample.textAlign = 'center';
      sample.textBaseline = 'middle';
      sample.fillText('{ Soon }', columns / 2, rows / 2);
      pixels = sample.getImageData(0, 0, columns, rows).data;
      draw(0);
      container.classList.add('ascii-ready');
      start();
    };
    const resize = new ResizeObserver(prepare);
    resize.observe(container);
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible) start();
      else { cancelAnimationFrame(frame); frame = 0; }
    });
    observer.observe(container);
    const visibility = () => {
      if (document.hidden) { cancelAnimationFrame(frame); frame = 0; }
      else start();
    };
    document.addEventListener('visibilitychange', visibility);
    prepare();
    document.fonts.ready.then(prepare);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect(); observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [reducedMotion]);
  return <div ref={containerRef} className="product-art api-art" role="img" aria-label={t('VoiceSpace API — скоро. Надпись Soon из ASCII-символов.')}>
    <span className="soon-label" aria-hidden="true">{'{ Soon }'}</span>
    <canvas ref={canvasRef} className="ascii-canvas" aria-hidden="true" />
  </div>;
}

function Artwork({ product, reducedMotion }) {
  const { t } = useI18n();
  if (product.id === 'api') return <AsciiSoon reducedMotion={reducedMotion} />;
  return <img className="product-artwork" src={artwork[product.id]} alt={t('Интерфейс {product}', { product: t(product.title) })} loading="lazy" width="1000" height="1000" />;
}

function ProductCard({ product, reducedMotion, onDownload, onInfo }) {
  const { t } = useI18n();
  const cardRef = useRef(null);
  useEffect(() => {
    const card = cardRef.current;
    if (reducedMotion || !('IntersectionObserver' in window)) {
      card.classList.remove('reveal-pending');
      return;
    }
    if (card.getBoundingClientRect().bottom <= 0) return;
    card.classList.add('reveal-pending');
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        card.classList.remove('reveal-pending');
        observer.disconnect();
      }
    }, { threshold: .12 });
    observer.observe(card);
    return () => observer.disconnect();
  }, [reducedMotion]);
  return <article ref={cardRef} id={product.id} className="product-row">
    <div className="product-copy"><h2><a href={product.id === 'bot' ? botUrl : `/product/${product.id}/`}>{t(product.title)}</a></h2><p>{t(product.description)}</p><div className="product-actions">{product.platforms.map(platform => <button key={platform} className="button secondary" onClick={() => onDownload(platform)}>{platform}</button>)}{product.id === 'bot' && <a className="button blue" href={botUrl} target="_blank" rel="noopener noreferrer">{t('Открыть в Telegram')} <ArrowUpRight size={18} /></a>}{product.id === 'api' && <><button className="button secondary" onClick={() => onInfo('VoiceSpace API')}>{t('Изучить продукт')}</button><button className="button blue" onClick={() => onInfo('VoiceSpace API')}>{t('Начать')}</button></>}</div></div>
    <div className="product-visual"><Artwork product={product} reducedMotion={reducedMotion} /></div>
  </article>;
}

function IntroVideo({ reducedMotion }) {
  const { t } = useI18n();
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (reducedMotion) {
      section.style.setProperty('--intro-progress', '1');
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const top = section.getBoundingClientRect().top;
      const progress = Math.max(0, Math.min(1, (innerHeight - top) / (innerHeight * .8)));
      section.style.setProperty('--intro-progress', String(progress));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) videoRef.current.pause();
    else videoRef.current.play().catch(() => setPlaying(false));
  }, [reducedMotion]);
  const toggle = async () => {
    const video = videoRef.current;
    if (!video.paused) video.pause();
    else {
      try { await video.play(); } catch { setPlaying(false); }
    }
  };

  return <section ref={sectionRef} id="intro" className="intro-media" aria-label={t('Видео о VoiceSpace')}>
    <div className="intro-stage">
      <video ref={videoRef} src={introVideo} autoPlay={!reducedMotion} loop muted playsInline preload="metadata" disablePictureInPicture onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} aria-label={t('Презентация VoiceSpace')} />
      <button className="intro-control" onClick={toggle} aria-label={t(playing ? 'Приостановить презентацию' : 'Воспроизвести презентацию')}>
        {playing ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}
      </button>
    </div>
  </section>;
}

function App() {
  const { t, language } = useI18n();
  const [notice, setNotice] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(true);
  const noticeCloseRef = useRef(null);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update(); media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => { if (notice) noticeCloseRef.current?.focus(); }, [notice]);
  const showInfo = title => setNotice(title);
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const selectedProduct = products.find(product => path === `/product/${product.id}`);
  const isHome = path === '/';
  const isDownload = path === '/download';
  const isOverview = path === '/product';
  const legalKind = path === '/privacy' ? 'privacy' : path === '/terms' ? 'terms' : null;
  const detectedPath = productPath();
  const downloadPath = selectedProduct?.platforms.length ? '#download'
    : isOverview && detectedPath === '/product/' ? '#platforms' : detectedPath;
  const navigateDownload = (platform) => {
    location.assign(platform ? platformProductPath(platform) : downloadPath);
  };
  useEffect(() => {
    if (!isDownload) return;
    const requested = new URLSearchParams(location.search).get('platform');
    location.replace(requested ? platformProductPath(requested) : productPath());
  }, [isDownload]);
  useEffect(() => {
    const title = selectedProduct ? selectedProduct.title.replace(' ( Скоро )', '') : isDownload ? 'Скачать VoiceSpace' : isOverview ? 'Продукты VoiceSpace' : 'VoiceSpace — просто говорите';
    document.title = legalKind ? `${legalTitle(legalKind, language)} — VoiceSpace` : t(title);
    const description = selectedProduct?.description || (isDownload ? 'VoiceSpace для macOS, Windows, Android и iOS. Выберите свою платформу и узнайте о доступности установщиков.' : 'VoiceSpace — локальное распознавание речи, диктовка и транскрибация на ваших устройствах.');
    document.querySelector('meta[name="description"]')?.setAttribute('content', legalKind ? `${legalTitle(legalKind, language)}. VoiceSpace · redjex · redjexs@gmail.com` : t(description));
  }, [path, t, language, legalKind]);
  useEffect(() => {
    if (!location.hash) return;
    const frame = requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));
    return () => cancelAnimationFrame(frame);
  }, [path]);
  const productLinks = products.map(product => <a key={product.id} href={product.id === 'bot' ? botUrl : `/product/${product.id}/`}>{t(product.title)}</a>);
  const renderArtwork = product => <Artwork product={product} reducedMotion={reducedMotion} />;
  return <>
    <a className="skip-link" href="#main">{t('К содержимому')}</a>
    <HeaderNavigation brand={<Brand />} products={products} onDownload={navigateDownload} onInfo={showInfo} />
    <main id="main">
      {isHome ? <>
       <section className="hero" aria-labelledby="hero-title"><div className="hero-content"><HeroTitle reducedMotion={reducedMotion} /><div className="hero-actions"><a className="button secondary" href="#about">{t('Подробнее')}</a><button className="button blue" onClick={() => navigateDownload()}>{t('Скачать')} <ArrowDown size={22} /></button></div></div></section>
      <IntroVideo reducedMotion={reducedMotion} />
        <section id="about" className="about content-width"><h2>{t('VoiceSpace — это ')}<span>{t('наша')}</span>{t(' платформа для разработчиков, школьников, студентов, которая позволяет ')}<span>{t('тратить меньше')}</span>{t(' времени на повседневные дела.')}</h2></section>
       <section id="products" className="products content-width" aria-label={t('Продукты VoiceSpace')}>{products.map(product => <ProductCard key={product.id} product={product} reducedMotion={reducedMotion} onDownload={navigateDownload} onInfo={() => location.assign(`/product/${product.id}/`)} />)}</section>
         </> : legalKind ? <LegalPage kind={legalKind} /> : selectedProduct ? <ProductPage product={selectedProduct} renderArtwork={renderArtwork} /> : isDownload ? null : isOverview ? <ProductOverview products={products} renderArtwork={renderArtwork} /> : <section className="page-hero inner-page content-width"><p className="page-eyebrow">404</p><h1>{t('Здесь пока тихо.')}</h1><p className="page-lead">{t('Такой страницы нет. Вернёмся в ваше пространство?')}</p><a className="button blue" href="/">{t('На главную')}</a></section>}
        <section id="download" className="download-section"><div className="download-banner"><DownloadParticles reducedMotion={reducedMotion} /><div className="download-copy"><h2>{t('Начать использование')}<br />VoiceSpace</h2><div className="download-actions">{selectedProduct ? <ProductAction product={selectedProduct} /> : <a className="button blue" href={downloadPath}>{t('Скачать VoiceSpace')} <ArrowDown size={18} /></a>}</div></div></div></section>
    </main>
    <footer className="site-footer">
      <div className="footer-main content-width"><h2>{t('Узнайте больше о VoiceSpace')}</h2><div className="footer-column"><h3>{t('Продукт')}</h3><a href="/product/">{t('Все продукты')}</a><a href={downloadPath}>{t('Скачать')}</a>{productLinks}</div><div className="footer-column"><h3>{t('Ресурсы')}</h3><a href="/#about">{t('О VoiceSpace')}</a><a href={githubUrl} target="_blank" rel="noreferrer">{t('VoiceSpace на GitHub')}</a><a href={platformPickerUrl}>{t('Выбрать платформу')}</a></div></div>
      <div className="footer-bottom">
        <div className="footer-identity"><Brand /></div>
        <nav aria-label={t('Информация о проекте')}>
          <a href="/product/">{t('Продукты')}</a>
          <a href={downloadPath}>{t('Скачать VoiceSpace')}</a>
          <a href={botUrl} target="_blank" rel="noopener noreferrer">{t('Telegram-бот')}</a>
          <a href={`${githubUrl}/VoiceSpaceSite`} target="_blank" rel="noreferrer">{t('Исходный код сайта')}</a>
          <a href="/privacy/">{t('Политика конфиденциальности')}</a>
          <a href="/terms/">{t('Правила использования')}</a>
        </nav>
        <div className="footer-credits"><p>{t('© 2026 VoiceSpace. Все права защищены.')}</p><p>{t('Дизайн разработан ')}<a href="https://github.com/redjex" target="_blank" rel="noreferrer">redjex</a> 2026</p></div>
      </div>
    </footer>
    <ScrollBlur />
    {notice && <div className="dialog-backdrop" onClick={event => { if (event.target === event.currentTarget) setNotice(null); }} onKeyDown={event => { if (event.key === 'Escape') setNotice(null); if (event.key === 'Tab') { event.preventDefault(); noticeCloseRef.current?.focus(); } }}><section className="info-dialog" role="dialog" aria-modal="true" aria-labelledby="info-title"><button ref={noticeCloseRef} className="dialog-close icon-button" aria-label={t('Закрыть')} onClick={() => setNotice(null)}><X /></button><h2 id="info-title">{t(notice)}</h2><p>{t(notice === 'VoiceSpace API' ? 'VoiceSpace API появится позже. Следите за обновлениями проекта.' : 'Этот раздел ещё готовится к публикации.')}</p></section></div>}
  </>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><LanguageProvider><App /></LanguageProvider></React.StrictMode>);
