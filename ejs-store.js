import { DEBUG_MODE } from './config.prj.js';

let pages = {}; // 기본 빈 객체
try {
  pages = require('./index.json'); // index.json 로드 시도 (dev/build 모두에서 작동)
} catch (e) {
  if (DEBUG_MODE) console.warn('Warning: index.json not found or invalid. Pages data will be empty.');
}
const COMPONENTS_CSS_VERSION = '260102';
const COMPONENTS_JS_VERSION = '251110';
const COMPONENTS_UTILITY_VERSION = '251204';
const BOARD_COMM_VERSION = '260102';

const ejsStore = (viteConfig) => {
  return {
    pages,
    g: {
      APP_TITLE: '프로젝트 이름',
      root: viteConfig.root,
      COMPONENTS_CSS_VERSION,
      COMPONENTS_JS_VERSION,
      COMPONENTS_UTILITY_VERSION,
      BOARD_COMM_VERSION,
      // 색상 수정시 _colorData.scss, _button.scss, ejs-store.js 3군데 모두 수정할 것
      colorOptions: {
        "steps": ["", "_95", "_90", "_85", "_80", "_75", "_70", "_65", "_60", "_55", "_50", "_45", "_40", "_35", "_30", "_25", "_20", "_15", "_10", "_5"],
        "arrBasicColorList": [
          { "val": "255, 255, 255", "name": "white",  "txtColor": "black", "stepTxtBlack": 100 },
          { "val": "0, 0, 0",       "name": "black",  "txtColor": "white", "stepTxtBlack": 40 },
          { "val": "220, 220, 220", "name": "gray",   "txtColor": "black", "stepTxtBlack": 100 },
          { "val": "38, 155, 255",  "name": "blue",   "txtColor": "white", "stepTxtBlack": 100 },
          { "val": "0, 82, 195",    "name": "navy",   "txtColor": "white", "stepTxtBlack": 50 },
          { "val": "0, 165, 60",    "name": "green",  "txtColor": "white", "stepTxtBlack": 100 },
          { "val": "255, 226, 0",   "name": "yellow", "txtColor": "black", "stepTxtBlack": 100 },
          { "val": "241, 93, 18",   "name": "orange", "txtColor": "white", "stepTxtBlack": 100 },
          { "val": "253, 93, 93",   "name": "red",    "txtColor": "white", "stepTxtBlack": 90 },
          { "val": "250, 87, 168",  "name": "pink",   "txtColor": "white", "stepTxtBlack": 90 },
          { "val": "188, 99, 245",  "name": "purple", "txtColor": "white", "stepTxtBlack": 90 },
          { "val": "30, 181, 181",  "name": "teal",   "txtColor": "white", "stepTxtBlack": 100 },
          { "val": "157, 41, 109",  "name": "violet", "txtColor": "white", "stepTxtBlack": 50 },
        ],
        "arrPointColorList": [
          { "val": "16, 195, 81", "name": "primary",   "txtColor": "black", "stepTxtBlack": 80},
          { "val": "0, 165, 60",  "name": "secondary", "txtColor": "white", "stepTxtBlack": 90},
          { "val": "0, 82, 195",  "name": "tertiary",  "txtColor": "white", "stepTxtBlack": 60},
        ],
        "arrSystemColorList": [
          { "val": "230, 87, 87",  "name": "danger",  "txtColor": "white", "info": "오류, 금지, 위험, 삭제, 불가", "stepTxtBlack": 80 },
          { "val": "255, 216, 54", "name": "warning", "txtColor": "black", "info": "주의, 조심, 알림",           "stepTxtBlack": 100 },
          { "val": "63, 211, 84",  "name": "success", "txtColor": "black", "info": "성공, 진행, 완료",           "stepTxtBlack": 100 },
          { "val": "12, 139, 235", "name": "info",    "txtColor": "white", "info": "강조, 정보, 확인",           "stepTxtBlack": 80 },
        ]
      }
    },
  }
}

export {
  ejsStore,
  COMPONENTS_CSS_VERSION,
  COMPONENTS_JS_VERSION,
  COMPONENTS_UTILITY_VERSION,
}