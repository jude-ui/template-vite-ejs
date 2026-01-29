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

import fs from 'node:fs/promises'
import path from 'node:path'
import { globSync } from 'glob'
import { normalizePath } from 'vite'

const stripQueryHash = (p) => String(p).split(/[?#]/)[0]
const toPosixPath = (p) => normalizePath(stripQueryHash(p))

const splitQueryHash = (url) => {
  const m = String(url).match(/^([^?#]*)(\?[^#]*)?(#.*)?$/)
  return {
    clean: m?.[1] ?? String(url),
    query: m?.[2] ?? '',
    hash: m?.[3] ?? '',
  }
}

const isSkippableUrl = (url) => {
  const u = String(url).trim()
  return (
    !u ||
    u.startsWith('/') ||
    u.startsWith('#') ||
    u.startsWith('data:') ||
    u.startsWith('http://') ||
    u.startsWith('https://') ||
    u.startsWith('//') ||
    u.startsWith('mailto:') ||
    u.startsWith('tel:')
  )
}

const ensureDotSlash = (p) => {
  if (p.startsWith('../') || p.startsWith('./')) return p
  return `./${p}`
}

const mapMovedOutputPath = (p) => {
  const file = toPosixPath(p)

  const roots = ['html', 'js', 'images', 'fonts', 'css', 'assets']

  for (const r of roots) {
    if (file.startsWith(`src/${r}/`)) return file.replace(/^src\//, '')
  }

  return file
}

const rewriteRelativeUrls = (html, oldFileName, newFileName) => {
  const oldDir = path.posix.dirname(toPosixPath(oldFileName))
  const newDir = path.posix.dirname(toPosixPath(newFileName))

  return String(html).replace(
    /\b(src|href)=("([^"]*)"|'([^']*)')/g,
    (full, attr, quoted, d1, d2) => {
      const rawUrl = d1 ?? d2 ?? ''
      if (isSkippableUrl(rawUrl)) return full

      const { clean, query, hash } = splitQueryHash(rawUrl)

      const absTargetOld = path.posix.normalize(path.posix.join(oldDir, toPosixPath(clean)))
      const absTarget = mapMovedOutputPath(absTargetOld)

      let next = path.posix.relative(newDir, absTarget)
      next = ensureDotSlash(toPosixPath(next)) + query + hash

      const quote = quoted.startsWith('"') ? '"' : "'"
      return `${attr}=${quote}${next}${quote}`
    }
  )
}

const isEmptyDir = async (absDir) => {
  try {
    const entries = await fs.readdir(absDir)
    return entries.length === 0
  } catch {
    return false
  }
}

/**
 * @param {string=} buildDirAbs - Vite outDir의 절대경로(권장). 미전달 시 configResolved 값으로 계산.
 */
const moveHtmlUrlAfterBuildPlugin = (buildDirAbs) => {
  let outDir = 'build'
  let root = process.cwd()

  const absOutDirFromParam = buildDirAbs ? path.resolve(buildDirAbs) : null

  // posix 상대경로를 OS 절대경로로 안전 변환 (Windows 포함)
  const toAbs = (absOutDir, relPosix) => path.resolve(absOutDir, ...toPosixPath(relPosix).split('/'))

  return {
    name: 'move-html-url-after-build',
    apply: 'build',
    enforce: 'post',
    configResolved(config) {
      // buildDirAbs를 넘긴 경우엔 이 값들이 사실상 필요 없지만,
      // 미전달 케이스를 위해 유지합니다.
      outDir = config.build.outDir || 'build'
      root = config.root || process.cwd()
    },
    async closeBundle() {
      const absOutDir = absOutDirFromParam ?? path.resolve(root, outDir)

      const htmlList = globSync('src/html/**/*.html', { cwd: absOutDir, nodir: true })
        .map((p) => toPosixPath(p))
        .filter((p) => p.endsWith('.html'))

      for (const oldRel of htmlList) {
        const newRel = mapMovedOutputPath(oldRel)
        if (newRel === oldRel) continue

        const absOld = toAbs(absOutDir, oldRel)
        const absNew = toAbs(absOutDir, newRel)

        await fs.mkdir(path.dirname(absNew), { recursive: true })

        const source = await fs.readFile(absOld, 'utf8')
        const rewritten = rewriteRelativeUrls(source, oldRel, newRel)

        await fs.writeFile(absNew, rewritten, 'utf8')
        await fs.unlink(absOld)
      }

      const absSrcHtml = toAbs(absOutDir, 'src/html')
      await fs.rm(absSrcHtml, { recursive: true, force: true })

      const absSrc = toAbs(absOutDir, 'src')
      if (await isEmptyDir(absSrc)) {
        await fs.rm(absSrc, { recursive: true, force: true })
      }
    },
  }
}

export { moveHtmlUrlAfterBuildPlugin }