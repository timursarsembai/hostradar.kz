import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/editorial/', '/api/'],
    },
    sitemap: 'https://hostradar.kz/sitemap.xml',
  };
}
