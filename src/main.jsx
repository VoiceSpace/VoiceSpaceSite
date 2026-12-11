import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowUpRight, X, Play, Pause, Monitor, Smartphone } from 'lucide-react';
import introVideo from '../1212 (1)(2).mp4?url';
import DownloadParticles from './DownloadParticles';
import HeaderNavigation from './HeaderNavigation';
import ScrollBlur from './ScrollBlur';
import artwork from './design-assets.json';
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
  const [text, setText] = useState(heroPhrases[0]);

  useEffect(() => {
    setText(heroPhrases[0]);
    if (reducedMotion) return;

    let phrase = 0;
    let length = heroPhrases[0].length;
    let deleting = true;
    let timer;
    function tick() {
      const current = heroPhrases[phrase];
      length += deleting ? -1 : 1;
      setText(current.slice(0, length));

      if (deleting && length === 0) {
        phrase = (phrase + 1) % heroPhrases.length;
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
  }, [reducedMotion]);

  return <h1 id="hero-title"><span className="sr-only">VoiceSpace — ваш голос, идеи и возможности AI.</span><span className={`hero-typing${reducedMotion ? '' : ' animated'}`} aria-hidden="true">{reducedMotion ? heroPhrases[0] : text}</span></h1>;
}

function Brand() {
  return <a className="brand" href="#main" aria-label="VoiceSpace — главная"><img src="/logo.svg" alt="" width="31" height="31" /><span>VoiceSpace</span></a>;
}

function AsciiSoon({ reducedMotion }) {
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
  return <div ref={containerRef} className="product-art api-art" role="img" aria-label="VoiceSpace API — скоро. Надпись Soon из ASCII-символов.">
    <span className="soon-label" aria-hidden="true">{'{ Soon }'}</span>
    <canvas ref={canvasRef} className="ascii-canvas" aria-hidden="true" />
  </div>;
}

function Artwork({ product, reducedMotion }) {
  if (product.id === 'api') return <AsciiSoon reducedMotion={reducedMotion} />;
  return <img className="product-artwork" src={artwork[product.id]} alt={`Интерфейс ${product.title}`} loading="lazy" width="1000" height="1000" />;
}

function ProductCard({ product, reducedMotion, onDownload, onInfo }) {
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
    <div className="product-copy"><h2>{product.title}</h2><p>{product.description}</p><div className="product-actions">{product.platforms.map(platform => <button key={platform} className="button secondary" onClick={() => onDownload('', platform)}>{platform}</button>)}{product.id === 'bot' && <a className="button blue" href="https://t.me/VoiceSpaceRobot" target="_blank" rel="noopener noreferrer">Открыть в Telegram <ArrowUpRight size={18} /></a>}{product.id === 'api' && <><button className="button secondary" onClick={() => onInfo('VoiceSpace API')}>Изучить продукт</button><button className="button blue" onClick={() => onInfo('VoiceSpace API')}>Начать</button></>}</div></div>
    <div className="product-visual"><Artwork product={product} reducedMotion={reducedMotion} /></div>
  </article>;
}

function DownloadDialog({ architecture, initialPlatform, onClose }) {
  const [platform, setPlatform] = useState(initialPlatform);
  const closeRef = useRef(null);
  useEffect(() => {
    const trigger = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const keydown = event => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab') return;
      const controls = [...document.querySelectorAll('.download-dialog button, .download-dialog a')];
      const first = controls[0], last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', keydown);
    return () => { document.body.style.overflow = oldOverflow; document.removeEventListener('keydown', keydown); trigger?.focus(); };
  }, [onClose]);
  return <div className="dialog-backdrop" onClick={event => { if (event.target === event.currentTarget) onClose(); }}><section className="download-dialog" role="dialog" aria-modal="true" aria-labelledby="download-title"><button ref={closeRef} className="dialog-close icon-button" onClick={onClose} aria-label="Закрыть"><X /></button><img className="dialog-logo" src="/logo.svg" alt="" /><h2 id="download-title">Скачать VoiceSpace</h2><p>Выберите вашу платформу{architecture ? ` · ${architecture}` : ''}.</p><div className="platform-options">{['Windows', 'macOS', 'iOS', 'Android'].map(item => <button key={item} aria-pressed={platform === item} onClick={() => setPlatform(item)}>{['Windows', 'macOS'].includes(item) ? <Monitor size={20} /> : <Smartphone size={20} />}{item}</button>)}</div><p className="download-message" role="status">Ссылка на установщик для {platform}{architecture ? ` (${architecture})` : ''} пока не опубликована.</p><a className="button blue" href="https://github.com/redjex" target="_blank" rel="noreferrer">Следить за релизами <ArrowUpRight size={18} /></a></section></div>;
}

function IntroVideo({ reducedMotion }) {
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

  return <section ref={sectionRef} id="intro" className="intro-media" aria-label="Видео о VoiceSpace">
    <div className="intro-stage">
      <video ref={videoRef} src={introVideo} autoPlay={!reducedMotion} loop muted playsInline preload="metadata" disablePictureInPicture onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} aria-label="Презентация VoiceSpace" />
      <button className="intro-control" onClick={toggle} aria-label={playing ? 'Приостановить презентацию' : 'Воспроизвести презентацию'}>
        {playing ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}
      </button>
    </div>
  </section>;
}

