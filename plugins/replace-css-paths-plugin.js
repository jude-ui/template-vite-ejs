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

import fs from 'node:fs'
import path from 'node:path'
import { normalizePath } from 'vite'
import { CSS_ASSET_PATH_REPLACEMENTS, DEBUG_MODE } from '../config.prj.js'

const urlTokenRegex = /url\(\s*(['"]?)([^'")]+)\1\s*\)/gi

const replaceCssPathsPlugin = (buildDir) => {
  return {
    name: 'replace-css-paths',
    apply: 'build',
    closeBundle() {
      if (!CSS_ASSET_PATH_REPLACEMENTS || CSS_ASSET_PATH_REPLACEMENTS.length === 0) {
        if (DEBUG_MODE) console.log('[replace-css-paths] No replacements defined. Skipping.');
        return
      }

      const buildCssDir = path.join(buildDir, 'css')
      if (!fs.existsSync(buildCssDir)) return

      const walkDir = (dir, cb) => {
        if (!fs.existsSync(dir)) return
        const entries = fs.readdirSync(dir, { withFileTypes: true })
        for (const e of entries) {
          const full = path.join(dir, e.name)
          if (e.isDirectory()) walkDir(full, cb)
          else cb(full)
        }
      }

      walkDir(buildCssDir, (filePath) => {
        if (!filePath.endsWith('.css')) return

        let content = fs.readFileSync(filePath, 'utf-8')

        // 1) url(...) 내부 경로만 normalizePath로 정규화 (윈도우 "\" -> "/")
        content = content.replace(urlTokenRegex, (full, quote, rawValue) => {
          const value = rawValue.trim()
          if (/^(data:|https?:\/\/|\/\/|#)/i.test(value)) return full
          return `url(${quote}${normalizePath(value)}${quote})`
        })

        // 2) 기존 치환 규칙 적용
        CSS_ASSET_PATH_REPLACEMENTS.forEach(({ src, replace }) => {
          if (typeof src === 'string') {
            content = content.replace(
              new RegExp(src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'),
              replace
            )
          } else if (src instanceof RegExp) {
            content = content.replace(src, replace)
          }
        })

        fs.writeFileSync(filePath, content, 'utf-8')
        if (DEBUG_MODE) console.log(`[replace-css-paths] Replaced paths in: ${path.relative(buildDir, filePath)}`);
      })
    },
  }
}

export { replaceCssPathsPlugin }
