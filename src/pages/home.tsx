import { brand } from '../content/brand';
import React from 'react';
import { LuPause, LuPlay, LuArrowDown, LuArrowLeft, LuArrowRight } from 'react-icons/lu';
import type { Ctx, PageDef } from '../lib/ctx';
import { Button, Img, Label, More, ProductCard } from '../components/ui';
import { TradeMap } from '../components/map';
import { EnquiryForm } from '../components/form';
import { industries, capabilities, process, values } from '../content/site';

export const Video = ({ name, poster, className, lazy = true, label }: { name: string; poster: string; className?: string; lazy?: boolean; label?: string }) => (
  <video className={className} muted loop playsInline preload="none" poster={`/media/${poster}-1200.webp`} data-video={name} data-lazy={lazy ? '' : undefined} aria-label={label} aria-hidden={label ? undefined : true} tabIndex={-1}></video>
);

const glyphs = [
  <path key="0" d="M8 8h26l8 8v26H8zM34 8v8h8M15 22h20M15 29h20M15 36h12" />,
  <path key="1" d="M21 36a15 15 0 1 1 0-30 15 15 0 0 1 0 30zM32 32l11 11M14 21l5 5 9-10" />,
  <path key="2" d="M6 10h16v12H6zM28 28h16v12H28zM22 16h14v12M28 34H14V22" />,
  <path key="3" d="M10 6h30v38H10zM17 6v-2h16v2M16 22l4 4 8-9M16 36h18" />,
  <path key="4" d="M4 14h26v22H4zM30 22h9l6 8v6H30M12 36a4 4 0 1 0 .1 0M37 36a4 4 0 1 0 .1 0" />,
];

export function Process() {
  return (
    <ol className="timeline" data-timeline>
      <li className="timeline-line" aria-hidden="true"><i></i></li>
      {process.map((s, i) => (
        <li key={s.title} className="step">
          <span className="step-n">0{i + 1}</span>
          <div className="step-text" data-reveal><svg viewBox="0 0 50 50" aria-hidden="true">{glyphs[i]}</svg><h3>{s.title}</h3><p>{s.text}</p></div>
          <figure data-reveal="mask"><Img name={s.image} alt="" sizes="(max-width: 800px) 90vw, 420px" /></figure>
        </li>
      ))}
    </ol>
  );
}

