import path from 'node:path';
import { defineConfig } from 'vite';
import portfinder from 'portfinder';
import { ViteEjsPlugin } from 'vite-plugin-ejs';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import { fileURLToPath } from 'url';
import { createViteLogger } from './vite-logger.js'
import rollupOptions from './rollupOptions.js';
import { ejsStore } from './ejs-store.js';
import { moveHtmlUrlAfterBuildPlugin } from './plugins/move-html-url-after-build-plugin.js';
import { removeCrossOriginPlugin } from './plugins/remove-cross-origin-plugin.js';
import { removeFilesAfterBuildPlugin } from './plugins/remove-files-after-build-plugin.js';
import { replaceCssPathsPlugin } from './plugins/replace-css-paths-plugin.js';
import { selectiveMinifyPlugin } from './plugins/selective-minify-plugin.js';
import { ejsPartialsFullReloadPlugin } from './plugins/ejs-partials-full-reload-plugin.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const USE_BUILD2 = process.env.USE_BUILD2 === 'true';

export default defineConfig(async ({ command, mode }) => {
  const buildDir = path.join(__dirname, 'build');
  const host = '0.0.0.0'
  const port =
    command === 'serve'
      ? await portfinder.getPortPromise({ port: 8080, stopPort: 8100 })
      : 8080
  
  return {
    base: './',
    server: {
      port,
      host,
      strictPort: true,
      open: true,  // 브라우저 자동 열기
    },
    build: {
      outDir: 'build',  // 빌드 출력 폴더 (나중에 build/dev로 변경)
      minify: false,
      assetsInlineLimit: 0, // base64 URL 사용 X
      rollupOptions: rollupOptions(command),
    },
    css: {
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler',  // 최신 sass API 사용 (권장)
        }
      },
      devSourcemap: true,  // 개발 서버에서 CSS 소스맵 활성화
    },
    plugins: [
      ejsPartialsFullReloadPlugin({ watchDirs: ['src/html']}),
      ViteEjsPlugin(ejsStore, {
        ejs: {
          root: path.join(__dirname, 'src'),
        }
      }),
      viteStaticCopy({
        targets: [
          { src: 'src/images/*', dest: 'images'},
          { src: 'src/fonts/*', dest: 'fonts'},
        ],
      }),
      // moveHtmlUrlAfterBuildPlugin(buildDir), // 폴더 구조 변경에 따른 HTML 파일 내 URL 경로 이동 플러그인
      removeCrossOriginPlugin(buildDir), // HTML 파일 내 crossorigin 속성 제거 플러그인
      USE_BUILD2 ? removeFilesAfterBuildPlugin(buildDir) : null, // 빌드 후 특정 폴더 및 파일 제거 기능
      USE_BUILD2 ? replaceCssPathsPlugin(buildDir) : null, // css 파일 내 경로 치환 기능
      selectiveMinifyPlugin(buildDir), // 빌드 후 특정 파일 압축 기능
    ].filter(Boolean),
    customLogger: createViteLogger(command),
  }
});
