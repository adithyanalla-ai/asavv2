import crypto from 'node:crypto';
import type { IncomingMessage } from 'node:http';
import { secret } from './store';

const key = secret();
export const sign = (v: string) => crypto.createHmac('sha256', key).update(v).digest('base64url');
export const safeEqual = (a: string, b: string) => {
  const x = crypto.createHash('sha256').update(a).digest(), y = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(x, y);
};
export const makeToken = (scope: string, at = Date.now()) => `${at}.${sign(`${scope}.${at}`)}`;
/** returns the token's age in ms, or null when forged */
export function tokenAge(scope: string, token: string): number | null {
  const [at, mac] = String(token).split('.');
  if (!at || !mac || !safeEqual(mac, sign(`${scope}.${at}`))) return null;
  return Date.now() - Number(at);
}

const hits = new Map<string, number[]>();
export function limited(bucket: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const list = (hits.get(bucket) || []).filter((t) => now - t < windowMs);
  list.push(now); hits.set(bucket, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return list.length > max;
}
export function clientIp(req: IncomingMessage) {
  // Only trust the forwarded header when you run behind a proxy that sets it.
  if (process.env.TRUST_PROXY === 'true') {
    const f = String(req.headers['x-forwarded-for'] || '').split(',').pop()!.trim();
    if (f) return f;
  }
  return req.socket.remoteAddress || 'unknown';
}
export async function body(req: IncomingMessage, max: number): Promise<Buffer> {
  const chunks: Buffer[] = []; let size = 0;
  if (Number(req.headers['content-length'] || 0) > max) throw new HttpError(413, 'The upload is too large.');
  for await (const c of req) { size += c.length; if (size > max) throw new HttpError(413, 'The upload is too large.'); chunks.push(c); }
  return Buffer.concat(chunks);
}
export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
export async function formData(req: IncomingMessage, max: number) {
  const type = String(req.headers['content-type'] || '');
  if (!/^(multipart\/form-data|application\/x-www-form-urlencoded)/.test(type)) throw new HttpError(415, 'Unsupported content type.');
  const buf = await body(req, max);
  try { return await new Request('http://local', { method: 'POST', headers: { 'content-type': type }, body: new Uint8Array(buf) }).formData(); }
  catch { throw new HttpError(400, 'The form data could not be read.'); }
}
