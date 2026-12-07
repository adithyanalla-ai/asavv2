import { brand } from '../content/brand';
import React from 'react';
import type { Ctx, PageDef } from '../lib/ctx';
import { Button, Img, Label, More, PageHead, ProductCard, Val, WhatsApp, Faq } from '../components/ui';
import { EnquiryForm } from '../components/form';
import { TradeMap } from '../components/map';
import { industries, capabilities, values } from '../content/site';
import { Process } from './home';

export function about(ctx: Ctx): PageDef {
  const crumbs: [string, string][] = [['About Us', '/about']];
  return {
    title: 'About Us', description: `How ${brand.fullName} works as a trading partner: understanding requirements, coordinating procurement and building lasting commercial relationships.`, crumbs, image: 'warehouse',
    body: (
      <>
        <PageHead crumbs={crumbs} label="About us" title={<>A single conversation for many requirements.</>} lead={`${brand.fullName} is a diversified general trading, sourcing, procurement, import and export company.`} image="warehouse" alt="Illustrative image of a warehouse aisle" />
        <section className="section"><div className="wrap dintro-grid" data-stagger><h2>What we do</h2><div>
          <p className="lead">Businesses often buy unrelated things from many suppliers, each with its own paperwork and follow-up. We bring those requirements into one place.</p>
          <p className="lead">We listen to what is needed, identify suitable products, coordinate quotations and see the order through supply, across hardware, electrical, safety, furniture, consumer goods and machinery.</p>
        </div></div></section>
        <section className="section dark"><div className="wrap"><h2>How we aim to work</h2>
          <ul className="principles">{[['Be specific', 'Confirm specifications and terms in writing before an order proceeds.'], ['Be candid', 'Say early when something cannot be supplied or a detail cannot be verified.'], ['Stay in contact', 'Keep one thread of communication from enquiry to delivery.']].map(([t, d]) => <li key={t} data-reveal><h3>{t}</h3><p>{d}</p></li>)}</ul>
        </div></section>
        <section className="section why"><div className="wrap why-grid"><div><h2>What you can expect</h2><ul className="values">{values.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ul><div className="actions"><Button href="/request-a-quote">Discuss Your Requirements</Button></div></div>
          <figure className="why-figure" data-reveal="mask"><Img name="meeting" alt="Illustrative image of a meeting table with drawings and samples" sizes="(max-width: 900px) 100vw, 45vw" /></figure></div></section>
      </>
    ),
  };
}

export function divisionsIndex(ctx: Ctx): PageDef {
  const crumbs: [string, string][] = [['Business Divisions', '/divisions']];
  return {
    title: 'Business Divisions', description: `Seven business divisions: hardware, electrical, safety equipment, furniture, FMCG and food, machinery, and imports and exports. ${brand.fullName}.`, crumbs, image: 'exports',
    body: (
      <>
        <PageHead crumbs={crumbs} label="Business divisions" title="Seven divisions. One enquiry." lead="Each division has its own specifications and sourcing questions. Start with the one closest to your requirement." />
        <section className="section dlist"><div className="wrap"><ol>
          {ctx.divisions.map((d) => (
            <li key={d.slug} data-reveal><figure><Img name={d.image} alt={d.alt} sizes="(max-width: 800px) 100vw, 55vw" /></figure>
              <div><span className="mono">{d.code}</span><h2>{d.title}</h2><p>{d.summary}</p><ul>{d.subs.map((s) => <li key={s.name}>{s.name}</li>)}</ul><More href={`/divisions/${d.slug}`}>Explore Division</More></div></li>
          ))}
        </ol></div></section>
      </>
    ),
  };
}

export function catalogue(ctx: Ctx): PageDef {
  const crumbs: [string, string][] = [['Product Catalogue', '/products']];
  const q = (ctx.query.get('q') ?? '').slice(0, 80);
  const div = ctx.query.get('division') ?? '';
  const sub = ctx.query.get('sub') ?? '';
  const cats = ctx.divisions.filter((d) => ctx.products.some((p) => p.division === d.slug));
  const subs = [...new Set(ctx.products.map((p) => `${p.division}|${p.sub}`))];
  const real = ctx.products.filter((p) => !p.sample);
  return {
    title: 'Product Catalogue – Request a Quotation', description: `Search products across six categories, add them to an enquiry basket and request one consolidated quotation. ${brand.fullName}.`, crumbs,
    schema: real.length ? [{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: real.map((p, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Product', name: p.name, description: p.summary, category: p.sub, image: `${ctx.siteUrl}/media/${p.image}-800.webp` } })) }] : [],
    body: (
      <>
        <PageHead crumbs={crumbs} label="Product catalogue" title="Find What Your Business Needs." lead="Add items from any category to your enquiry basket, set quantities and request one quotation. Prices are provided on quotation only." />
        <section className="section catalogue"><div className="wrap catalogue-grid" data-catalogue data-sync>
          <aside aria-label="Filters">
            <div className="combo" data-predict><input type="search" placeholder="Search products" aria-label="Search products" defaultValue={q} data-search-input autoComplete="off" /></div>
            <fieldset><legend>Category</legend>
              <button type="button" data-filter-division="" aria-pressed={!div}>All categories</button>
              {cats.map((d) => <button type="button" key={d.slug} data-filter-division={d.slug} aria-pressed={div === d.slug}>{d.title}</button>)}
            </fieldset>
            <fieldset data-subset><legend>Subcategory</legend>
              <select data-filter-subselect aria-label="Subcategory" defaultValue={sub}><option value="">All subcategories</option>{subs.map((k) => { const [dv, s] = k.split('|'); return <option key={k} value={s} data-division={dv}>{s}</option>; })}</select>
            </fieldset>
            <div className="bulk"><h2>Bulk enquiry</h2><p>Have a long list? Add everything shown, or upload your own file.</p>
              <button type="button" className="btn btn-line" data-add-visible><span>Add all shown</span></button>
              <a className="more" href="/request-a-quote"><span>Upload a product list</span></a></div>
          </aside>
          <div>
            <p className="count" role="status" data-count>{ctx.products.length} products</p>
            {ctx.products.some((p) => p.sample) && <p className="notice">Listings marked “Sample” demonstrate the catalogue and do not confirm availability.</p>}
            <div className="grid">{ctx.products.map((p) => <ProductCard key={p.id} p={p} headingLevel={2} division={ctx.divisions.find((d) => d.slug === p.division)} />)}</div>
            <div className="empty" data-empty hidden><h2>No matching products</h2><p>We may still be able to source it. Send us the specification.</p><div className="actions"><Button href="/request-a-quote">Send a requirement</Button><button type="button" className="btn btn-line" data-reset><span>Clear filters</span></button></div></div>
          </div>
        </div></section>
      </>
    ),
  };
}

export function industriesPage(ctx: Ctx): PageDef {
  const crumbs: [string, string][] = [['Industries We Serve', '/industries']];
  return {
    title: 'Industries We Serve', description: `Sourcing and supply for construction, manufacturing, retail, hospitality, FMCG distribution, industrial operations and corporate procurement. ${brand.fullName}.`, crumbs, image: 'construction',
    body: (
      <>
        <PageHead crumbs={crumbs} label="Industries" title="Supporting Business Across Industries." lead="Different sectors buy differently. These are the proposed markets we are organised to serve." />
        <section className="section"><div className="wrap"><ul className="ind-grid">{industries.map((x, i) => <li key={x.name} data-reveal><figure><Img name={x.image} alt={`Illustrative image representing ${x.name}`} sizes="(max-width: 800px) 100vw, 50vw" /></figure><span className="mono">0{i + 1}</span><h2>{x.name}</h2><p>{x.text}</p><a className="more" href={`/request-a-quote?industry=${encodeURIComponent(x.name)}`}><span>Discuss a requirement</span></a></li>)}</ul></div></section>
      </>
    ),
  };
}

export function sourcing(ctx: Ctx): PageDef {
  const crumbs: [string, string][] = [['Global Sourcing & Procurement', '/global-sourcing']];
  const faqs: [string, string][] = [
    ['What is requirement-based sourcing?', 'We begin with your specification, quantity and destination, then look for suitable products and suppliers, instead of offering only a fixed list.'],
    ['Does requesting a quotation commit us to buy?', 'No. An order exists only when both sides confirm the products, quantities and terms in writing.'],
    ['How long does a quotation take?', 'It depends on the items and how complete the specification is. We will tell you what to expect after reviewing your enquiry.'],
    ['Can you source items outside your divisions?', 'Send the details. We will tell you whether it is something we can take on.'],
  ];
  return {
    title: 'International Sourcing and Procurement', description: `A five-step sourcing and procurement process covering requirement, product identification, quotation, order confirmation and delivery coordination. ${brand.fullName}.`, crumbs, image: 'port',
    schema: [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
    body: (
      <>
        <PageHead crumbs={crumbs} label="Global trade" title={<>Beyond Borders.<br />Built Around Business.</>} lead="International sourcing and procurement, coordinated around the requirement rather than the route." image="port" alt="Illustrative image of a container port" />
        <section className="section dark global"><div className="wrap"><TradeMap /><ul className="caps">{capabilities.map(([t, d], i) => <li key={t} data-route={i} tabIndex={0}><h2>{t}</h2><p>{d}</p></li>)}</ul></div></section>
        <section className="section process"><div className="wrap"><div className="head"><h2>From Requirement to Reality.</h2></div><Process /></div></section>
        <section className="section faqs"><div className="wrap faq-grid"><h2>Sourcing questions</h2><Faq items={faqs} /></div></section>
        <section className="section"><div className="wrap callout"><h2>Have a requirement that crosses borders?</h2><div className="actions"><Button href="/request-a-quote" magnetic>Request a Quote</Button><Button href="/divisions/imports-exports" kind="line">Imports &amp; Exports</Button></div></div></section>
      </>
    ),
  };
}

export function contact(ctx: Ctx): PageDef {
  const crumbs: [string, string][] = [['Contact Us', '/contact']];
  const c = ctx.company;
  return {
    title: 'Contact Us', description: `Contact ${brand.fullName} about products, sourcing, procurement, import or export requirements.`, crumbs,
    body: (
      <>
        <PageHead crumbs={crumbs} label="Contact" title="Talk to the trading team." lead={`For quotations, use the enquiry form so ${brand.shortName} receives the details needed in one go.`} />
        <section className="section"><div className="wrap contact-grid">
          <dl className="contact-list">
            <div><dt>Company</dt><dd>{brand.legalName}<br /><span lang="ar" dir="rtl">{brand.legalNameAr}</span></dd></div>
            <div><dt>Email</dt><dd>{[c.email, c.email2].filter(Boolean).map((m) => <a key={m} className="contact-line" href={`mailto:${m}`}>{m}</a>)}</dd></div>
            <div><dt>Telephone</dt><dd>{[c.phone, c.mobile].filter(Boolean).map((n) => <a key={n} className="contact-line" href={`tel:${n.replace(/[^\d+]/g, '')}`}>{n}</a>)}</dd></div>
            <div><dt>Registered office</dt><dd><Val v={c.address} /></dd></div>
            {c.hours && <div><dt>Working hours</dt><dd>{c.hours}</dd></div>}
            {c.trn && <div><dt>TRN</dt><dd>{c.trn}</dd></div>}
          </dl>
          <div className="actions column"><Button href="/request-a-quote">Request a Quote</Button><WhatsApp company={c} text={brand.whatsappGreeting} /></div>
        </div></section>
        <section className="section quote"><div className="wrap quote-grid"><div className="quote-copy"><h2>Send a message</h2><p>Choose “Several divisions / not sure” for general questions.</p></div><EnquiryForm ctx={ctx} /></div></section>
      </>
    ),
  };
}

export function quote(ctx: Ctx): PageDef {
  const crumbs: [string, string][] = [['Request a Quote', '/request-a-quote']];
  const product = ctx.products.find((p) => p.id === ctx.query.get('product'));
  const industry = industries.find((i) => i.name === ctx.query.get('industry'));
  const requirements = product ? `${ctx.query.get('details') ? 'Please send product details for' : 'Quotation for'}: ${product.name}\n` : industry ? `Industry: ${industry.name}\n` : '';
  return {
    title: 'Request a Quote', description: `Submit a consolidated request for quotation with product requirements, quantities, destination and attachments. ${brand.fullName}.`, crumbs,
    body: (
      <>
        <PageHead crumbs={crumbs} label="Request a quote" title={<>Your Next Requirement<br />Starts Here.</>} lead={`Tell us what your business needs. The ${brand.shortName} team will connect with you to discuss suitable products, sourcing requirements and commercial opportunities.`} />
        <section className="section quote"><div className="wrap quote-grid">
          <div className="quote-copy"><h2>What happens next</h2><ol className="next"><li>You receive a reference number on screen.</li><li>We review the requirement and ask about anything missing.</li><li>We prepare a quotation or tell you if we cannot supply.</li></ol><More href="/products">Add products from the catalogue</More></div>
          <EnquiryForm ctx={ctx} division={product?.division ?? ''} requirements={requirements} />
        </div></section>
      </>
    ),
  };
}

function legal(ctx: Ctx, path: string, name: string, description: string, sections: [string, React.ReactNode][]): PageDef {
  const crumbs: [string, string][] = [[name, path]];
  return {
    title: name, description, crumbs,
    body: (
      <>
        <PageHead crumbs={crumbs} label="Legal" title={name} lead={description} />
        <section className="section"><div className="wrap prose"><p>Last updated: 7 December 2026</p>{sections.map(([h, b]) => <section key={h}><h2>{h}</h2>{b}</section>)}</div></section>
      </>
    ),
  };
}

export const privacy = (ctx: Ctx) => legal(ctx, '/privacy-policy', 'Privacy Policy', 'How enquiry details and documents submitted through this website are collected, used and retained.', [
  ['Who we are', <p key="a">{brand.legalName}, <Val v={ctx.company.address} />. Contact: <Val v={ctx.company.email} />.</p>],
  ['What we collect', <p key="b">The details you enter in an enquiry (name, company, email, phone, country, requirements, quantities, destination), any files you attach, and technical data such as IP address used to limit abuse.</p>],
  ['Why we use it', <p key="c">To respond to your enquiry, prepare quotations, manage the resulting business relationship and protect the website. We do not sell personal data.</p>],
  ['Who receives it', <p key="d">Our staff, our hosting, email and customer-management providers, and suppliers or logistics partners where needed to answer your requirement.</p>],
  ['Browser storage', <p key="e">Your enquiry basket is stored in your own browser so it survives page changes. This website sets no advertising or analytics cookies. If analytics are added, this section and a consent mechanism must be updated.</p>],
  ['Retention', <p key="f">We keep enquiries and attachments only as long as needed to answer them, manage any resulting business and meet legal record-keeping duties.</p>],
  ['Your rights', <p key="g">Depending on where you are, you may ask to access, correct or delete your data, or object to its use. Write to the contact above.</p>],
]);

export const terms = (ctx: Ctx) => legal(ctx, '/terms', 'Terms & Conditions', 'Terms governing use of this website, catalogue listings, enquiries and quotations.', [
  ['Use of this website', <p key="a">This website is provided by {brand.legalName} for business information and enquiries. Do not misuse it or upload unlawful or harmful files.</p>],
  ['Catalogue and visuals', <p key="b">Listings and images are illustrative. They are not an offer for sale and do not confirm stock, specification or availability.</p>],
  ['Enquiries and quotations', <p key="c">Submitting an enquiry creates no obligation on either side. A quotation is subject to its stated validity and terms. A contract exists only when confirmed in writing.</p>],
  ['Trade compliance', <p key="d">Supply is subject to applicable export, import and sanctions rules and to any licences the goods require.</p>],
]);

export const notFound = (): PageDef => ({
  title: 'Page not found', description: 'The page you requested could not be found.', noindex: true, status: 404,
  body: <section className="section nf"><div className="wrap"><Label>404</Label><h1>This route doesn’t lead anywhere.</h1><div className="actions"><Button href="/">Back to Home</Button><Button href="/products" kind="line">Browse products</Button></div></div></section>,
});
export { ProductCard };
