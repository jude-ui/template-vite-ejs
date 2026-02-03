import path from 'node:path';

/**
 * _로 시작하는 EJS/HTML Partial 파일 변경 시 
 * 브라우저 전체 새로고침을 트리거하는 플러그인
 */
export const ejsTargetFileReloadPlugin = (options = {}) => {
  const {
    watchDirs = ['src/html'],
    exts = ['.html', '.ejs'],
  } = options;

  return {
    name: 'ejs-target-file-reload',
    apply: 'serve', // 개발 서버(serve) 모드에서만 동작
    configureServer(server) {
      const { ws, watcher, config } = server;
      const root = config.root;

      // 1. 감시할 디렉토리를 절대 경로로 변환하여 watcher에 추가
      const absWatchDirs = watchDirs.map((dir) => path.resolve(root, dir));
      watcher.add(absWatchDirs);

      // 2. 파일 변경 이벤트 리스너
      watcher.on('change', (file) => {
        const fileName = path.basename(file); // OS 상관없이 파일명만 추출
        const ext = path.extname(file).toLowerCase();

        // 조건 체크:
        // - 설정된 확장자(ejs, html)를 포함하는가?
        // - 파일명이 '_'로 시작하는가?
        if (exts.includes(ext) && fileName.startsWith('_')) {
          
          // Vite의 내장 로거를 사용하여 변경 사항 표시 (선택 사항)
          server.config.logger.info(
            `\x1b[32m[ejs-render]\x1b[0m partial changed: ${fileName} -> triggering full reload...`,
            { timestamp: true }
          );

          // 브라우저에 full-reload 신호를 보냄
          ws.send({
            type: 'full-reload',
            path: '*',
          });
        }
      });
    },
  };
};