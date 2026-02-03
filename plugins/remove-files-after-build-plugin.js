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
import { REMOVE_FILES_AFTER_BUILD, DEBUG_MODE } from '../config.prj.js';

const removeFilesAfterBuildPlugin = (buildDir) => {
  return {
    name: 'remove-files-after-build',
    apply: 'build',
    // 다른 후처리 플러그인이 끝난 뒤 확실히 실행되도록 closeBundle 사용
    closeBundle() {
      if (!REMOVE_FILES_AFTER_BUILD?.length) {
        if (DEBUG_MODE) console.log('\x1b[33m[remove-files]\x1b[0m No targets defined. Skipping.');
        return;
      }

      // 절대 경로 기준으로 정리
      const resolvedBuildDir = path.resolve(buildDir);

      REMOVE_FILES_AFTER_BUILD.forEach((item) => {
        // 1. 경로 정규화 (역슬래시 방지 및 앞쪽 슬래시 제거)
        const normalizedItem = item.replace(/\\/g, '/').replace(/^\/+/, '');
        
        // 2. HTML 경로 매핑 (기존 로직 유지: html/ -> src/html/)
        const fixedPath = normalizedItem.replace(/^html(\/|$)/i, 'src/html$1');
        
        // 3. 최종 절대 경로 생성
        const targetPath = path.join(resolvedBuildDir, ...fixedPath.split('/'));

        try {
          // 보안: 빌드 디렉토리 외부 파일 삭제 방지
          if (!targetPath.startsWith(resolvedBuildDir)) {
            throw new Error('Attempted to delete a file outside the build directory.');
          }

          // 4. 삭제 수행 (force: true는 파일이 없어도 에러를 내지 않음)
          // recursive: true는 폴더일 경우 하위 내용까지 삭제
          fs.rmSync(targetPath, { recursive: true, force: true });

          if (DEBUG_MODE) {
            console.log(`\x1b[32m[remove-files]\x1b[0m Removed: ${item}`);
          }
        } catch (err) {
          console.error(`\x1b[31m[remove-files] Error removing ${item}:\x1b[0m`, err.message);
        }
      });
    }
  };
};

export { removeFilesAfterBuildPlugin };