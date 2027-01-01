import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = 'https://www.successpointschool.online';

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/about',
          '/academics',
          '/admissions',
          '/faculty',
          '/gallery',
          '/calendar',
          '/notices',
          '/contact',
          '/privacy-policy',
          '/terms',
          '/account-deletion',
          '/.well-known/assetlinks.json',
          '/_next/static/',
          '/images/',
          '/icons/',
          '/playstore/',
        ],
        disallow: [
          '/admin/',
          '/teacher/',
          '/student/',
          '/api/',
          '/login',
          '/check-result',
          '/docs',
          '/offline',
          '/*.json$',
        ],
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: [
          '/admin/',
          '/teacher/',
          '/student/',
          '/api/',
          '/login',
          '/check-result',
          '/docs',
          '/offline',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
