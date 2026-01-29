// viteLogger.js
import { createLogger } from 'vite'

const stripAnsi = (s) => String(s).replace(/\x1B\[[0-9;]*m/g, '')

const toText = (msg) => {
  const raw = msg instanceof Error ? `${msg.message}\n${msg.stack ?? ''}` : String(msg)
  return stripAnsi(raw)
}

const isSourcemapNoise = (text) =>
  /Failed to load source map/i.test(text) ||
  (/source\s*map/i.test(text) && /ENOENT/i.test(text) && /\.map\b/i.test(text))

const isClassicScriptBundleNoise = (text) =>
  /can't be bundled without type="module"/i.test(text)

const isUnresolvedRuntimeAssetNoise = (text) =>
  /didn['’]t resolve at build time/i.test(text) &&
  /remain unchanged/i.test(text) &&
  /resolved at runtime/i.test(text)

const shouldIgnore = (text, command) => {
  // dev에서만: 소스맵 노이즈
  if (command === 'serve' && isSourcemapNoise(text)) return true

  // build에서만: 번들 불가/런타임 resolve 노이즈
  if (command === 'build') {
    if (isClassicScriptBundleNoise(text)) return true
    if (isUnresolvedRuntimeAssetNoise(text)) return true
  }

  return false
}

const wrap = (logger, command) => {
  const warn = logger.warn.bind(logger)
  const error = logger.error.bind(logger)
  const warnOnce = logger.warnOnce?.bind(logger)

  logger.warn = (msg, options) => {
    const text = toText(msg)
    if (shouldIgnore(text, command)) return
    warn(msg, options)
  }

  logger.error = (msg, options) => {
    const text = toText(msg)
    if (shouldIgnore(text, command)) return
    error(msg, options)
  }

  // ✅ 이게 핵심: warnOnce도 필터링
  if (warnOnce) {
    logger.warnOnce = (msg, options) => {
      const text = toText(msg)
      if (shouldIgnore(text, command)) return
      warnOnce(msg, options)
    }
  }

  return logger
}

export const createViteLogger = (command) => {
  const logger = createLogger()
  return wrap(logger, command)
}
