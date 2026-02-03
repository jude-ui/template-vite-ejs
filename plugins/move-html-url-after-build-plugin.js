/*
  move-html-url-after-build-plugin.js

  역할:
  - build/src/html 아래로 출력된 HTML 파일을 build/html로 이동
  - HTML 내부 src/href 상대경로를 이동된 위치 기준으로 재계산하여 링크 깨짐 방지

  해결하는 문제:
  - 빌드 산출물에서 src 폴더가 남지 않도록 구조를 정리하면서,
    HTML 안의 상대 경로가 기존 위치 기준으로 남아 깨지는 문제를 방지

  동작:
  1. buildDir/src/html 아래의 HTML 파일을 스캔
  2. src/html -> html 로 파일 이동
  3. 이동 전과 이동 후 경로를 기준으로 src/href 상대 URL 재작성
  4. 작업 후 buildDir/src/html 폴더 제거 (필요 시 buildDir/src도 제거)
*/
import fs from 'node:fs/promises';
import path from 'node:path';
import { globSync } from 'glob';
import { normalizePath } from 'vite';
import { DEBUG_MODE } from '../config.prj.js'; // DEBUG_MODE 임포트

const isSkippableUrl = (url) => {
  if (!url || typeof url !== 'string') return true;
  const u = url.trim();
  return /^(?:[a-z]+:|\/\/|\/|#)/i.test(u);
};

const toPosix = (p) => normalizePath(p);

const rewriteRelativeUrls = (html, oldRelPath, newRelPath) => {
  const oldDir = path.posix.dirname(toPosix(oldRelPath));
  const newDir = path.posix.dirname(toPosix(newRelPath));

  return html.replace(/\b(src|href)=(['"])(.*?)\2/g, (full, attr, quote, rawUrl) => {
    if (isSkippableUrl(rawUrl)) return full;

    const [urlPath, ...rest] = rawUrl.split(/([?#].*)/);
    const suffix = rest.join('');
    const absTargetOld = path.posix.normalize(path.posix.join(oldDir, toPosix(urlPath)));
    
    const absTarget = absTargetOld.startsWith('src/') 
      ? absTargetOld.replace(/^src\//, '') 
      : absTargetOld;

    let next = path.posix.relative(newDir, absTarget);
    if (!next.startsWith('.')) next = './' + next;

    return `${attr}=${quote}${toPosix(next)}${suffix}${quote}`;
  });
};

const moveHtmlUrlAfterBuildPlugin = (buildDirAbs) => {
  return {
    name: 'move-html-url-after-build',
    apply: 'build',
    enforce: 'post',

    async closeBundle() {
      const root = process.cwd();
      const absOutDir = buildDirAbs ? path.resolve(buildDirAbs) : path.resolve(root, 'build');

      const htmlFiles = globSync('src/html/**/*.html', { 
        cwd: absOutDir, 
        nodir: true,
        posix: true 
      });

      if (htmlFiles.length === 0) {
        if (DEBUG_MODE) console.log('\x1b[33m[move-html]\x1b[0m No HTML files found in src/html.');
        return;
      }

      if (DEBUG_MODE) console.log(`\x1b[36m[move-html]\x1b[0m Moving and rewriting ${htmlFiles.length} HTML files...`);

      // 파일 이동 및 URL 치환 병렬 처리
      await Promise.all(htmlFiles.map(async (oldRel) => {
        const newRel = oldRel.replace(/^src\//, '');
        const absOld = path.join(absOutDir, oldRel);
        const absNew = path.join(absOutDir, newRel);

        try {
          await fs.mkdir(path.dirname(absNew), { recursive: true });

          const source = await fs.readFile(absOld, 'utf8');
          const rewritten = rewriteRelativeUrls(source, oldRel, newRel);

          if (rewritten !== source) {
            await fs.writeFile(absNew, rewritten, 'utf8');
            await fs.unlink(absOld);
            if (DEBUG_MODE) console.log(`  \x1b[32m✓\x1b[0m Rewritten & Moved: ${newRel}`);
          } else {
            await fs.rename(absOld, absNew);
            if (DEBUG_MODE) console.log(`  \x1b[32m✓\x1b[0m Moved: ${newRel}`);
          }
        } catch (err) {
          console.error(`  \x1b[31m[error]\x1b[0m Failed to process ${oldRel}:`, err.message);
        }
      }));

      // 잔여 폴더 정리
      const absSrcHtml = path.join(absOutDir, 'src/html');
      const absSrc = path.join(absOutDir, 'src');

      await fs.rm(absSrcHtml, { recursive: true, force: true });
      
      try {
        const remaining = await fs.readdir(absSrc);
        if (remaining.length === 0) {
          await fs.rm(absSrc, { recursive: true, force: true });
          if (DEBUG_MODE) console.log('\x1b[32m[move-html]\x1b[0m Cleanup complete: "src" directory removed.');
        }
      } catch (e) {
        // 폴더가 이미 없으면 통과
      }
    },
  };
};

export { moveHtmlUrlAfterBuildPlugin };