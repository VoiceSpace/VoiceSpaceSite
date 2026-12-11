import { useEffect, useRef } from 'react';

export default function ScrollBlur() {
  const overlay = useRef(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const remaining = document.documentElement.scrollHeight - innerHeight - scrollY;
      const strength = Math.max(0, Math.min(1, scrollY / 140, remaining / 180));
      overlay.current?.style.setProperty('--scroll-blur-opacity', strength.toFixed(3));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
    };
  }, []);

  return <div ref={overlay} className="scroll-bottom-blur" aria-hidden="true" />;
}
