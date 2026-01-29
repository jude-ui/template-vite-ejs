import path from 'path';
import { normalizePath } from 'vite'
import { htmlEntries, cssEntries } from './config.entries.js';

const stripQueryHash = (p) => String(p).split(/[?#]/)[0];
const toPosixPath = (p) => normalizePath(stripQueryHash(p));
const posixBasename = (p) => path.posix.basename(toPosixPath(p))

const extractDirFromBase = (baseDir, filePath) => {
  const p = toPosixPath(filePath)
  const base = `${baseDir}/`

  // baseDir/ 가 "경로 세그먼트"로 존재하는지 확인
  const startIndex = p.startsWith(base)
    ? 0
    : (() => {
        const idx = p.indexOf(`/${base}`)
        return idx === -1 ? -1 : idx + 1 // '/' 다음 위치부터 baseDir/ 시작
      })()

  if (startIndex === -1) return null

  return p.slice(startIndex).replace(/[^/]+$/, '') // baseDir/ 이후의 디렉토리만 (마지막 파일명 제거)
}


export default (command) => {
  return {
    input: {
      ...htmlEntries(),
      ...cssEntries(),
      index: 'index.html'
    },
    output: {
      assetFileNames: (assetInfo) => {
        const imageExts = /\.(gif|png|jpe?g|svg|webp|ico)$/i;
        const fontExts = /\.(woff2?|ttf|otf|eot)$/i;
        const originalFiles = Array.isArray(assetInfo.originalFileNames)
          ? assetInfo.originalFileNames.filter((p) => typeof p === 'string')
          : []
        const assetName = typeof assetInfo.name === 'string' ? toPosixPath(assetInfo.name) : ''

        const originalImage = originalFiles.find((p) => imageExts.test(stripQueryHash(p)))
        const originalFont = originalFiles.find((p) => fontExts.test(stripQueryHash(p)))
        const originalCss = originalFiles.find((p) => /\.css$/i.test(stripQueryHash(p)))
        
        // 이미지 파일: 원본 폴더 구조 유지
        if (originalImage) {
          const dir = extractDirFromBase('images', originalImage)
          if (dir) return `${dir}${posixBasename(originalImage)}`
        }

        // CSS 파일: 원본 폴더 구조 + 원본 파일명(.min.css 등) 유지
        if (/\.css$/i.test(assetName)) {
          if (originalCss) {
            const dir = assetName.replace(/[^/]+$/, '') // assetName의 폴더 구조 유지
            return `${dir}${posixBasename(originalCss)}`
          }
          return assetName
        }

        // 폰트 파일: 원본 폴더 구조 유지
        if (originalFont) {
          const dir = extractDirFromBase('fonts', originalFont)
          if (dir) return `${dir}${posixBasename(originalFont)}`
        }

        // 다른 자산은 assets 폴더로
        return 'assets/[name][extname]';
      },
    }
  }
}