import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

function syncRootPortraitPlugin(): Plugin {
  const syncPortrait = () => {
    const rootPhoto = path.resolve(rootDir, 'formal profile.jpeg');
    const publicPhoto = path.resolve(rootDir, 'public', 'formal profile.jpeg');
    if (fs.existsSync(rootPhoto)) {
      fs.mkdirSync(path.dirname(publicPhoto), { recursive: true });
      const rootStat = fs.statSync(rootPhoto);
      const publicExists = fs.existsSync(publicPhoto);
      const publicStat = publicExists ? fs.statSync(publicPhoto) : null;
      if (!publicStat || rootStat.mtimeMs > publicStat.mtimeMs || rootStat.size !== publicStat.size) {
        fs.copyFileSync(rootPhoto, publicPhoto);
      }
    }
  };

  return {
    name: 'sync-root-portrait',
    buildStart() {
      syncPortrait();
    },
    configureServer() {
      syncPortrait();
    },
  };
}

export default defineConfig({
  base: '/demo-2/',
  plugins: [react(), syncRootPortraitPlugin()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
});
