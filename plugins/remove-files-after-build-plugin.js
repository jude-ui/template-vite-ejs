/**
 * remove-files-after-build-plugin.js
 * 
 * 역할:
 * - Vite 빌드 후 config.prj.js에서 정의된 REMOVE_FILES_AFTER_BUILD 배열에 따라
 *   지정된 파일 또는 폴더를 build 디렉토리 내에서 제거합니다.
 * - 개발/테스트용 파일(guide, components 등)을 배포 빌드에서 정리할 때 유용합니다.
 * 
 * 동작 요약:
 * 1. 빌드 후 closeBundle 단계에서 REMOVE_FILES_AFTER_BUILD 배열을 순회합니다.
 * 2. 각 항목을 buildDir를 기준으로 한 절대 경로로 변환합니다.
 * 3. 파일이면 fs.unlinkSync로 제거, 폴더이면 fs.rmSync(재귀적으로)로 제거합니다.
 * 4. 존재하지 않는 항목은 무시하고 로그를 남깁니다.
 * 
 * 주의사항:
 * - 이 플러그인은 빌드 후(post-build) 단계에서 작동하므로,
 *   다른 후처리 플러그인(예: selective-minify-plugin) 후에 배치하는 것이 안전합니다.
 * - 배열이 비어 있거나 정의되지 않으면 아무 작업도 하지 않습니다.
 * - 폴더 제거 시 recursive: true를 사용하여 하위 모든 내용 삭제.
 */

import fs from 'node:fs';
import path from 'node:path';
import { REMOVE_FILES_AFTER_BUILD, DEBUG_MODE } from '../config.prj.js'; // config.prj.js에서 import

const removeFilesAfterBuildPlugin = (buildDir) => {
  return {
    name: 'remove-files-after-build',
    apply: 'build',
    closeBundle() {
      // 제거 배열이 없거나 비어 있으면 스킵
      if (!REMOVE_FILES_AFTER_BUILD || REMOVE_FILES_AFTER_BUILD.length === 0) {
        if (DEBUG_MODE) console.log('[remove-files-after-build] No files/folders to remove. Skipping.');
        return;
      }

      REMOVE_FILES_AFTER_BUILD.forEach((item) => {
        const itemPosix = item.replace(/\\/g, '/').replace(/^\/+/, ''); // 절대경로 방지(중요)
        const fixedPosix = itemPosix.replace(/^html(\/|$)/i, 'src/html$1');
        const targetPath = path.join(buildDir, ...fixedPosix.split('/'));

        if (!fs.existsSync(targetPath)) {
          if (DEBUG_MODE) console.log(`[remove-files-after-build] Target not found: ${item}. Skipping.`);
          return;
        }

        const stat = fs.statSync(targetPath);
        if (stat.isDirectory()) {
          // 폴더인 경우 재귀적으로 삭제
          fs.rmSync(targetPath, { recursive: true, force: true });
          if (DEBUG_MODE) console.log(`[remove-files-after-build] Removed folder: ${item}`);
        } else {
          // 파일인 경우 삭제
          fs.unlinkSync(targetPath);
          if (DEBUG_MODE) console.log(`[remove-files-after-build] Removed file: ${item}`);
        }
      });
    }
  };
};

export { removeFilesAfterBuildPlugin };