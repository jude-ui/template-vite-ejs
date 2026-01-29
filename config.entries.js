import { globSync } from 'glob'
import { normalizePath } from 'vite'
import { DEBUG_MODE } from './config.prj.js'

const toPosix = (p) => normalizePath(p)

const htmlEntries = () => {
  const result = {}
  const htmlList = globSync('src/html/**/*.html')

  htmlList.forEach((raw) => {
    const item = toPosix(raw)
    const fileName = item.split('/').pop()

    // _ 로 시작하는 파일은 include 용도이므로 제외
    if (fileName.startsWith('_')) {
      if (DEBUG_MODE) console.log('엔트리 제거 파일:', item)
      return
    }

    if (DEBUG_MODE) console.log('HTML 엔트리 찾기:', item)

    const key = 'html/' + item.replace(/^src\/html\//, '').replace(/\.html$/, '')
    result[key] = `./${item}`
  })

  return result
}

const cssEntries = () => {
  const result = {}

  const cssList = globSync('src/css/**/[!_]*.css')
  cssList.forEach((raw) => {
    const item = toPosix(raw)
    const key = 'css/' + item.replace(/^src\/css\//, '').replace(/\.css$/, '')
    result[key] = `./${item}`
    if (DEBUG_MODE) console.log('CSS 엔트리 찾기:', item)
  })

  const scssList = globSync('src/css/**/[!_]*.scss')
  scssList.forEach((raw) => {
    const item = toPosix(raw)
    const key = 'css/' + item.replace(/^src\/css\//, '').replace(/\.scss$/, '')
    result[key] = `./${item}`
    if (DEBUG_MODE) console.log('SCSS 엔트리 찾기:', item)
  })

  return result
}

export { htmlEntries, cssEntries }
