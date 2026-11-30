import { build } from 'esbuild';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distAssetsDir = path.join(rootDir, 'dist', 'assets');
const outDir = path.join(rootDir, 'codepen-export');

if (!fs.existsSync(distAssetsDir)) {
  console.error('Missing dist/assets. Run "npm run build" before exporting for CodePen.');
  process.exit(1);
}

const files = fs.readdirSync(distAssetsDir);
const cssFile = files.find((f) => f.startsWith('index-') && f.endsWith('.css'));

if (!cssFile) {
  console.error('Missing compiled index CSS bundle in dist/assets.');
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });

const compiledCss = fs.readFileSync(path.join(distAssetsDir, cssFile), 'utf8');

const codepenHtml = `<!-- Paste into CodePen HTML panel -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap"
  rel="stylesheet"
/>
<div id="root"></div>
`;

const codepenCss = `/* Paste into CodePen CSS panel */
html, body {
  margin: 0;
  padding: 0;
  background-color: #020306;
  color: #f2f6fa;
  overflow: hidden;
}
${compiledCss}
`;

const esmCdnPlugin = {
  name: 'codepen-esm-cdn',
  setup(pluginBuild) {
    pluginBuild.onResolve({ filter: /\.css$/ }, (args) => ({
      path: args.path,
      namespace: 'ignore-css',
    }));
    pluginBuild.onLoad({ filter: /.*/, namespace: 'ignore-css' }, () => ({
      contents: '',
      loader: 'js',
    }));

    const cdnMap = {
      react: 'https://esm.sh/react@19.0.1',
      'react/jsx-runtime': 'https://esm.sh/react@19.0.1/jsx-runtime',
      'react-dom': 'https://esm.sh/react-dom@19.0.1',
      'react-dom/client': 'https://esm.sh/react-dom@19.0.1/client',
    };
    pluginBuild.onResolve({ filter: /^(react(\/jsx-runtime)?|react-dom(\/client)?)$/ }, (args) => ({
      path: cdnMap[args.path],
      external: true,
    }));
  },
};

const defaultAssetBase = process.env.CODEPEN_ASSET_BASE || 'https://iosumay.github.io/fedora-cosmic-atomic-boot';

const result = await build({
  entryPoints: [path.join(rootDir, 'src', 'main.tsx')],
  bundle: true,
  write: false,
  format: 'esm',
  jsx: 'automatic',
  minify: true,
  plugins: [esmCdnPlugin],
  banner: {
    js: `// Paste into CodePen JS panel\nwindow.__FCA_ASSET_BASE__ = window.__FCA_ASSET_BASE__ || ${JSON.stringify(defaultAssetBase)};`,
  },
});

const codepenJs = result.outputFiles[0].text;

fs.writeFileSync(path.join(outDir, 'codepen.html'), codepenHtml, 'utf8');
fs.writeFileSync(path.join(outDir, 'codepen.css'), codepenCss, 'utf8');
fs.writeFileSync(path.join(outDir, 'codepen.js'), codepenJs, 'utf8');

const jsKb = (Buffer.byteLength(codepenJs, 'utf8') / 1024).toFixed(1);
const cssKb = (Buffer.byteLength(codepenCss, 'utf8') / 1024).toFixed(1);
console.log(`Exported CodePen bundle to codepen-export/ (CSS: ${cssKb} KB, JS: ${jsKb} KB)`);
