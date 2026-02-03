/**
 * replace-css-paths-plugin.js
 * 
 * 역할:
 * - Vite 빌드 후 `build/css` 디렉토리 내의 모든 CSS 파일을 순회하여,
 *   config.prj.js에서 정의된 CSS_ASSET_PATH_REPLACEMENTS 배열에 따라
 *   CSS 내용 내의 특정 문자열을 치환합니다.
 * - 주로 asset 경로(예: url() 내부)를 동적 플레이스홀더(예: ${imgDirectory})로
 *   바꾸기 위해 사용되며, 빌드 결과의 CSS를 커스터마이징할 때 유용합니다.
 * 
 * 동작 요약:
 * 1. `build/css` 내부의 각 CSS 파일을 읽습니다.
 * 2. CSS_ASSET_PATH_REPLACEMENTS 배열의 각 항목({ src, replace })에 따라
 *    문자열을 전역적으로 replace 합니다. (src는 문자열 또는 RegExp 가능)
 * 3. 치환된 내용을 다시 파일에 씁니다.
 * 
 * 주의사항:
 * - 이 플러그인은 빌드 후(post-build) 단계에서 작동하므로,
 *   다른 후처리 플러그인(예: selective-minify-plugin) 전에 배치하는 것이 좋습니다.
 * - 치환은 순차적으로 적용되며, src가 문자열이면 전역 replace, RegExp이면 그대로 사용.
 * - 배열이 비어 있거나 정의되지 않으면 아무 작업도 하지 않습니다.
 */
import fs from 'node:fs';
import path from 'node:path';
import { normalizePath } from 'vite';
import { CSS_ASSET_PATH_REPLACEMENTS, DEBUG_MODE } from '../config.prj.js';

// 1. 상수 및 정규식 사전 정의 (성능 향상)
const URL_TOKEN_REGEX = /url\(\s*(['"]?)([^'")]+)\1\s*\)/gi;
const EXTERNAL_URL_REGEX = /^(data:|https?:\/\/|\/\/|#)/i;

const replaceCssPathsPlugin = (buildDir) => {
  // 2. 사용자 정의 치환 규칙을 정규식 객체로 사전 변환 (루프 밖에서 처리)
  const preparedReplacements = (CSS_ASSET_PATH_REPLACEMENTS || []).map(({ src, replace }) => ({
    pattern: typeof src === 'string' 
      ? new RegExp(src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g') 
      : src,
    replace
  }));

  return {
    name: 'replace-css-paths',
    apply: 'build',
    closeBundle() {
      const buildCssDir = path.resolve(buildDir, 'css');
      
      if (!preparedReplacements.length || !fs.existsSync(buildCssDir)) {
        if (DEBUG_MODE) console.log('\x1b[33m[replace-css]\x1b[0m No tasks to perform.');
        return;
      }

      // 3. 최신 Node.js 기능을 이용한 간결한 파일 목록 추출
      const cssFiles = fs.readdirSync(buildCssDir, { recursive: true })
        .filter(file => file.endsWith('.css'))
        .map(file => path.join(buildCssDir, file));

      cssFiles.forEach((filePath) => {
        const originalContent = fs.readFileSync(filePath, 'utf-8');
        let content = originalContent;

        // A) url(...) 내부 경로 정규화 (역슬래시 정정)
        content = content.replace(URL_TOKEN_REGEX, (full, quote, rawValue) => {
          const value = rawValue.trim();
          if (EXTERNAL_URL_REGEX.test(value)) return full;
          return `url(${quote}${normalizePath(value)}${quote})`;
        });

        // B) 사전 컴파일된 치환 규칙 적용
        preparedReplacements.forEach(({ pattern, replace }) => {
          content = content.replace(pattern, replace);
        });

        // 4. 최적화: 내용이 변경된 경우에만 파일 쓰기 수행
        if (content !== originalContent) {
          fs.writeFileSync(filePath, content, 'utf-8');
          if (DEBUG_MODE) {
            console.log(`\x1b[32m[replace-css]\x1b[0m Replaced: ${path.relative(buildDir, filePath)}`);
          }
        }
      });
    },
  };
};

export { replaceCssPathsPlugin };