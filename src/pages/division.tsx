import { brand } from '../content/brand';
import React from 'react';
import { LuPause, LuPlay } from 'react-icons/lu';
import type { Ctx, PageDef } from '../lib/ctx';
import type { Division } from '../content/divisions';
import { Button, Crumbs, Faq, Img, Label, ProductCard, More } from '../components/ui';
import { EnquiryForm } from '../components/form';
import { Video } from './home';

type P = { ctx: Ctx; d: Division };

function Hero({ d }: P) {
  const crumbs: [string, string][] = [['Business Divisions', '/divisions'], [d.title, `/divisions/${d.slug}`]];
  return (
    <header className={`dhero dhero-${d.layout}`}>
      <div className="dhero-media">
        <Img name={d.image} alt={d.alt} eager />
        <Video name={`loop-${d.image}`} poster={d.image} lazy={false} />
        <button type="button" className="video-toggle" data-video-toggle aria-pressed="false" aria-label="Pause background video" hidden><LuPause aria-hidden className="i-pause" /><LuPlay aria-hidden className="i-play" /></button>
      </div>
      <div className="dhero-copy">
        <div className="wrap">
          <Crumbs items={crumbs} />
          <p className="label"><span>{d.code}</span> / {d.title}</p>
          <h1>{d.headline}</h1>
          <div className="actions"><Button href="#enquiry" magnetic>{d.cta}</Button></div>
        </div>
      </div>
    </header>
  );
}

const Intro = ({ d }: P) => (
  <section className="section dintro"><div className="wrap dintro-grid" data-stagger>
    <h2>{d.title}</h2>
    <div>{d.intro.map((t) => <p key={t} className="lead">{t}</p>)}</div>
  </div></section>
);

function Subs({ d, ctx }: P) {
  const link = (name: string) => (ctx.products.some((p) => p.division === d.slug && p.sub === name) ? <a className="more" href={`/products?division=${d.slug}&sub=${encodeURIComponent(name)}`}><span>View products</span></a> : null);
  return (
    <section className={`section subs subs-${d.layout}`} aria-labelledby="subs-title"><div className="wrap">
      <h2 id="subs-title">{d.layout === 'voyage' ? 'What we coordinate' : 'Product subcategories'}</h2>
      <ol>{d.subs.map((s, i) => <li key={s.name} data-reveal><span className="mono">{d.code}.{i + 1}</span><h3>{s.name}</h3><p>{s.text}</p>{link(s.name)}</li>)}</ol>
    </div></section>
  );
}

function Catalogue({ d, ctx }: P) {
  const items = ctx.products.filter((p) => p.division === d.slug);
  if (!items.length) return (
    <section className="section"><div className="wrap callout">
      <h2>Looking for a specific product?</h2>
      <p>Imports and exports apply across every category. Browse the catalogue or send a specification for anything not listed.</p>
      <div className="actions"><Button href="/products">Browse the catalogue</Button><Button href="#enquiry" kind="line">Send a specification</Button></div>
    </div></section>
  );
  const subs = [...new Set(items.map((p) => p.sub))];
  return (
    <section className="section dcat" aria-labelledby="dcat-title"><div className="wrap" data-catalogue>
      <div className="head"><h2 id="dcat-title">Catalogue</h2><More href={`/products?division=${d.slug}`}>Search all products</More></div>
      <div className="filters" role="group" aria-label="Filter by subcategory">
        <button type="button" data-filter-sub="" aria-pressed="true">All</button>
        {subs.map((s) => <button type="button" key={s} data-filter-sub={s} aria-pressed="false">{s}</button>)}
      </div>
      <p className="sr" role="status" data-count></p>
      <div className="grid">{items.map((p) => <ProductCard key={p.id} p={p} division={d} />)}</div>
    </div></section>
  );
}

