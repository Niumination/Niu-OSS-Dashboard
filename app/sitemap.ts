import type { MetadataRoute } from 'next';
import { getGithubSnapshot } from '@/lib/github';
import { CASE_STUDIES } from '@/lib/case-studies';
import { siteUrl } from '@/lib/env';

// Diperlukan agar route ini tetap statis pada `output: 'export'` (GitHub Pages).
export const dynamic = 'force-static';

const base = siteUrl;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const snap = await getGithubSnapshot();

  const core: MetadataRoute.Sitemap = [
    { url: base, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: `${base}/repositories`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/studies`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/produk`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/services`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/system`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.7 },
    { url: `${base}/status`, lastModified: new Date(), changeFrequency: 'hourly', priority: 0.6 },
    { url: `${base}/now`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.7 },
    { url: `${base}/changelog`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.6 },
    { url: `${base}/developers`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.6 },
    ...CASE_STUDIES.map((c) => ({
      url: `${base}/studies/${c.slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];

  const repos: MetadataRoute.Sitemap = snap.repos.map((r) => ({
    url: `${base}/repo/${r.name}`,
    lastModified: new Date(r.pushedAt),
    changeFrequency: 'weekly',
    priority: 0.5,
  }));

  return [...core, ...repos];
}
