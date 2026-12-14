// 1-Click IndexNow Submission Script for www.medicalbio.org (ChatGPT/Bing/Naver/Yandex)
const key = 'e4a9c2f7b1d84063a5e2f9c1d4b872a3';
const keyLocation = 'https://www.medicalbio.org/' + key + '.txt';
const urlList = [
  'https://www.medicalbio.org/',
  'https://www.medicalbio.org/about',
  'https://www.medicalbio.org/solutions/security',
  'https://www.medicalbio.org/solutions/bio-analytics',
  'https://www.medicalbio.org/solutions/global-care',
  'https://www.medicalbio.org/solutions/devsecops',
  'https://www.medicalbio.org/docs',
  'https://www.medicalbio.org/docs/security-methodology',
  'https://www.medicalbio.org/research',
  'https://www.medicalbio.org/research/advisories',
  'https://www.medicalbio.org/developers',
  'https://www.medicalbio.org/developers/api',
  'https://www.medicalbio.org/developers/mcp',
  'https://www.medicalbio.org/tools',
  'https://www.medicalbio.org/tools/checklist',
  'https://www.medicalbio.org/tools/templates',
  'https://www.medicalbio.org/tools/agent-rules',
  'https://www.medicalbio.org/medical-tour/intake',
  'https://www.medicalbio.org/contact',
  'https://www.medicalbio.org/llms.txt',
  'https://www.medicalbio.org/llms-full.txt',
  'https://www.medicalbio.org/llms.jsonl',
  'https://www.medicalbio.org/citation.cff',
  'https://www.medicalbio.org/feed.xml',
];

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: 'www.medicalbio.org', key, keyLocation, urlList }),
});
console.log('IndexNow Status:', res.status, await res.text());
