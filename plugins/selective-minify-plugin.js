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
import fs from 'node:fs/promises';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import * as esbuild from 'esbuild';
import { DEBUG_MODE, FILE_SELECT_MINIFY } from '../config.prj.js';

// 1. 헬퍼: 경로 정규화 (POSIX 스타일 통합)
const normalize = (p) => p.replace(/\\/g, '/').replace(/^\/+/, '');

const selectiveMinifyPlugin = (buildDir) => {
  const patterns = FILE_SELECT_MINIFY || [];

  return {
    name: 'selective-minify',
    apply: 'build',
    async closeBundle() {
      if (!patterns.length) return;

      const absBuildDir = path.resolve(buildDir);
      if (!existsSync(absBuildDir)) return;

      // 2. 최신 Node.js의 recursive readdir 사용 (메모리 효율적)
      // 파일 목록을 미리 가져와서 필터링
      const allFiles = readdirSync(absBuildDir, { recursive: true })
        .map(file => ({
          abs: path.join(absBuildDir, file),
          rel: normalize(file)
        }))
        .filter(({ abs, rel }) => {
          const ext = path.extname(abs).toLowerCase();
          // 대상 확장자 확인
          if (!['.css', '.js', '.mjs', '.cjs'].includes(ext)) return false;
          // 이미 압축된 파일(.min.) 제외
          if (rel.includes('.min.')) return false;
          
          // 3. 패턴 매칭 확인 (어떤 패턴이라도 만족하면 포함)
          return patterns.some(p => 
            p instanceof RegExp ? p.test(rel) : normalize(p) === rel
          );
        });

      if (allFiles.length === 0) return;

      // 4. 병렬 비동기 압축 작업 실행
      const tasks = allFiles.map(async ({ abs, rel }) => {
        try {
          const ext = path.extname(abs).toLowerCase();
          const loader = ext === '.css' ? 'css' : 'js';
          
          const original = await fs.readFile(abs, 'utf-8');
          
          const result = await esbuild.transform(original, {
            loader,
            minify: true,
            legalComments: 'none',
          });

          if (result.code && result.code !== original) {
            await fs.writeFile(abs, result.code, 'utf-8');
            if (DEBUG_MODE) console.log(`\x1b[32m[minify]\x1b[0m ${rel}`);
          }
        } catch (err) {
          console.error(`\x1b[31m[minify-error] ${rel}:\x1b[0m`, err.message);
        }
      });

      await Promise.all(tasks);
    },
  };
};

export { selectiveMinifyPlugin };