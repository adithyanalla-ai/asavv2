import { companyDefaults } from '../content/company';
import { brand } from '../content/brand';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { IncomingMessage } from 'node:http';
import { getDivisions, getEnquiries, saveEnquiries, getProducts, UPLOAD_DIR, type Enquiry } from './store';
import { formData, tokenAge, limited, clientIp, HttpError } from './security';

const MAX_FILE = 8 * 1024 * 1024;
// Vercel rejects request bodies over 4.5 MB
const MAX_TOTAL = process.env.VERCEL ? 4 * 1024 * 1024 : 3 * MAX_FILE;
const hasEmail = () => !!(process.env.RESEND_API_KEY && process.env.ENQUIRY_FROM);
const zip = [0x50, 0x4b, 0x03, 0x04], ole = [0xd0, 0xcf, 0x11, 0xe0];
const magic: Record<string, number[] | 'text'> = {
  '.pdf': [0x25, 0x50, 0x44, 0x46], '.png': [0x89, 0x50, 0x4e, 0x47], '.jpg': [0xff, 0xd8, 0xff], '.jpeg': [0xff, 0xd8, 0xff],
  '.xlsx': zip, '.docx': zip, '.xls': ole, '.doc': ole, '.csv': 'text', '.txt': 'text',
};
const validContent = (ext: string, b: Buffer) => {
  const m = magic[ext];
  if (m === 'text') return !b.subarray(0, 4096).includes(0);
  return !!m && m.every((v, i) => b[i] === v);
};
const clean = (v: unknown, max: number) => (typeof v === 'string' ? v : '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);

export class FieldError extends HttpError { constructor(public fields: Record<string, string>) { super(422, 'Please correct the highlighted fields.'); } }

export async function acceptEnquiry(req: IncomingMessage): Promise<{ reference: string; spam?: boolean }> {
  const ip = clientIp(req);
  if (limited(`enq:${ip}`, Number(process.env.RATE_LIMIT || 6), 10 * 60_000)) throw new HttpError(429, 'Too many submissions. Please try again in a few minutes.');
  const origin = req.headers.origin;
  if (origin && new URL(origin).host !== req.headers.host && origin !== process.env.SITE_URL) throw new HttpError(403, 'Submissions must come from this website.');
  const form = await formData(req, MAX_TOTAL + 200_000);
  const f = (n: string, max = 200) => clean(form.get(n), max);

  // spam protection: honeypot + signed, time-bound token
  if (f('website')) return { reference: 'ENQ-RECEIVED', spam: true };
  const age = tokenAge('form', f('token'));
  if (age === null || age > 6 * 3600_000) throw Object.assign(new HttpError(400, 'The form expired. Please submit again.'), { retryToken: true });
  if (age < Number(process.env.MIN_FILL_MS || 3000)) throw new HttpError(400, 'That was very quick. Please check your details and submit again.');

  // Nothing can be kept on Vercel, so never report success unless the enquiry can be delivered.
  if (process.env.VERCEL && !hasEmail() && !process.env.CRM_WEBHOOK_URL) throw new HttpError(503, 'Online enquiries are not switched on yet, so your request was not sent.');

  let items: Enquiry['items'] = [];
  try {
    const raw = JSON.parse(f('items', 20_000) || '[]');
    const catalogue = new Map(getProducts().map((p) => [p.id, p.name]));
    items = (Array.isArray(raw) ? raw : []).slice(0, 100)
      .filter((i) => catalogue.has(i?.id)).map((i) => ({ id: i.id, name: catalogue.get(i.id)!, qty: clean(i.qty, 40) }));
  } catch { /* ignore a malformed basket */ }

  const data = {
    name: f('name', 120), company: f('company', 160), email: f('email'), phone: f('phone', 30), country: f('country', 80),
    division: f('division', 60), requirements: f('requirements', 5000), quantity: f('quantity'), destination: f('destination'), info: f('info', 5000),
  };
  const errors: Record<string, string> = {};
  for (const k of ['name', 'company', 'email', 'phone', 'country', 'division'] as const) if (!data[k]) errors[k] = 'This field is required.';
  if (data.email && !/^[^\s@<>(),;]+@[^\s@<>(),;]+\.[^\s@<>(),;]{2,}$/.test(data.email)) errors.email = 'Enter a valid email address.';
  if (data.phone && !/^\+?[0-9 ()\-]{5,}$/.test(data.phone)) errors.phone = 'Enter a valid phone number.';
  if (data.division && data.division !== 'multiple' && !getDivisions().some((d) => d.slug === data.division)) errors.division = 'Select a division.';
  if (!data.requirements && !items.length) errors.requirements = 'Describe what you need, or add products to your basket.';
  if (f('consent') !== 'yes') errors.consent = 'Please confirm to continue.';

  const uploads = (form.getAll('files') as unknown as (File | string)[]).filter((x): x is File => typeof x !== 'string' && x.size > 0);
  const accepted: { buf: Buffer; ext: string; original: string }[] = [];
  if (uploads.length > 3) errors.files = 'Attach up to 3 files.';
  for (const u of uploads.slice(0, 3)) {
    const ext = path.extname(u.name).toLowerCase();
    const buf = Buffer.from(await u.arrayBuffer());
    if (buf.length > MAX_FILE) errors.files = 'Each file must be 8 MB or smaller.';
    else if (!validContent(ext, buf)) errors.files = `“${clean(u.name, 80)}” is not an accepted file type.`;
    else accepted.push({ buf, ext, original: clean(path.basename(u.name), 120).replace(/["\r\n\\]/g, '_') });
  }
  if (accepted.reduce((n, a) => n + a.buf.length, 0) > MAX_TOTAL) errors.files = 'Attachments are too large in total.';
  if (process.env.VERCEL && accepted.length && !hasEmail()) errors.files = 'Attachments cannot be received yet. Please remove them and submit again.';
  if (Object.keys(errors).length) throw new FieldError(errors);

  if (data.phone && !data.phone.startsWith('+') && /^\+\d{1,4}$/.test(f('dial', 6))) data.phone = `${f('dial', 6)} ${data.phone}`;
  const reference = `ENQ-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const files = accepted.map((a) => {
    const stored = `${reference}-${crypto.randomBytes(8).toString('hex')}${a.ext}`;
    fs.writeFileSync(path.join(UPLOAD_DIR, stored), a.buf, { mode: 0o600 });
    return { stored, original: a.original, size: a.buf.length };
  });
  const enquiry: Enquiry = { reference, createdAt: new Date().toISOString(), status: 'new', ...data, items, files, delivery: { email: 'not configured', crm: 'not configured' } };
  saveEnquiries([enquiry, ...getEnquiries()]); // saved before any external call so nothing is lost
  if (!process.env.VERCEL) void route(enquiry);
  else {
    // A function stops after it replies, so deliver first and report a failure honestly.
    const sent = await route(enquiry, accepted.map((a) => ({ filename: a.original, content: a.buf.toString('base64') })));
    const delivered = accepted.length ? sent.email === 'sent' : sent.email === 'sent' || sent.crm === 'sent';
    if (!delivered) throw new HttpError(502, 'Your enquiry could not be delivered. Please try again shortly.');
  }
  return { reference };
}

/** Optional routing to email (Resend HTTP API) and CRM (webhook). */
async function route(e: Enquiry, attachments: { filename: string; content: string }[] = []) {
  const lines = [
    `Reference: ${e.reference}`, `Name: ${e.name}`, `Company: ${e.company}`, `Email: ${e.email}`, `Phone: ${e.phone}`, `Country: ${e.country}`,
    `Division: ${e.division}`, `Quantity: ${e.quantity}`, `Destination: ${e.destination}`, '', 'Requirements:', e.requirements, '', 'Additional information:', e.info,
    '', 'Products:', ...e.items.map((i) => `- ${i.name} ${i.qty}`), '', `Attachments: ${e.files.length}${attachments.length ? ' (attached)' : ' (download from /admin)'}`,
  ];
  const send = async (url: string, headers: Record<string, string>, payload: unknown) => {
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(payload), signal: AbortSignal.timeout(10_000) });
      return r.ok ? 'sent' : `failed (${r.status})`;
    } catch { return 'failed (network)'; }
  };
  const { RESEND_API_KEY, ENQUIRY_TO, ENQUIRY_FROM, CRM_WEBHOOK_URL, CRM_WEBHOOK_SECRET } = process.env;
  const delivery = { ...e.delivery };
  if (RESEND_API_KEY && ENQUIRY_FROM)
    delivery.email = await send('https://api.resend.com/emails', { authorization: `Bearer ${RESEND_API_KEY}` },
      { from: ENQUIRY_FROM, to: (ENQUIRY_TO || `${companyDefaults.email},${companyDefaults.email2}`).split(',').map((a) => a.trim()), reply_to: e.email, subject: `${brand.shortName} website enquiry ${e.reference} — ${e.company}`.replace(/[\r\n]/g, ' '), text: lines.join('\n'), ...(attachments.length ? { attachments } : {}) });
  if (CRM_WEBHOOK_URL)
    delivery.crm = await send(CRM_WEBHOOK_URL, CRM_WEBHOOK_SECRET ? { 'x-webhook-secret': CRM_WEBHOOK_SECRET } : {}, e);
  saveEnquiries(getEnquiries().map((x) => (x.reference === e.reference ? { ...x, delivery } : x)));
  if (delivery.email.startsWith('failed') || delivery.crm.startsWith('failed')) console.error(`[enquiry ${e.reference}] delivery`, delivery);
  return delivery;
}
