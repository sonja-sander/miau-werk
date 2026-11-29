import type { APIRoute } from 'astro';

/**
 * robots.txt, generated at build time: indexing stays blocked until a production
 * domain is configured (SITE_URL); then crawling is allowed and the sitemap linked.
 */
export const GET: APIRoute = ({ site }) => {
  const body = site
    ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml', site).href}\n`
    : '# MIAU WERK is a fictional portfolio project; indexing is disabled until release.\nUser-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
