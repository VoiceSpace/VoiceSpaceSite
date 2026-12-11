import { useEffect, useRef } from 'react';

export default function DownloadParticles({ reducedMotion }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    let scene, disposed = false, visible = false, frame = 0;
    let loading;
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      scene?.stop();
    };
    const render = () => {
      frame = 0;
      if (disposed || !visible || document.hidden || reducedMotion) return;
      scene.render();
      frame = requestAnimationFrame(render);
    };
    const start = async () => {
      if (disposed || !visible || document.hidden) return;
      if (!scene) {
        loading ??= import('./vendor/antigravity/MainParticlesComponent.astro_astro_type_script_index_0_lang.CYDHFUdy.js');
        try {
          const { ParticleScene } = await loading;
          if (disposed || scene) return;
          scene = new ParticleScene({
            container, theme: 'dark', interactive: true,
            ringWidth: .15, ringWidth2: .05, ringDisplacement: .23,
            density: 220, particlesScale: .65,
          });
          const accent = getComputedStyle(container).getPropertyValue('--blue').trim();
          scene.particles.renderMaterial.uniforms.uColor1.value.set(accent);
          scene.particles.renderMaterial.uniforms.uColor2.value.set(accent);
          scene.renderer.domElement.className = 'download-particles';
          // Settle the simulation so the static reduced-motion frame is complete.
          if (reducedMotion) {
            for (let index = 0; index < 32; index++) scene.render();
            scene.stop();
            return;
          }
        } catch (error) {
          console.error('Unable to initialize download particles', error);
          return;
        }
      }
      if (!visible || document.hidden || reducedMotion || frame) return;
      scene.resume();
      frame = requestAnimationFrame(render);
    };
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible) start(); else stop();
    }, { rootMargin: '100px' });
    observer.observe(container);
    const resizeObserver = new ResizeObserver(() => {
      if (!scene) return;
      scene.onWindowResize();
      if (reducedMotion) {
        scene.resume();
        scene.render();
        scene.stop();
      }
    });
    resizeObserver.observe(container);
    const visibility = () => { if (document.hidden) stop(); else start(); };
    document.addEventListener('visibilitychange', visibility);
    return () => {
      disposed = true;
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      scene?.killParticles();
      scene?.kill();
    };
  }, [reducedMotion]);

  return <div ref={containerRef} className="download-particle-container" aria-hidden="true" />;
}
