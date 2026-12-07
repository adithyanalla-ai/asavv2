import { brand } from '../content/brand';
import React from 'react';
import { LuHammer, LuZap, LuHardHat, LuArmchair, LuShoppingBasket, LuCog, LuShip, LuChevronDown, LuMenu, LuX, LuClipboardList, LuMessageCircle, LuArrowRight } from 'react-icons/lu';
import type { Ctx } from '../lib/ctx';
import { Img, Val, WhatsApp, Button } from './ui';
import { countryList } from './form';

export const divisionIcons: Record<string, React.ComponentType<{ 'aria-hidden'?: boolean }>> = {
  'hardware-building-materials': LuHammer, 'electrical-electronics': LuZap, 'safety-equipment': LuHardHat, 'household-furniture': LuArmchair,
  'fmcg-food-products': LuShoppingBasket, 'machinery-industrial-equipment': LuCog, 'imports-exports': LuShip,
};
const links: [string, string][] = [['Home', '/'], ['About', '/about'], ['Business Divisions', '/divisions'], ['Global Trade', '/global-sourcing'], ['Products', '/products'], ['Contact', '/contact']];

export const Logo = () => (
  <a className="logo" href="/" aria-label={`${brand.fullName}, home`}>
    <svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true">
      <rect width="40" height="40" fill="#102C46" /><path d="M7 29C9 15 20 8 33 9" fill="none" stroke="#C6A46B" strokeWidth="2.4" />
      <path d="M9 33c8-10 15-13 25-13" fill="none" stroke="#2bb3c0" strokeWidth="2.4" /><circle cx="33" cy="9" r="3" fill="#F8F9FB" /><circle cx="8" cy="31" r="3" fill="#F8F9FB" />
    </svg>
    <span className="logo-type"><b>{brand.shortName}</b><small>{brand.suffix}</small></span>
  </a>
);

export function Header({ ctx, overHero }: { ctx: Ctx; overHero?: boolean }) {
  const current = (h: string) => (h === '/' ? ctx.path === '/' : ctx.path.startsWith(h)) ? 'page' : undefined;
  return (
    <header className={`nav${overHero ? ' nav-over' : ''}`} data-nav>
      <div className="nav-bar">
        <Logo />
        <nav aria-label="Primary" className="nav-links">
          <ul>{links.map(([n, h]) => h === '/divisions' ? (
            <li key={h} className="has-mega">
              <button type="button" aria-expanded="false" aria-controls="mega" data-mega-toggle className={current(h) ? 'on' : undefined}>{n}<LuChevronDown aria-hidden /></button>
              <div className="mega" id="mega" data-mega>
                <div className="mega-inner">
                  <div className="mega-intro">
                    <p className="label">Business Divisions</p>
                    <p>Seven connected areas of supply and trade.</p>
                    <a className="more" href="/divisions"><span>View all divisions</span><LuArrowRight aria-hidden /></a>
                    <a className="more" href="/industries"><span>Industries we serve</span><LuArrowRight aria-hidden /></a>
                  </div>
                  <ul className="mega-list">{ctx.divisions.map((d) => { const I = divisionIcons[d.slug]; return (
                    <li key={d.slug}><a href={`/divisions/${d.slug}`}>
                      <img src={`/media/${d.image}-640.webp`} alt="" width="96" height="60" loading="lazy" />
                      <span><I aria-hidden /><b>{d.title}</b></span>
                    </a></li>); })}</ul>
                </div>
              </div>
            </li>
          ) : <li key={h}><a href={h} aria-current={current(h)}>{n}</a></li>)}</ul>
        </nav>
        <a className="btn btn-primary nav-cta" href="/request-a-quote"><span>Request a Quote</span></a>
        <button type="button" className="nav-burger" data-menu-open aria-label="Open menu"><LuMenu aria-hidden /></button>
      </div>
      <dialog className="mobile" data-menu aria-label="Menu">
        <div className="mobile-head"><Logo /><button type="button" data-menu-close aria-label="Close menu"><LuX aria-hidden /></button></div>
        <nav aria-label="Mobile">
          <ul>
            {links.filter(([, h]) => h !== '/divisions').slice(0, 2).map(([n, h]) => <li key={h}><a href={h}>{n}</a></li>)}
            <li><details open={ctx.path.startsWith('/divisions')}><summary>Business Divisions<LuChevronDown aria-hidden /></summary>
              <ul>{ctx.divisions.map((d) => { const I = divisionIcons[d.slug]; return <li key={d.slug}><a href={`/divisions/${d.slug}`}><I aria-hidden />{d.title}</a></li>; })}<li><a href="/divisions">All divisions</a></li></ul>
            </details></li>
            {links.filter(([, h]) => h !== '/divisions').slice(2).map(([n, h]) => <li key={h}><a href={h}>{n}</a></li>)}
            <li><a href="/industries">Industries</a></li>
          </ul>
        </nav>
        <Button href="/request-a-quote">Request a Quote</Button>
        <WhatsApp company={ctx.company} text={brand.whatsappGreeting} />
      </dialog>
    </header>
  );
}

