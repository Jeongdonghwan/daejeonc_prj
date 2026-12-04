// out/rss.xml — 네이버 서치어드바이저 제출용. 열린 단계(OPEN_WAVE)의 대표 페이지만
import { SITE_URL, SITE_NAME, BRAND } from '../../lib/site';
import { OPEN_PAGES, pageEncodedPath, inSitemap } from '../../lib/data';
import { compose } from '../../lib/compose';
import { getPosts, postEncodedPath } from '../../lib/blog';

export const dynamic = 'force-static';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// 키워드 페이지 항목에는 pubDate 를 넣지 않는다 — 빌드 시각을 찍으면 매번 수천 건이 '방금 발행'으로 나간다. 발행 시각은 실제 날짜가 있는 블로그 글만.
export function GET() {
  const date = new Date().toUTCString();
  const posts = getPosts().map((p) => {
    const link = `${SITE_URL}${postEncodedPath(p)}`;
    return `<item><title>${esc(p.title)}</title><link>${link}</link><description>${esc(p.description)}</description><pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate><guid isPermaLink="true">${link}</guid></item>`;
  });
  const items = OPEN_PAGES.filter(inSitemap).map((p) => {
    const c = compose(p);
    const link = `${SITE_URL}${pageEncodedPath(p)}`;
    return `<item><title>${esc(c.title)}</title><link>${link}</link><description>${esc(c.description)}</description><guid isPermaLink="true">${link}</guid></item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${esc(SITE_NAME)}</title><link>${SITE_URL}/</link><description>${esc(`${BRAND} — 대전 상가·식당·미용실·학원·공장·폐업 철거, 원상복구, 완파 지역별 안내.`)}</description><language>ko</language><lastBuildDate>${date}</lastBuildDate>
${[...posts, ...items].join('\n')}
</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
