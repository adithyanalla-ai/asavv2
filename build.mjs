import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

fs.rmSync('dist', { recursive: true, force: true });
fs.cpSync('public', 'dist/public', { recursive: true });
fs.mkdirSync('dist/public/assets', { recursive: true });
fs.mkdirSync('dist/public/fonts', { recursive: true });

await esbuild.build({
  entryPoints: ['src/server/index.ts'], outfile: 'dist/server.js', bundle: true, platform: 'node', target: 'node20', format: 'cjs', jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' }, minify: false, legalComments: 'eof', logLevel: 'warning',
});
await esbuild.build({ entryPoints: ['src/client/main.ts'], outfile: 'dist/public/assets/app.js', bundle: true, minify: true, target: 'es2020', format: 'iife', logLevel: 'warning' });
for (const [src, out] of [['src/styles/site.css', 'site.css'], ['src/styles/admin.css', 'admin.css']]) {
  const css = await esbuild.transform(fs.readFileSync(src, 'utf8'), { loader: 'css', minify: true });
  fs.writeFileSync(`dist/public/assets/${out}`, css.code);
}
// "type": "module" is set at the root, the server bundle is CommonJS
fs.writeFileSync('dist/package.json', '{"type":"commonjs"}\n');

// Self-host fonts: brand fonts from @fontsource when installed, bundled open-licence fallbacks otherwise.
const face = (family, weight, file, format, extra = '') => `@font-face{font-family:'${family}';font-weight:${weight};font-display:swap;src:url('/fonts/${file}') format('${format}')${extra}}`;
let fonts = [face('Fallback Sans', '400 500', 'InstrumentSans-Regular.ttf', 'truetype'), face('Fallback Sans', '600 800', 'InstrumentSans-Bold.ttf', 'truetype')];
let plex = false;
const missing = [];
for (const [pkg, family, weights] of [['manrope', 'Manrope', [600, 700, 800]], ['plus-jakarta-sans', 'Plus Jakarta Sans', [400, 500, 600]], ['ibm-plex-mono', 'IBM Plex Mono', [400, 500]]]) {
  for (const w of weights) {
    const name = `${pkg}-latin-${w}-normal.woff2`;
    const from = path.join('node_modules/@fontsource', pkg, 'files', name);
    if (fs.existsSync(from)) { fs.copyFileSync(from, `dist/public/fonts/${name}`); fonts.push(face(family, w, name, 'woff2')); if (pkg === 'ibm-plex-mono') plex = true; }
    else missing.push(`${family} ${w}`);
  }
}
if (!plex) fonts.push(face('IBM Plex Mono', '400 500', 'IBMPlexMono-Regular.ttf', 'truetype'));
fs.writeFileSync('dist/public/assets/fonts.css', fonts.join('\n'));
if (missing.length) console.warn(`Brand fonts not installed (${missing.length} files); using bundled fallbacks. Run "npm install" to add them.`);

// On Vercel, also emit its Build Output format: static files plus one function that renders pages.
if (process.env.VERCEL) {
  const out = '.vercel/output', fn = `${out}/functions/index.func`;
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(fn, { recursive: true });
  fs.cpSync('dist/public', `${out}/static`, { recursive: true });
  fs.copyFileSync('dist/server.js', `${fn}/server.js`);
  fs.writeFileSync(`${fn}/index.js`, `process.env.ASSET_VERSION = '${Date.now()}';\nmodule.exports = require('./server.js').handler;\n`);
  fs.writeFileSync(`${fn}/package.json`, '{"type":"commonjs"}\n');
  fs.writeFileSync(`${fn}/.vc-config.json`, JSON.stringify({ runtime: 'nodejs22.x', handler: 'index.js', launcherType: 'Nodejs', shouldAddHelpers: false }));
  fs.writeFileSync(`${out}/config.json`, JSON.stringify({ version: 3, routes: [{ handle: 'filesystem' }, { src: '/(.*)', dest: '/index' }] }));
  console.log('Vercel output → .vercel/output');
}
console.log('Build complete → dist/');