const Technical = ({ d }: P) => (
  <section className={`section technical${d.layout === 'engineering' || d.layout === 'specimen' ? ' dark' : ''}`} aria-labelledby="tech-title"><div className="wrap technical-grid">
    <div><Label>Technical information</Label><h2 id="tech-title">What to include in your enquiry</h2><p>Detailed datasheets depend on the item and source. These points let us ask for the right ones.</p></div>
    <table><tbody>{d.brief.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table>
  </div></section>
);

const Sourcing = ({ d }: P) => (
  <section className="section sourcing"><div className="wrap sourcing-grid">
    <figure data-reveal="mask"><Img name={d.layout === 'voyage' ? 'port' : d.layout === 'gallery' ? 'hospitality' : d.layout === 'columns' ? 'construction' : d.layout === 'aisle' ? 'retail' : d.layout === 'ledger' ? 'construction' : d.layout === 'specimen' ? 'desk' : 'warehouse'} alt="" sizes="(max-width: 900px) 100vw, 50vw" /></figure>
    <div data-stagger><Label>Sourcing &amp; procurement</Label><h2>{d.sourcingTitle}</h2>{d.sourcing.map((t) => <p key={t}>{t}</p>)}<More href="/global-sourcing">Our procurement process</More></div>
  </div></section>
);

const Who = ({ d }: P) => (
  <section className="section who"><div className="wrap"><h2>Relevant customer industries</h2>
    <ul>{d.industries.map((n) => <li key={n}><a href="/industries">{n}</a></li>)}</ul>
    <p className="hint">Proposed target markets, to be confirmed by {brand.shortName}.</p>
  </div></section>
);

const orders: Record<Division['layout'], React.ComponentType<P>[]> = {
  ledger: [Intro, Subs, Catalogue, Technical, Sourcing, Who],
  specimen: [Intro, Technical, Subs, Catalogue, Sourcing, Who],
  columns: [Subs, Intro, Catalogue, Sourcing, Technical, Who],
  gallery: [Intro, Catalogue, Subs, Sourcing, Who, Technical],
  aisle: [Intro, Subs, Sourcing, Catalogue, Who, Technical],
  engineering: [Intro, Sourcing, Technical, Catalogue, Subs, Who],
  voyage: [Intro, Subs, Sourcing, Technical, Who, Catalogue],
};

export function divisionPage(ctx: Ctx, d: Division): PageDef {
  const body = (
    <>
      <Hero ctx={ctx} d={d} />
      {orders[d.layout].map((S, i) => <S key={i} ctx={ctx} d={d} />)}
      <section className="section faqs" aria-labelledby="faq-title"><div className="wrap faq-grid"><h2 id="faq-title">Frequently asked questions</h2><Faq items={d.faqs} /></div></section>
      <section className="section quote" id="enquiry" aria-labelledby="enq-title"><div className="wrap quote-grid">
        <div className="quote-copy"><Label>{d.title}</Label><h2 id="enq-title">{d.cta}</h2><p>Describe what you need. The {brand.shortName} team will contact you to discuss suitable products and sourcing requirements.</p></div>
        <EnquiryForm ctx={ctx} division={d.slug} placeholder={d.placeholder} compact />
      </div></section>
      <section className="section related" aria-labelledby="rel-title"><div className="wrap"><h2 id="rel-title">Related divisions</h2>
        <ul>{d.related.map((s) => { const r = ctx.divisions.find((x) => x.slug === s)!; return (
          <li key={s}><a href={`/divisions/${s}`}><figure><Img name={r.image} alt="" sizes="(max-width: 700px) 90vw, 30vw" tag={false} /></figure><span className="mono">{r.code}</span><h3>{r.title}</h3></a></li>); })}</ul>
      </div></section>
    </>
  );
  return {
    title: d.metaTitle, description: d.metaDescription, body, image: d.image, overHero: !['specimen', 'columns', 'gallery'].includes(d.layout) ? true : false,
    crumbs: [['Business Divisions', '/divisions'], [d.title, `/divisions/${d.slug}`]],
    schema: [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: d.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
  };
}
