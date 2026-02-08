import * as esbuild from 'esbuild';
import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

const ROOT = path.resolve(__dirname, '..');
const PLUGINS_SRC = path.join(ROOT, 'src/renderer/plugins');
const OUT_DIR = path.join(ROOT, 'out/plugins');

interface PluginMeta {
  dir: string;
  id: string;
  name: string;
  version: string;
  description: string;
}

const plugins: PluginMeta[] = [
  {
    dir: 'rest-recorder',
    id: 'rest-recorder',
    name: 'REST Recorder',
    version: '1.0.0',
    description: 'Record and export RESTful requests from the browser',
  },
  {
    dir: 'request-analyzer',
    id: 'request-analyzer',
    name: 'Request Analyzer',
    version: '1.0.0',
    description: 'Analyze parameter correlations and call chains',
  },
  {
    dir: 'script-replay',
    id: 'script-replay',
    name: 'Script Replay',
    version: '1.0.0',
    description:
      'Generate replay scripts from REST recordings using customizable templates',
  },
];

/**
 * esbuild plugin: inject CSS into the document at runtime via <style> tag.
 * Replaces CSS file imports with JS that appends the CSS text to <head>.
 */
const cssInjectPlugin: esbuild.Plugin = {
  name: 'css-inject',
  setup(build) {
    build.onLoad({ filter: /\.css$/ }, async (args) => {
      const css = await fs.promises.readFile(args.path, 'utf8');
      const escaped = JSON.stringify(css);
      return {
        contents: `
          (function() {
            if (typeof document !== 'undefined') {
              var style = document.createElement('style');
              style.textContent = ${escaped};
              document.head.appendChild(style);
            }
          })();
        `,
        loader: 'js',
      };
    });
  },
};

async function buildPlugin(meta: PluginMeta): Promise<void> {
  const entryPoint = path.join(PLUGINS_SRC, meta.dir, 'index.tsx');
  const outDir = path.join(OUT_DIR, meta.id);

  // Clean and create output directory
  if (fs.existsSync(outDir)) {
    fs.rmSync(outDir, { recursive: true });
  }
  fs.mkdirSync(outDir, { recursive: true });

  // Bundle with esbuild
  await esbuild.build({
    entryPoints: [entryPoint],
    bundle: true,
    format: 'iife',
    globalName: 'exports',
    outfile: path.join(outDir, 'index.js'),
    platform: 'browser',
    target: 'es2020',
    external: ['react'],
    alias: {
      '@shared': path.join(ROOT, 'src/shared'),
      '@renderer': path.join(ROOT, 'src/renderer'),
    },
    plugins: [cssInjectPlugin],
    // Map react imports to the global React provided by the host
    banner: {
      js: 'var React = (typeof globalThis !== "undefined" ? globalThis : window).React;',
    },
    define: {
      'process.env.NODE_ENV': '"production"',
    },
    minify: true,
    sourcemap: false,
  });

  // Write manifest.json
  const manifest = {
    id: meta.id,
    name: meta.name,
    version: meta.version,
    description: meta.description,
    main: 'index.js',
  };
  fs.writeFileSync(
    path.join(outDir, 'manifest.json'),
    JSON.stringify(manifest, null, 2)
  );

  // Create zip archive
  const zipPath = path.join(OUT_DIR, `${meta.id}.zip`);
  if (fs.existsSync(zipPath)) {
    fs.unlinkSync(zipPath);
  }

  // Use PowerShell Compress-Archive on Windows
  const psCommand = `Compress-Archive -Path "${outDir}\\*" -DestinationPath "${zipPath}" -Force`;
  execSync(`powershell -NoProfile -Command "${psCommand}"`, {
    stdio: 'inherit',
  });

  console.log(`  [OK] ${meta.id} -> ${outDir} + ${meta.id}.zip`);
}

async function main(): Promise<void> {
  console.log('Building plugins...\n');

  // Ensure output directory exists
  if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  }

  for (const meta of plugins) {
    await buildPlugin(meta);
  }

  console.log('\nAll plugins built successfully.');
}

main().catch((err) => {
  console.error('Plugin build failed:', err);
  process.exit(1);
});
