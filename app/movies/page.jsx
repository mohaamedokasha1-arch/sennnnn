import siteConfig from '@/site.config.mjs';
import { t } from '@/lib/i18n.mjs';
import { buildMetadata } from '@/lib/seo.mjs';
import CatalogListing from '@/components/CatalogListing.jsx';

export const metadata = buildMetadata({
  title: t('movies.title'),
  description: `كل الأفلام المنشورة في ${siteConfig.siteName}: قصة كل فيلم، تصنيفاته، وطاقم العمل، مع المراجعات المنشورة إن وُجدت — وفلاتر بالنوع والسنة واللغة والبلد.`,
  path: '/movies/',
});

export const dynamic = 'force-dynamic';

async function diag() {
  const out = {};
  try {
    const db = await import('@/lib/db.mjs');
    out.storage = db.getStorageStatus();
  } catch (e) {
    out.storageErr = String((e && e.message) || e).slice(0, 300);
  }
  try {
    const md = await import('@/lib/content.mjs');
    out.markdown = { movies: md.getMovies().length, series: md.getSeries().length, stats: md.siteStats() };
  } catch (e) {
    out.markdownErr = String((e && e.message) || e).slice(0, 300);
  }
  try {
    const pd = await import('@/lib/public-data.mjs');
    const mv = await pd.getMovies();
    const sr = await pd.getSeries();
    out.publicData = { movies: mv.length, series: sr.length, first: mv[0] ? mv[0].slug : null };
  } catch (e) {
    out.publicDataErr = String((e && e.message) || e).slice(0, 300);
  }
  return out;
}

export default async function MoviesPage() {
  const d = await diag();
  return (
    <>
      <pre id="diag" style={{ whiteSpace: 'pre-wrap', fontSize: 12, direction: 'ltr' }}>{JSON.stringify(d, null, 1)}</pre>
      <CatalogListing kind="movie" />
    </>
  );
}