export function home(ctx: Ctx): PageDef {
  const preview = ['drill', 'cable', 'helmet', 'desk', 'rice', 'compressor', 'fasteners', 'ledpanel'].map((id) => ctx.products.find((p) => p.id === id)).filter(Boolean) as Ctx['products'];
  const shown = (preview.length >= 4 ? preview : ctx.products).slice(0, 8);
  const body = (
    <>
      <section className="hero" aria-labelledby="hero-title" data-hero>
        <div className="hero-media">
          <img src="/media/port-1920.webp" srcSet="/media/port-640.webp 640w, /media/port-1200.webp 1200w, /media/port-1920.webp 1920w" sizes="100vw" alt="Illustrative image of a container vessel and cranes at a port in early light" fetchPriority="high" />
          <video muted loop playsInline preload="none" data-video="hero" data-hero-video aria-hidden="true" tabIndex={-1}></video>
        </div>
        <div className="wrap hero-copy">
          <p className="eyebrow">General Trading • Sourcing • Global Commerce</p>
          <h1 id="hero-title"><span className="line"><span>Connecting Markets.</span></span><span className="line"><span>Delivering Possibilities.</span></span></h1>
          <p className="hero-sub">From essential products to industrial requirements, we connect businesses with diverse sourcing, procurement and trading solutions.</p>
          <div className="actions">
            <Button href="/divisions" magnetic>Explore Our Divisions</Button>
            <Button href="/request-a-quote" kind="light">Discuss Your Requirements</Button>
          </div>
        </div>
        <a className="scroll-cue" href="#who"><LuArrowDown aria-hidden /><span>Scroll</span></a>
        <button type="button" className="video-toggle" data-video-toggle aria-pressed="false" aria-label="Pause background video" hidden><LuPause aria-hidden className="i-pause" /><LuPlay aria-hidden className="i-play" /></button>
      </section>

      <section className="section intro" id="who">
        <div className="wrap intro-grid">
          <figure className="intro-figure" data-reveal="mask"><div data-parallax="0.06"><Img name="warehouse" alt="Illustrative image of a warehouse aisle with palletised goods on racking" sizes="(max-width: 900px) 100vw, 55vw" /></div></figure>
          <div className="intro-copy" data-stagger>
            <Label n="01">Who we are</Label>
            <h2>One Trading Partner.<br />Multiple Possibilities.</h2>
            <p>At {brand.shortName}, we bring together diverse product categories and international sourcing capabilities to help businesses find the products they need through a unified trading partner.</p>
            <p>From construction and industrial supplies to consumer essentials, our approach is centred on understanding requirements, coordinating procurement and building lasting commercial relationships.</p>
            <More href="/about">Discover Our Company</More>
          </div>
        </div>
      </section>

      <section className="section divisions-home" aria-labelledby="div-title">
        <div className="wrap">
          <div className="head"><div><Label n="02">Business divisions</Label><h2 id="div-title">Diverse Industries.<br />One Connected Network.</h2></div><p>Seven divisions, one enquiry. Choose a category or send a requirement that spans several.</p></div>
          <ul className="bento">
            {ctx.divisions.map((d) => (
              <li key={d.slug} className={`tile tile-${d.code}`} data-reveal data-preview>
                <a href={`/divisions/${d.slug}`}>
                  <div className="tile-media"><Img name={d.image} alt={d.alt} sizes="(max-width: 800px) 100vw, 50vw" tag={false} /><Video name={`loop-${d.image}`} poster={d.image} /></div>
                  <div className="tile-copy">
                    <span className="tile-n">{d.code}</span>
                    <h3>{d.title}</h3>
                    <p>{d.summary}</p>
                    <p className="tile-more"><span>{d.hover}</span></p>
                    <span className="tile-link">Explore Division <LuArrowRight aria-hidden /></span>
                  </div>
                </a>
              </li>
            ))}
          </ul>
          <p className="illus-note">Division visuals are illustrative images, not company facilities or stock.</p>
        </div>
      </section>

      <section className="section dark global" aria-labelledby="global-title">
        <div className="wrap">
          <div className="head"><div><Label n="03">Global trade</Label><h2 id="global-title">Beyond Borders.<br />Built Around Business.</h2></div><More href="/global-sourcing">Global sourcing &amp; procurement</More></div>
          <TradeMap />
          <ul className="caps">{capabilities.map(([t, d], i) => <li key={t} data-route={i} tabIndex={0} data-reveal><h3>{t}</h3><p>{d}</p></li>)}</ul>
        </div>
      </section>

      <section className="section catalogue-home" aria-labelledby="cat-title">
        <div className="wrap">
          <div className="head"><div><Label n="04">Product catalogue</Label><h2 id="cat-title">Find What Your Business Needs.</h2></div><p>Select items from any category and send them as one quotation request. No prices, no checkout.</p></div>
          <form className="searchbar" action="/products" method="get" role="search">
            <div className="combo" data-predict><input type="search" name="q" placeholder="Search products, e.g. cable, helmet, pump" aria-label="Search the catalogue" autoComplete="off" /></div>
            <button type="submit" className="btn btn-primary"><span>Search</span></button>
          </form>
          <ul className="chips" aria-label="Browse by category">{ctx.divisions.filter((d) => ctx.products.some((p) => p.division === d.slug)).map((d) => <li key={d.slug}><a href={`/products?division=${d.slug}`}>{d.title}</a></li>)}</ul>
          <div className="rail">{shown.map((p) => <ProductCard key={p.id} p={p} division={ctx.divisions.find((d) => d.slug === p.division)} />)}</div>
          <div className="actions"><Button href="/products">Open the full catalogue</Button><Button href="/request-a-quote" kind="line">Send a bulk enquiry</Button></div>
        </div>
      </section>

      <section className="hscroll" aria-labelledby="ind-title" data-hscroll>
        <div className="hscroll-pin">
          <div className="wrap head"><div><Label n="05">Industries we serve</Label><h2 id="ind-title">Supporting Business Across Industries.</h2></div>
            <div className="hs-buttons"><button type="button" data-hs="-1" aria-label="Previous industry"><LuArrowLeft aria-hidden /></button><button type="button" data-hs="1" aria-label="Next industry"><LuArrowRight aria-hidden /></button></div>
          </div>
          <ul className="hs-track" data-track tabIndex={0} aria-label="Industries">
            {industries.map((x, i) => (
              <li key={x.name}><figure><Img name={x.image} alt={`Illustrative image representing ${x.name}`} sizes="(max-width: 800px) 80vw, 460px" tag={false} /></figure><span className="mono">0{i + 1}</span><h3>{x.name}</h3><p>{x.text}</p></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section process" aria-labelledby="proc-title">
        <div className="wrap">
          <div className="head"><div><Label n="06">How we work</Label><h2 id="proc-title">From Requirement to Reality.</h2></div><p>Five steps, each confirmed with you before the next.</p></div>
          <Process />
        </div>
      </section>

      <section className="section why" aria-labelledby="why-title">
        <div className="wrap why-grid">
          <div>
            <Label n="07">Why work with us</Label>
            <h2 id="why-title">More Than Products.<br />A Business Relationship.</h2>
            <ul className="values">{values.map(([t, d]) => <li key={t} data-reveal><h3>{t}</h3><p>{d}</p></li>)}</ul>
          </div>
          <figure className="why-figure" data-reveal="mask"><Img name="meeting" alt="Illustrative image of a requirements meeting table with drawings and product samples inside a warehouse" sizes="(max-width: 900px) 100vw, 45vw" /></figure>
        </div>
      </section>

      <section className="statement" aria-label="Brand statement" data-statement>
        <div className="statement-pin">
          <Video name="journey" poster="road" />
          <div className="statement-text">
            <p data-phrase="0">Different Products.</p>
            <p data-phrase="1">Different Industries.</p>
            <p data-phrase="2">One Connected Purpose.</p>
            <p data-phrase="3" className="final">Making Business Move.</p>
          </div>
          <button type="button" className="video-toggle" data-video-toggle aria-pressed="false" aria-label="Pause background video" hidden><LuPause aria-hidden className="i-pause" /><LuPlay aria-hidden className="i-play" /></button>
        </div>
      </section>

      <section className="section quote" aria-labelledby="quote-title" id="enquire">
        <div className="wrap quote-grid">
          <div className="quote-copy"><Label n="08">Request a quote</Label><h2 id="quote-title">Your Next Requirement<br />Starts Here.</h2>
            <p>Tell us what your business needs. The {brand.shortName} team will connect with you to discuss suitable products, sourcing requirements and commercial opportunities.</p></div>
          <EnquiryForm ctx={ctx} />
        </div>
      </section>
    </>
  );
  return {
    title: 'Sourcing, Procurement & Global Trade',
    description: `${brand.fullName} provides diversified trading, sourcing, procurement, import and export solutions across hardware, building materials, electrical and electronics, safety equipment, furniture, FMCG and industrial machinery.`,
    body, overHero: true, image: 'port',
  };
}
