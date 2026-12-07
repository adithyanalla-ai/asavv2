import { brand } from '../content/brand';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import * as store from './store';
import { companyDefaults, type Company } from '../content/company';
import { sign, safeEqual, makeToken, tokenAge, limited, clientIp, formData, HttpError } from './security';

const SESSION = 8 * 3600_000;
const cookie = (req: IncomingMessage) => /(?:^|;\s*)adm=([^;]+)/.exec(req.headers.cookie || '')?.[1] || '';
const authed = (req: IncomingMessage) => { const a = tokenAge(`admin:${process.env.ADMIN_PASSWORD}`, cookie(req)); return a !== null && a < SESSION; };
const csrfFor = (req: IncomingMessage) => sign(`csrf.${cookie(req)}`);

const Page = ({ title, children, nav = true }: { title: string; children: React.ReactNode; nav?: boolean }) => (
  <html lang="en"><head><meta charSet="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><meta name="robots" content="noindex, nofollow" /><title>{`${title} — ${brand.shortName} Admin`}</title><link rel="stylesheet" href="/assets/admin.css" /></head>
    <body>{nav && <nav><b>{brand.shortName} Admin</b><a href="/admin">Enquiries</a><a href="/admin/products">Products</a><a href="/admin/categories">Categories</a><a href="/admin/company">Company</a><a href="/">View site</a><a href="/admin/logout">Sign out</a></nav>}<main><h1>{title}</h1>{children}</main></body></html>
);
function send(res: ServerResponse, node: React.ReactElement, status = 200) {
  res.writeHead(status, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
  res.end('<!doctype html>' + renderToStaticMarkup(node));
}
const redirect = (res: ServerResponse, to: string, headers: Record<string, string> = {}) => { res.writeHead(303, { location: to, 'cache-control': 'no-store', ...headers }); res.end(); };
const csvCell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;

export async function admin(req: IncomingMessage, res: ServerResponse, url: URL) {
  const p = url.pathname;
  if (!process.env.ADMIN_PASSWORD) return send(res, <Page title="Admin disabled" nav={false}><p>Set <code>ADMIN_PASSWORD</code> in the environment to enable the dashboard.</p></Page>, 503);
  const secure = (process.env.SITE_URL || '').startsWith('https:') ? '; Secure' : '';

  if (p === '/admin/login') {
    let error = '';
    if (req.method === 'POST') {
      if (limited(`login:${clientIp(req)}`, 8, 15 * 60_000)) throw new HttpError(429, 'Too many attempts. Try again later.');
      const f = await formData(req, 10_000);
      if (safeEqual(String(f.get('password') || ''), process.env.ADMIN_PASSWORD))
        return redirect(res, '/admin', { 'set-cookie': `adm=${makeToken(`admin:${process.env.ADMIN_PASSWORD}`)}; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=${SESSION / 1000}${secure}` });
      error = 'Incorrect password.';
    }
    return send(res, <Page title="Sign in" nav={false}><form method="post" className="stack"><label>Password<input type="password" name="password" required autoComplete="current-password" autoFocus /></label>{error && <p className="bad">{error}</p>}<button>Sign in</button></form></Page>, error ? 401 : 200);
  }
  if (!authed(req)) return redirect(res, '/admin/login');
  if (p === '/admin/logout') return redirect(res, '/admin/login', { 'set-cookie': `adm=; Path=/admin; Max-Age=0${secure}` });

  const csrf = csrfFor(req);
  const Csrf = () => <input type="hidden" name="csrf" value={csrf} />;
  let form: FormData | null = null;
  if (req.method === 'POST') {
    form = await formData(req, 200_000);
    if (!safeEqual(String(form.get('csrf') || ''), csrf)) throw new HttpError(403, 'Session check failed. Reload and try again.');
  }
  const v = (n: string, max = 2000) => String(form?.get(n) || '').trim().slice(0, max);

  if (p === '/admin') {
    if (form) {
      const status = v('status') as store.Enquiry['status'];
      if (v('action') === 'delete') {
        const all = store.getEnquiries(); const gone = all.find((e) => e.reference === v('reference'));
        gone?.files.forEach((f) => fs.rmSync(path.join(store.UPLOAD_DIR, path.basename(f.stored)), { force: true }));
        store.saveEnquiries(all.filter((e) => e !== gone));
      } else if (['new', 'in-progress', 'closed'].includes(status)) store.saveEnquiries(store.getEnquiries().map((e) => (e.reference === v('reference') ? { ...e, status } : e)));
      return redirect(res, '/admin');
    }
    const list = store.getEnquiries();
    return send(res, <Page title={`Enquiries (${list.length})`}>
      <p><a href="/admin/export.csv">Export CSV</a></p>
      {!list.length && <p>No enquiries yet.</p>}
      {list.map((e) => (
        <details key={e.reference} className="card">
          <summary><b>{e.reference}</b> <span className={`tag ${e.status}`}>{e.status}</span> {e.company} — {e.name} <small>{e.createdAt.slice(0, 16).replace('T', ' ')} UTC</small></summary>
          <dl>{([['Email', e.email], ['Phone', e.phone], ['Country', e.country], ['Division', e.division], ['Quantity', e.quantity], ['Destination', e.destination], ['Requirements', e.requirements], ['Additional', e.info], ['Email delivery', e.delivery.email], ['CRM delivery', e.delivery.crm]] as const).map(([k, val]) => <React.Fragment key={k}><dt>{k}</dt><dd>{val || '—'}</dd></React.Fragment>)}</dl>
          {e.items.length > 0 && <><h3>Products</h3><ul>{e.items.map((i) => <li key={i.id}>{i.name} {i.qty && `— ${i.qty}`}</li>)}</ul></>}
          {e.files.length > 0 && <><h3>Attachments</h3><ul>{e.files.map((f) => <li key={f.stored}><a href={`/admin/files/${f.stored}`}>{f.original}</a> ({Math.ceil(f.size / 1024)} KB)</li>)}</ul></>}
          <form method="post" className="row"><Csrf /><input type="hidden" name="reference" value={e.reference} />
            <label>Status <select name="status" defaultValue={e.status}><option>new</option><option>in-progress</option><option>closed</option></select></label><button>Update</button></form>
          <details><summary>Delete this enquiry</summary><form method="post"><Csrf /><input type="hidden" name="reference" value={e.reference} /><input type="hidden" name="action" value="delete" /><button className="danger">Permanently delete enquiry and files</button></form></details>
        </details>
      ))}
    </Page>);
  }
  if (p === '/admin/export.csv') {
    const cols = ['reference', 'createdAt', 'status', 'name', 'company', 'email', 'phone', 'country', 'division', 'requirements', 'quantity', 'destination', 'info'] as const;
    const rows = store.getEnquiries().map((e) => [...cols.map((c) => csvCell(String(e[c]))), csvCell(e.items.map((i) => `${i.name} ${i.qty}`).join('; '))].join(','));
    res.writeHead(200, { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="enquiries.csv"', 'cache-control': 'no-store' });
    return res.end([[...cols, 'products'].join(','), ...rows].join('\r\n'));
  }
  if (p.startsWith('/admin/files/')) {
    const name = path.basename(p);
    const record = store.getEnquiries().flatMap((e) => e.files).find((f) => f.stored === name);
    if (!record) throw new HttpError(404, 'File not found.');
    res.writeHead(200, { 'content-type': 'application/octet-stream', 'content-disposition': `attachment; filename*=UTF-8''${encodeURIComponent(record.original)}`, 'cache-control': 'no-store' });
    return fs.createReadStream(path.join(store.UPLOAD_DIR, name)).pipe(res);
  }
  if (p === '/admin/products') {
    const products = store.getProducts(); const divs = store.getDivisions();
    if (form) {
      const id = v('id', 60);
      if (v('action') === 'delete') store.saveProducts(products.filter((x) => x.id !== id));
      else {
        const existing = products.find((x) => x.id === id);
        const name = v('name', 120); const division = v('division', 60); const sub = v('sub', 80);
        if (!name || !sub || !divs.some((d) => d.slug === division)) throw new HttpError(422, 'Name, division and subcategory are required.');
        const image = v('image', 80);
        if (!/^[a-z0-9-]+$/.test(image)) throw new HttpError(422, 'Image must be a media name such as prod-helmet.');
        const next = {
          id: existing?.id ?? `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'item'}-${Date.now().toString(36)}`,
          name, division, sub, summary: v('summary', 300), image,
          specs: v('specs').split('\n').map((l) => l.split(':')).filter((a) => a[0]?.trim()).map((a) => [a[0].trim(), a.slice(1).join(':').trim() || 'State in enquiry'] as [string, string]),
          sample: v('sample') === 'on', published: v('published') === 'on',
        };
        store.saveProducts(existing ? products.map((x) => (x.id === existing.id ? next : x)) : [...products, next]);
      }
      return redirect(res, '/admin/products');
    }
    const Editor = ({ x }: { x?: (typeof products)[number] }) => (
      <form method="post" className="grid"><Csrf /><input type="hidden" name="id" value={x?.id ?? ''} />
        <label>Name<input name="name" defaultValue={x?.name} required /></label>
        <label>Division<select name="division" defaultValue={x?.division}>{divs.map((d) => <option key={d.slug} value={d.slug}>{d.title}</option>)}</select></label>
        <label>Subcategory<input name="sub" defaultValue={x?.sub} required /></label>
        <label>Image name<input name="image" defaultValue={x?.image ?? 'prod-fasteners'} required /></label>
        <label className="wide">Summary<input name="summary" defaultValue={x?.summary} /></label>
        <label className="wide">Specifications (one per line, “Label: value”)<textarea name="specs" rows={4} defaultValue={x?.specs.map((s) => s.join(': ')).join('\n')} /></label>
        <label className="check"><input type="checkbox" name="published" defaultChecked={x ? x.published : true} /> Published</label>
        <label className="check"><input type="checkbox" name="sample" defaultChecked={x?.sample ?? false} /> Sample listing</label>
        <button>{x ? 'Save' : 'Add product'}</button>
      </form>
    );
    return send(res, <Page title={`Products (${products.length})`}>
      <details className="card"><summary><b>+ Add a product</b></summary><Editor /></details>
      {products.map((x) => <details key={x.id} className="card"><summary>{x.name} <small>{x.sub}</small> {x.sample && <span className="tag">sample</span>} {!x.published && <span className="tag">hidden</span>}</summary><Editor x={x} />
        <details><summary>Delete product</summary><form method="post"><Csrf /><input type="hidden" name="id" value={x.id} /><input type="hidden" name="action" value="delete" /><button className="danger">Delete “{x.name}”</button></form></details></details>)}
    </Page>);
  }
  if (p === '/admin/categories') {
    const divs = store.getDivisions();
    if (form) {
      store.saveOverrides(Object.fromEntries(divs.map((d) => [d.slug, { summary: v(`${d.slug}.summary`, 300) || d.summary, hover: v(`${d.slug}.hover`, 300) || d.hover }])));
      return redirect(res, '/admin/categories');
    }
    return send(res, <Page title="Category information"><p>Edit the short texts used on cards and menus. Long-form page copy is in <code>src/content/divisions.ts</code>.</p>
      <form method="post" className="stack"><Csrf />{divs.map((d) => <fieldset key={d.slug}><legend>{d.title}</legend><label>Summary<input name={`${d.slug}.summary`} defaultValue={d.summary} /></label><label>Hover detail<input name={`${d.slug}.hover`} defaultValue={d.hover} /></label></fieldset>)}<button>Save categories</button></form></Page>);
  }
  if (p === '/admin/company') {
    const keys = Object.keys(companyDefaults) as (keyof Company)[];
    if (form) {
      const next = Object.fromEntries(keys.map((k) => [k, v(k, 400)])) as Company;
      next.whatsapp = next.whatsapp.replace(/\D/g, '');
      for (const k of ['linkedin', 'instagram', 'facebook', 'x'] as const) if (next[k] && !next[k].startsWith('https://')) next[k] = '';
      store.saveCompany(next);
      return redirect(res, '/admin/company');
    }
    const c = store.getCompany();
    return send(res, <Page title="Company information"><p>Values in [brackets] show as highlighted placeholders on the website. Social links must start with https://. The company name is set in src/content/brand.ts.</p>
      <form method="post" className="stack"><Csrf />{keys.map((k) => <label key={k}>{k}<input name={k} defaultValue={c[k]} /></label>)}<button>Save company details</button></form></Page>);
  }
  throw new HttpError(404, 'Not found.');
}