function App() {
  const [download, setDownload] = useState(null);
  const [notice, setNotice] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(true);
  const noticeCloseRef = useRef(null);
  const closeDownload = React.useCallback(() => setDownload(null), []);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update(); media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => { if (notice) noticeCloseRef.current?.focus(); }, [notice]);
  const openDownload = (architecture = '', platform = 'Windows') => setDownload({ architecture, platform });
  const showInfo = title => setNotice(title);
  const productLinks = products.map(product => <a key={product.id} href={`#${product.id}`}>{product.title}</a>);
  return <>
    <a className="skip-link" href="#main">К содержимому</a>
    <HeaderNavigation brand={<Brand />} products={products} onDownload={openDownload} onInfo={showInfo} />
    <main id="main">
      <section className="hero" aria-labelledby="hero-title"><div className="hero-content"><HeroTitle reducedMotion={reducedMotion} /><div className="hero-actions"><a className="button secondary" href="#about">Подробнее</a><button className="button blue" onClick={() => openDownload()}>Скачать <ArrowDown size={22} /></button></div></div></section>
      <IntroVideo reducedMotion={reducedMotion} />
      <section id="about" className="about content-width"><h2>VoiceSpace превращает <span>ваш голос в текст</span>: диктовка, встречи, лекции и интервью. Распознавание работает <span>на вашем устройстве</span> — аудио и расшифровки не отправляются на сервер.</h2></section>
      <section id="products" className="products content-width" aria-label="Продукты VoiceSpace">{products.map(product => <ProductCard key={product.id} product={product} reducedMotion={reducedMotion} onDownload={openDownload} onInfo={showInfo} />)}</section>
      <section id="download" className="download-section"><div className="download-banner"><DownloadParticles reducedMotion={reducedMotion} /><div className="download-copy"><h2>Начать использование<br />VoiceSpace</h2><div className="download-actions"><button className="button blue" onClick={() => openDownload('x64')}>Скачать для x64</button><button className="button dark-secondary" onClick={() => openDownload('ARM64', 'macOS')}>Скачать для ARM64</button></div></div></div></section>
    </main>
    <footer className="site-footer">
      <div className="footer-main content-width"><h2>Узнайте больше о VoiceSpace</h2><div className="footer-column"><h3>Продукт</h3><a href="#products">Все платформы</a><button onClick={() => openDownload()}>Скачать</button>{productLinks}</div><div className="footer-column"><h3>Ресурсы</h3><a href="#about">О VoiceSpace</a><a href="https://github.com/redjex" target="_blank" rel="noreferrer">GitHub разработчика</a><a href="#download">Выбрать платформу</a></div></div>
      <div className="footer-bottom">
        <div className="footer-identity"><Brand /></div>
        <nav aria-label="Информация о проекте">
          <a href="#products">Продукты</a>
          <button onClick={() => openDownload()}>Скачать VoiceSpace</button>
          <a href="https://t.me/VoiceSpaceRobot" target="_blank" rel="noopener noreferrer">Telegram-бот</a>
          <a href="https://github.com/redjex" target="_blank" rel="noreferrer">О разработчике</a>
          {['Безопасность', 'Правила использования'].map(title => <button key={title} onClick={() => showInfo(title)}>{title}</button>)}
        </nav>
        <div className="footer-credits"><p>© 2026 VoiceSpace. Все права защищены.</p><p>Дизайн разработан <a href="https://github.com/redjex" target="_blank" rel="noreferrer">redjex</a> 2026</p></div>
      </div>
    </footer>
    <ScrollBlur />
    {download && <DownloadDialog architecture={download.architecture} initialPlatform={download.platform} onClose={closeDownload} />}
    {notice && <div className="dialog-backdrop" onClick={event => { if (event.target === event.currentTarget) setNotice(null); }} onKeyDown={event => { if (event.key === 'Escape') setNotice(null); if (event.key === 'Tab') { event.preventDefault(); noticeCloseRef.current?.focus(); } }}><section className="info-dialog" role="dialog" aria-modal="true" aria-labelledby="info-title"><button ref={noticeCloseRef} className="dialog-close icon-button" aria-label="Закрыть" onClick={() => setNotice(null)}><X /></button><h2 id="info-title">{notice}</h2><p>{notice === 'VoiceSpace API' ? 'VoiceSpace API появится позже. Следите за обновлениями проекта.' : 'Этот раздел ещё готовится к публикации.'}</p></section></div>}
  </>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
