import React from 'react';
import { LuArrowRight, LuArrowUpRight, LuPlus, LuMessageCircle } from 'react-icons/lu';
import { isPlaceholder, type Company } from '../content/company';
import { waLink } from '../lib/ctx';
import type { Product } from '../content/products';
import type { Division } from '../content/divisions';

/** Editable value; highlighted while still a placeholder. */
export const Val = ({ v }: { v: string }) => (isPlaceholder(v) ? <span className="ph">{v || '[Not provided]'}</span> : <>{v}</>);

export function Img({ name, alt, sizes = '100vw', className, eager, tag = true }: { name: string; alt: string; sizes?: string; className?: string; eager?: boolean; tag?: boolean }) {
  const prod = name.startsWith('prod-');
  const widths = prod ? [800] : [640, 1200, 1920];
  const img = (
    <img className={className} src={`/media/${name}-${prod ? 800 : 1200}.webp`} srcSet={widths.map((w) => `/media/${name}-${w}.webp ${w}w`).join(', ')}
      sizes={sizes} alt={alt} width={prod ? 800 : 1920} height={prod ? 600 : 1200}
      loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={eager ? 'high' : undefined} />
  );
  return tag && !prod ? <>{img}<span className="illus">Illustrative image</span></> : img;
}

export const Button = ({ href, children, kind = 'primary', magnetic, ...rest }: { href: string; children: React.ReactNode; kind?: 'primary' | 'ghost' | 'light' | 'line'; magnetic?: boolean } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
  <a className={`btn btn-${kind}`} href={href} data-magnetic={magnetic ? '' : undefined} {...rest}><span>{children}</span><LuArrowRight aria-hidden /></a>
);

export const More = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a className="more" href={href}><span>{children}</span><LuArrowUpRight aria-hidden /></a>
);

export const Label = ({ n, children }: { n?: string; children: React.ReactNode }) => (
  <p className="label">{n && <><span>{n}</span> / </>}{children}</p>
);

export const WhatsApp = ({ company, text, className = 'btn btn-line', children = 'Connect on WhatsApp' }: { company: Company; text: string; className?: string; children?: React.ReactNode }) => {
  const href = waLink(company, text);
  return href
    ? <a className={className} href={href} target="_blank" rel="noopener noreferrer" data-wa><span>{children}</span><LuMessageCircle aria-hidden /></a>
    : <button type="button" className={className} data-wa-missing><span>{children}</span><LuMessageCircle aria-hidden /></button>;
};

export function ProductCard({ p, division, headingLevel = 3 }: { p: Product; division?: Division; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as 'h2' | 'h3';
  return (
    <article className="pcard" data-product data-id={p.id} data-division={p.division} data-sub={p.sub}
      data-search={`${p.name} ${p.sub} ${p.summary} ${division?.title ?? ''}`.toLowerCase()}>
      <div className="pcard-media">
        <Img name={p.image} alt={`Illustrative image: ${p.name}`} sizes="(max-width: 700px) 92vw, 300px" tag={false} />
        {p.sample && <span className="sample">Sample listing</span>}
      </div>
      <p className="pcard-sub">{p.sub}</p>
      <H className="pcard-name">{p.name}</H>
      <p className="pcard-text">{p.summary}</p>
      <details className="pcard-spec">
        <summary>Specifications</summary>
        <dl>{p.specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <a href={`/request-a-quote?product=${p.id}&details=1`}>Request product details</a>
      </details>
      <button type="button" className="add" data-add={p.id} data-name={p.name} aria-pressed="false">
        <LuPlus aria-hidden /><span>Add to Enquiry</span>
      </button>
    </article>
  );
}

export function Faq({ items }: { items: [string, string][] }) {
  return <div className="faq">{items.map(([q, a]) => <details key={q}><summary><h3>{q}</h3></summary><p>{a}</p></details>)}</div>;
}

export const Crumbs = ({ items }: { items: [string, string][] }) => (
  <nav className="crumbs" aria-label="Breadcrumb"><ol>
    <li><a href="/">Home</a></li>
    {items.map(([name, href], i) => <li key={href}>{i === items.length - 1 ? <span aria-current="page">{name}</span> : <a href={href}>{name}</a>}</li>)}
  </ol></nav>
);

/** Simple masthead for text-led pages. */
export const PageHead = ({ crumbs, label, title, lead, image, alt }: { crumbs: [string, string][]; label: string; title: React.ReactNode; lead: string; image?: string; alt?: string }) => (
  <header className={`pagehead${image ? ' pagehead-media' : ''}`}>
    <div className="wrap">
      <Crumbs items={crumbs} />
      <div className="pagehead-grid">
        <div><Label>{label}</Label><h1>{title}</h1></div>
        <p className="lead">{lead}</p>
      </div>
    </div>
    {image && <figure className="pagehead-figure" data-reveal="mask"><Img name={image} alt={alt ?? ''} eager /></figure>}
  </header>
);
