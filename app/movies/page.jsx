import siteConfig from '@/site.config.mjs';
import path from 'node:path';
import { t } from '@/lib/i18n.mjs';
import { buildMetadata } from '@/lib/seo.mjs';
import CatalogListing from '@/components/CatalogListing.jsx';
import fs from '@/lib/fs-shim.mjs';
import BUNDLE from '@/lib/content-bundle.mjs';
import { siteStats } from '@/lib/content.mjs';

export const metadata = buildMetadata({
  title: t('movies.title'),
  description: `كل الأفلام المنشورة في ${siteConfig.siteName}: قصة كل فيلم، تصنيفاته، وطاقم العمل، مع المراجعات المنشورة إن وُجدت — وفلاتر بالنوع والسنة واللغة والبلد.`,
  path: '/movies/',
});

export const dynamic = 'force-dynamic';

function diag() {
  const ROOT = process.cwd();
  const out = { root: ROOT, keys: Object.keys(BUNDLE.files || {}).length, sampleKeys: Object.keys(BUNDLE.files || {}).slice(0, 3) };
  for (const d of ['content', 'content/movies', 'content/people']) {
    const p = path.join(ROOT, d);
    let names = null;
    let err = null;
    try {
      names = fs.readdirSync(p);
    } catch (e) {
      err = String((e && e.message) || e);
    }
    out[d] = { exists: fs.existsSync(p), count: names ? names.length : null, sample: names ? names.slice(0, 2) : null, err };
  }
  try {
    out.stats = siteStats();
  } catch (e) {
    out.statsErr = String((e && e.message) || e).slice(0, 300);
  }
  return out;
}

export default function MoviesPage() {
  return (
    <>
      <pre id="diag" style={{ whiteSpace: 'pre-wrap', fontSize: 12, direction: 'ltr' }}>{JSON.stringify(diag(), null, 1)}</pre>
      <CatalogListing kind="movie" />
    </>
  );
}
