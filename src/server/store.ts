/** Small JSON-file store. Swap this module for PostgreSQL or a CRM if volume grows. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { companyDefaults, type Company } from '../content/company';
import { sampleProducts, type Product } from '../content/products';
import { divisions, type Division } from '../content/divisions';

export interface Enquiry {
  reference: string; createdAt: string; status: 'new' | 'in-progress' | 'closed';
  name: string; company: string; email: string; phone: string; country: string; division: string;
  requirements: string; quantity: string; destination: string; info: string;
  items: { id: string; name: string; qty: string }[];
  files: { stored: string; original: string; size: number }[];
  delivery: { email: string; crm: string };
}
export const DATA_DIR = path.resolve(process.env.DATA_DIR || 'data');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const file = (n: string) => path.join(DATA_DIR, `${n}.json`);
function read<T>(n: string, fallback: T): T {
  try { return JSON.parse(fs.readFileSync(file(n), 'utf8')) as T; }
  catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e; // never silently overwrite a damaged file
    return fallback;
  }
}
function write(n: string, value: unknown) {
  const tmp = `${file(n)}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, file(n));
}

export const getCompany = (): Company => ({ ...companyDefaults, ...read<Partial<Company>>('company', {}) });
export const saveCompany = (c: Company) => write('company', c);
export const getProducts = (): Product[] => read('products', sampleProducts);
export const saveProducts = (p: Product[]) => write('products', p);
export type Override = { summary?: string; hover?: string };
export const getOverrides = () => read<Record<string, Override>>('categories', {});
export const saveOverrides = (o: Record<string, Override>) => write('categories', o);
export const getDivisions = (): Division[] => { const o = getOverrides(); return divisions.map((d) => ({ ...d, ...o[d.slug] })); };
export const getEnquiries = () => read<Enquiry[]>('enquiries', []);
export const saveEnquiries = (e: Enquiry[]) => write('enquiries', e);

export function secret(): string {
  if (process.env.APP_SECRET) return process.env.APP_SECRET;
  const f = path.join(DATA_DIR, '.secret');
  try { return fs.readFileSync(f, 'utf8'); } catch {
    const s = crypto.randomBytes(32).toString('hex'); fs.writeFileSync(f, s, { mode: 0o600 }); return s;
  }
}
