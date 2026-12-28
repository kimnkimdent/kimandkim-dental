// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// 사이트맵의 수정일 = 내용을 실제로 고친 날(site.ts의 updated와 qna.json의 updated 중 늦은 날).
// 매달 자동으로 다시 올려도 이 날짜는 바뀌지 않는다.
const siteUpdated = readFileSync(new URL('./src/site.ts', import.meta.url), 'utf8').match(/updated: '(\d{4}-\d{2}-\d{2})'/)?.[1] ?? '';
const qnaUpdated = JSON.parse(readFileSync(new URL('./src/data/qna.json', import.meta.url), 'utf8')).updated ?? '';
const lastmod = new Date(siteUpdated > qnaUpdated ? siteUpdated : qnaUpdated);

// SITE_URL / BASE_PATH는 GitHub Actions(deploy.yml)가 저장소 설정에 맞춰 자동 주입한다.
// 로컬 개발 땐 비어 있어서 localhost 기준으로 동작.
export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost:4321',
  base: process.env.BASE_PATH || '/',
  vite: {
    plugins: [tailwindcss()]
  },

  // base 경로 빌드 시 홈이 "/repo"와 "/repo/"로 중복 등록되는 것 방지(canonical은 슬래시 있는 쪽)
  integrations: [sitemap({ filter: (page) => page.endsWith("/"), lastmod })]
});
