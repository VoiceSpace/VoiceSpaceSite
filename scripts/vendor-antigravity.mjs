// Preserve the reference renderer and its dependency bundle for the requested
// visual match. Run explicitly to update the pinned upstream assets.
import { mkdir, writeFile } from 'node:fs/promises';

const origin = 'https://antigravity.google/_astro/';
const directory = new URL('../src/vendor/antigravity/', import.meta.url);
await mkdir(directory, { recursive: true });
for (const name of ['rolldown-runtime.XKyaHtl9.js', 'particleInteractionYield.BrOaJ3pM.js', 'MainParticlesComponent.astro_astro_type_script_index_0_lang.CYDHFUdy.js']) {
  const response = await fetch(origin + name);
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  let source = await response.text();
  if (name.startsWith('MainParticlesComponent')) {
    const bootstrap = source.indexOf(',L=D(),R=');
    if (bootstrap < 0) throw new Error('Upstream particle module structure changed');
    // React owns initialization, visibility, reduced motion and cleanup.
    source = source.slice(0, bootstrap) + ';\nexport { I as ParticleScene };\n';
  }
  await writeFile(new URL(name, directory), source);
}
