import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPosts, postPath, postEncodedPath, ogKey } from '../../lib/blog';
import { OPEN_PAGES, inSitemap, pagePath } from '../../lib/data';
import { breadcrumbJsonLd, itemListJsonLd } from '../../lib/jsonld';
import { Actions, IconArrow, JsonLd } from '../../components/Common';
import { BRAND, shareMeta } from '../../lib/site';

const TITLE = process.env.WEBBLOG ? '대전 중구·동구·대덕구·서구 상가철거·원상복구·폐업철거 | 새미래철거' : `대전 철거·원상복구 블로그 | ${BRAND}`;
const DESC = process.env.WEBBLOG ? '대전 중구·동구·대덕구·서구·유성·둔산·도안 상가철거·원상복구·인테리어철거·폐업철거·철거업체 전체 글. 견적 범위와 순서, 새미래철거' : `대전 상가·식당·학원 철거와 원상복구, 폐업 정리를 맡기기 전에 알아 둘 내용을 ${BRAND}가 글로 정리합니다.`;
export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/blog/', types: { 'application/rss+xml': '/rss.xml' } },
  ...shareMeta('blog', `${BRAND} 대전 철거·원상복구 블로그`, { title: TITLE, description: DESC, url: '/blog/' }),
};

const fmt = (d: string) => d.replace(/-/g, '.');

export default function BlogIndex() {
  const posts = getPosts();
  if (!posts.length) notFound(); // 본 사이트 빌드에는 글이 없다 — 블로그는 WEBBLOG=1 서브도메인 빌드에서만 나간다
  // 글이 없을 때도 목록이 비지 않게 열린 대표 페이지로 이어 준다
  const hubs = OPEN_PAGES.filter((p) => inSitemap(p)).slice(0, 8);
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '블로그', path: '/blog/' }]),
        itemListJsonLd(posts.length
          ? posts.map((p) => ({ name: p.title, path: postEncodedPath(p), image: `/og/${encodeURIComponent(ogKey(p))}.jpg` }))
          : hubs.map((p) => ({ name: p.kw, path: `/${encodeURIComponent(p.slug)}/` }))),
      ]} />
      <div className="wrap content page-top">
        <p className="eyebrow dark">블로그</p>
        <h1 className="page-title">대전 철거·원상복구 블로그</h1>
        <p className="prose-p">{DESC}</p>
        <section className="sec">
          <h2 className="area-h">최근 글</h2>
          {posts.length > 0 ? (
            <ol className="post-list">
              {posts.map((p) => (
                <li key={p.slug} data-reveal>
                  <Link href={postPath(p)}>
                    <span className="meta">{fmt(p.publishedAt)}</span>
                    <h3>{p.title}</h3>
                    <p>{p.description}</p>
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <p className="prose-p">첫 글을 준비하고 있습니다. 그동안 아래 안내 페이지를 참고해 주세요.</p>
          )}
        </section>
        <section className="sec">
          <h2 className="area-h">지역별 안내 페이지</h2>
          <ul className="linklist">{hubs.map((p) => <li key={p.slug}><Link href={pagePath(p)}>{p.kw}<IconArrow /></Link></li>)}</ul>
          <Actions />
        </section>
      </div>
    </main>
  );
}
