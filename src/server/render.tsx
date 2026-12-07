import { brand } from '../content/brand';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { Ctx, PageDef } from '../lib/ctx';
import { isPlaceholder } from '../content/company';
import { Header, Footer, Dock } from '../components/chrome';
import { home } from '../pages/home';
import { divisionPage } from '../pages/division';
import * as P from '../pages/pages';

export const staticRoutes: Record<string, (c: Ctx) => PageDef> = {
  '/': home, '/about': P.about, '/divisions': P.divisionsIndex, '/products': P.catalogue, '/industries': P.industriesPage,
  '/global-sourcing': P.sourcing, '/contact': P.contact, '/request-a-quote': P.quote, '/privacy-policy': P.privacy, '/terms': P.terms,
};

export function allPaths(ctx: Ctx) { return [...Object.keys(staticRoutes), ...ctx.divisions.map((d) => `/divisions/${d.slug}`)]; }

export function resolve(ctx: Ctx): PageDef {
  if (staticRoutes[ctx.path]) return staticRoutes[ctx.path](ctx);
  const d = ctx.divisions.find((x) => ctx.path === `/divisions/${x.slug}`);
  return d ? divisionPage(ctx, d) : P.notFound();
}

const ld = (o: object) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(o).replace(/</g, '\\u003c') }} />;

export function renderPage(ctx: Ctx, assetVersion: string): { status: number; html: string } {
  const page = resolve(ctx);
  const c = ctx.company;
  const name = brand.fullName;
  const title = ctx.path === '/' ? `${name} | ${page.title}` : `${page.title} | ${name}`;
  const canonical = ctx.siteUrl + (ctx.path === '/' ? '/' : ctx.path);
  const og = `${ctx.siteUrl}/media/${page.image ?? 'port'}-1200.webp`;
  const real = (v: string) => (isPlaceholder(v) ? undefined : v);
  const org = {
    '@context': 'https://schema.org', '@type': 'Organization', '@id': `${ctx.siteUrl}/#org`, url: ctx.siteUrl,
    name, legalName: brand.legalName, alternateName: brand.shortName, vatID: c.trn || undefined, logo: `${ctx.siteUrl}/favicon.svg`, description: c.intro, email: real(c.email), telephone: real(c.phone), address: real(c.address),
    sameAs: [c.linkedin, c.instagram, c.facebook, c.x].filter(Boolean),
  };
  const crumbs = page.crumbs && {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [['Home', '/'], ...page.crumbs].map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: ctx.siteUrl + h })),
  };
  const html = renderToStaticMarkup(
    <html lang="en" dir="ltr">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <title>{title}</title>
        <meta name="description" content={page.description} />
        {(!ctx.indexable || page.noindex) && <meta name="robots" content="noindex, nofollow" />}
        {!page.noindex && <link rel="canonical" href={canonical} />}
        <meta property="og:type" content="website" /><meta property="og:title" content={title} /><meta property="og:description" content={page.description} />
        <meta property="og:url" content={canonical} /><meta property="og:image" content={og} /><meta property="og:site_name" content={name} /><meta property="og:image:alt" content={name} />
        <meta name="twitter:card" content="summary_large_image" /><meta name="twitter:title" content={title} /><meta name="twitter:description" content={page.description} />
        <meta name="application-name" content={name} />
        <meta name="theme-color" content="#102C46" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        {ctx.path === '/' && <link rel="preload" as="image" href="/media/port-1920.webp" imageSrcSet="/media/port-640.webp 640w, /media/port-1200.webp 1200w, /media/port-1920.webp 1920w" imageSizes="100vw" />}
        <link rel="stylesheet" href={`/assets/fonts.css?v=${assetVersion}`} />
        <link rel="stylesheet" href={`/assets/site.css?v=${assetVersion}`} />
        <script src={`/assets/app.js?v=${assetVersion}`} defer></script>
        {ld(org)}
        {crumbs && ld(crumbs)}
        {page.schema?.map((s, i) => <React.Fragment key={i}>{ld(s)}</React.Fragment>)}
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header ctx={ctx} overHero={page.overHero} />
        <main id="main" tabIndex={-1}>{page.body}</main>
        <Footer ctx={ctx} />
        <Dock ctx={ctx} />
      </body>
    </html>,
  );
  return { status: page.status ?? 200, html: '<!doctype html>' + html };
}
