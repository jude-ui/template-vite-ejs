import {
  COMPONENTS_CSS_VERSION,
  COMPONENTS_JS_VERSION,
  COMPONENTS_UTILITY_VERSION
} from './ejs-store.js';

// config.prj.js
// 빌드시 원하는 폴더 전체 및 특정 파일 압축하는 기능(빌드시 항상 적용)
const FILE_SELECT_MINIFY = [
  `css/components_${COMPONENTS_CSS_VERSION}.css`, // 컴포넌트 css
  `css/utility_${COMPONENTS_UTILITY_VERSION}.css`, // 유틸리티 클래스
  /css\/custom\/.*\.css$/i, // custom 폴더의 모든 css

  `js/components/components_${COMPONENTS_JS_VERSION}.js`,
  // `js/uiComm.js`,
  // `js/uiMain.js`,
  // /js\/(?!.*\.min\.js$).*\.js$/i, // js 폴더의 모든 비압축(js 확장자만) 파일
];

// 빌드시 npm run build2 를 사용하여 적용
const CSS_ASSET_PATH_REPLACEMENTS = [ // CSS 빌드시 치환할 문자열
  { src: /(?:\.\.\/)+images\//g, replace: '${imgDirectory}' }, // ../images/, ../../images/, ../../../images/ ... 모두 매칭
  { src: /(?:\.\.\/)+fonts\//g, replace: '${fontDirectory}' }, // ../fonts/, ../../fonts/, ../../../fonts/ ... 모두 매칭
];

// 빌드시 npm run build2 를 사용하여 적용
const REMOVE_FILES_AFTER_BUILD = [ // 빌드시 제거할 파일 또는 폴더 목록
  'css/guide',
  'html/components',
  'html/guide',
  'html/snippet',
  'images/guide',
  'images/favicon-html-local.ico',
  'images/favicon-html.ico',
  'js/guide',
];

const DEBUG_MODE = false; // 경고 또는 빌드 로그 콘솔 메세지 확인 유무

export {
  FILE_SELECT_MINIFY,
  CSS_ASSET_PATH_REPLACEMENTS,
  REMOVE_FILES_AFTER_BUILD,
  DEBUG_MODE,
}