export function Footer({ ctx }: { ctx: Ctx }) {
  const c = ctx.company;
  const social = ([['LinkedIn', c.linkedin], ['Instagram', c.instagram], ['Facebook', c.facebook], ['X', c.x]] as const).filter(([, u]) => /^https:\/\//.test(u));
  return (
    <footer className="footer">
      <div className="wrap">
        <p className="footer-statement">Connecting Products.<br />Connecting Businesses.</p>
        <div className="footer-grid">
          <div><Logo /><p>{c.intro}</p>{c.licence && <p>Registration: {c.licence}</p>}{c.trn && <p>TRN: {c.trn}</p>}</div>
          <nav aria-label="Business divisions"><h2>Divisions</h2><ul>{ctx.divisions.map((d) => <li key={d.slug}><a href={`/divisions/${d.slug}`}>{d.title}</a></li>)}</ul></nav>
          <nav aria-label="Quick links"><h2>Navigate</h2><ul>
            {[['About Us', '/about'], ['Product Catalogue', '/products'], ['Industries We Serve', '/industries'], ['Global Sourcing', '/global-sourcing'], ['Request a Quote', '/request-a-quote'], ['Contact Us', '/contact']].map(([n, h]) => <li key={h}><a href={h}>{n}</a></li>)}
          </ul></nav>
          <div><h2>Contact</h2>
            <dl>
              <div><dt>Email</dt><dd>{[c.email, c.email2].filter(Boolean).map((m) => <a key={m} className="contact-line" href={`mailto:${m}`}>{m}</a>)}</dd></div>
              <div><dt>Phone</dt><dd>{[c.phone, c.mobile].filter(Boolean).map((n) => <a key={n} className="contact-line" href={`tel:${n.replace(/[^\d+]/g, '')}`}>{n}</a>)}</dd></div>
              <div><dt>Registered office</dt><dd><Val v={c.address} /></dd></div>
              {c.hours && <div><dt>Working hours</dt><dd>{c.hours}</dd></div>}
              {c.whatsapp && <div><dt>WhatsApp</dt><dd><a href={`https://wa.me/${c.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer">Message us</a></dd></div>}
              {social.length > 0 && <div><dt>Social</dt><dd>{social.map(([n, u]) => <a key={n} href={u} rel="noopener noreferrer" target="_blank">{n} </a>)}</dd></div>}
            </dl>
          </div>
        </div>
        <div className="footer-base">
          <p>© {new Date().getFullYear()} {brand.legalName} · <span lang="ar" dir="rtl">{brand.legalNameAr}</span></p>
          <ul><li><a href="/privacy-policy">Privacy Policy</a></li><li><a href="/terms">Terms &amp; Conditions</a></li></ul>
        </div>
      </div>
      <p className="footer-mark" aria-hidden="true">{brand.shortName}</p>
    </footer>
  );
}

/** Floating basket, drawer, WhatsApp, toast and shared datalist. */
export function Dock({ ctx }: { ctx: Ctx }) {
  return (
    <>
      <div className="dock">
        <button type="button" className="dock-basket" data-basket-open hidden>
          <LuClipboardList aria-hidden /><span>Enquiry</span><b data-basket-count>0</b>
        </button>
        <WhatsApp company={ctx.company} text={brand.whatsappGreeting} className="dock-wa"><span className="sr">WhatsApp</span></WhatsApp>
        {ctx.path !== '/request-a-quote' && <a className="dock-quote" href="/request-a-quote">Request a Quote</a>}
      </div>
      <dialog className="drawer" data-drawer aria-labelledby="drawer-title">
        <div className="drawer-head"><h2 id="drawer-title">Your enquiry basket</h2><button type="button" data-basket-close aria-label="Close basket"><LuX aria-hidden /></button></div>
        <ul data-basket-list></ul>
        <p className="drawer-empty" data-basket-empty>No products selected yet. <a href="/products">Browse the catalogue</a>.</p>
        <div className="drawer-foot" data-basket-actions>
          <a className="btn btn-primary" href="/request-a-quote"><span>Request one quotation</span><LuArrowRight aria-hidden /></a>
          {ctx.company.whatsapp
            ? <a className="btn btn-line" data-wa-basket={ctx.company.whatsapp.replace(/\D/g, '')} href="#" target="_blank" rel="noopener noreferrer"><span>Continue on WhatsApp</span><LuMessageCircle aria-hidden /></a>
            : <button type="button" className="btn btn-line" data-wa-missing><span>Continue on WhatsApp</span><LuMessageCircle aria-hidden /></button>}
          <button type="button" className="linklike" data-basket-clear>Clear basket</button>
        </div>
      </dialog>
      <div className="toast" role="status" aria-live="polite" data-toast></div>
      <datalist id="countries">{countryList.map((n) => <option key={n} value={n} />)}</datalist>
    </>
  );
}
export { Img };
