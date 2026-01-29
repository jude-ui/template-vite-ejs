import path from 'node:path'

const ejsPartialsFullReloadPlugin = (options = {}) => {
  const {
    watchDirs = ['src/html'], // partial이 있는 폴더들
    exts = ['.html', '.ejs'],
  } = options

  return {
    name: 'ejs-partials-full-reload',
    apply: 'serve',
    configureServer(server) {
      const absDirs = watchDirs.map((d) => path.resolve(server.config.root, d))
      server.watcher.add(absDirs)

      server.watcher.on('change', (file) => {
        if (!exts.some((ext) => file.endsWith(ext))) return
        server.ws.send({ type: 'full-reload' })
      })
    },
  }
}
export { ejsPartialsFullReloadPlugin }