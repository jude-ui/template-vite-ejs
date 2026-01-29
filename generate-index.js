// generate-index.js (새 파일: 루트에 생성)
import { globSync } from 'glob'
import fs from 'node:fs'

const toPosix = (p) => String(p).replace(/\\/g, '/');

// 기존 플러그인에서 복사한 함수들 (그룹화·로그·정렬)
function extractMeta(htmlPath) {
  const data = fs.readFileSync(htmlPath, 'utf8');
  const metaMatch = data.match(/#indexJsonStringFlag\s*({[\s\S]*?})/); // #indexJsonStringFlag 뒤쪽의 {...} 객체 형태 정보 추출

  if (!metaMatch) return null;
  return metaMatch[1]
    .trim()
    .replace(/'/g, '"')
    .replace(/\n/g, '')
    .replace(/,\s*}/g, '}');
}

function validMeta(meta) {
  if (!meta) return false;
  try {
    JSON.parse(meta);
    return true;
  } catch (e) {
    return false;
  }
}

function groupPagesByDepth(pages) {
  const groups = {}
  for (const page of pages) (groups[page.group] ??= []).push(page)

  const sortByNumeric = (a, b) => {
    if (!/^\d/.test(a) && /^\d/.test(b)) return -1
    if (/^\d/.test(a) && !/^\d/.test(b)) return 1
    const numA = parseInt(a.match(/\d+/)) || 0
    const numB = parseInt(b.match(/\d+/)) || 0
    if (numA !== numB) return numA - numB
    return a.replace(/^\d+/, '').localeCompare(b.replace(/^\d+/, ''))
  }

  const result = {}
  for (const key of Object.keys(groups).sort(sortByNumeric)) {
    result[key] = groups[key].sort((a, b) => sortByNumeric(a.depth, b.depth))
  }
  return result
}

function logPagesWithoutMetaInfo(nonMetaPages) {
  console.log('\x1b[33;1m', '========================================');
  console.log('\x1b[33;1m', '페이지 정보 데이터 없는 템플릿 파일 목록');
  console.log('\x1b[33;1m', nonMetaPages);
  console.log('\x1b[33;1m', '========================================');
}

function logPagesWithInvalidMetaInfo(errorMetaPages) {
  console.log('\x1b[31;1m', '==============================================');
  console.log('\x1b[31;1m', '페이지 정보 데이터 표기 오류 템플릿 파일 목록', '\n');
  console.log('\x1b[31;1m', errorMetaPages, '\n');
  console.log('\x1b[31;1m', '==============================================');
}

// 메인 로직
const htmlList = globSync(`src/html/**/*.html`, { nosort: true }).map(toPosix); // vite 프로젝트에 맞게 .html로 변경, index.html 제외 (루트에 있으므로 자동 제외)
const pages = [];
const nonMetaPages = [];
const errorMetaPages = [];

for (const htmlPath of htmlList) {
  const isUnderscored = /\/[^/]*_.*$/.test(htmlPath)

  const meta = extractMeta(htmlPath)
  if (!meta) {
    if (!isUnderscored) nonMetaPages.push(htmlPath)
    continue
  }
  if (!validMeta(meta)) {
    errorMetaPages.push(htmlPath)
    continue
  }

  const metaJson = JSON.parse(meta)
  metaJson.path = htmlPath.replace(/^src\/html\//, '')
  pages.push(metaJson)
}

if (nonMetaPages.length > 0) logPagesWithoutMetaInfo(nonMetaPages);
if (errorMetaPages.length > 0) logPagesWithInvalidMetaInfo(errorMetaPages);

fs.writeFileSync('index.json', JSON.stringify(groupPagesByDepth(pages), null, 2)); // 루트에 index.json 생성
console.log('index.json 생성 완료!');