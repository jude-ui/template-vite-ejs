/**
 * selective-minify-plugin.js
 * 
 * 역할:
 * - Vite 빌드 후 config.prj.js에서 정의된 FILE_SELECT_MINIFY 배열에 따라
 *   지정된 CSS/JS 파일들을 선택적으로 minify(압축)하는 플러그인.
 * - esbuild를 사용하여 CSS와 JS 파일을 압축하며, HTML은 의존성/안정성 이슈로 기본 스킵.
 * 
 * 동작 요약:
 * 1. 빌드 후 closeBundle 단계에서 build 디렉토리를 재귀적으로 순회.
 * 2. 대상 확장자(.css, .js 등) 파일 중 patterns과 매칭되는 파일만 선택.
 * 3. esbuild.transform으로 minify 후 파일을 덮어씀.
 * 4. 패턴이 없거나 minify 결과가 없으면 스킵.
 * 
 * 주의사항:
 * - 이 플러그인은 빌드 후(post-build) 단계에서 작동하므로,
 *   다른 후처리 플러그인(예: remove-files-after-build-plugin) 전에 배치하는 것이 좋습니다.
 * - HTML minify는 기본 스킵되며, 필요 시 확장 가능.
 * - 패턴은 문자열(정확 매치) 또는 RegExp(정규식 매치) 지원.
 */

import fs from 'fs';
import path from 'path';
import * as esbuild from 'esbuild';
import { DEBUG_MODE, FILE_SELECT_MINIFY } from '../config.prj.js';

const toPosix = (p) => p.replace(/\\/g, '/');
const normalizeRel = (p) => toPosix(p).replace(/^\.\/+/, '').replace(/^\/+/, '');

const isPatternMatch = (relPath, patterns) => {
  return (patterns || []).some((p) => {
    if (typeof p === 'string') return normalizeRel(p) === relPath;
    if (p instanceof RegExp) return p.test(relPath);
    return false;
  });
};

const walkFiles = async (dir, cb) => {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walkFiles(full, cb);
    else cb(full);
  }
};

const minifyByExt = async (code, ext) => {
  if (ext === '.css') {
    const result = await esbuild.transform(code, {
      loader: 'css',
      minify: true,
      legalComments: 'none',
    });
    return result.code;
  }

  if (ext === '.js' || ext === '.mjs' || ext === '.cjs') {
    const result = await esbuild.transform(code, {
      loader: 'js',
      minify: true,
      legalComments: 'none',
    });
    return result.code;
  }

  // HTML은 프로젝트 의존성/안정성 이슈가 있어서 기본은 스킵
  return null;
};

const selectiveMinifyPlugin = (buildDir) => {
  const patterns = FILE_SELECT_MINIFY || [];

  return {
    name: 'selective-minify',
    apply: 'build',
    async closeBundle() {
      if (!patterns.length) return;

      const absBuildDir = path.resolve(buildDir);

      await walkFiles(absBuildDir, async (absFilePath) => {
        const ext = path.extname(absFilePath).toLowerCase();
        if (!['.css', '.js', '.mjs', '.cjs'].includes(ext)) return;

        const relPath = normalizeRel(toPosix(path.relative(absBuildDir, absFilePath)));
        if (!isPatternMatch(relPath, patterns)) return;

        const original = fs.readFileSync(absFilePath, 'utf-8');
        const minified = await minifyByExt(original, ext);
        if (!minified) return;

        fs.writeFileSync(absFilePath, minified, 'utf-8');
        if (DEBUG_MODE) console.log(`[selective-minify] minified: ${relPath}`);
      });
    },
  };
};

export { selectiveMinifyPlugin };
