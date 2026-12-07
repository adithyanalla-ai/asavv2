/**
 * Defaults for running on Vercel. Must be the first import in index.ts, because other modules
 * read these values as they load. Does nothing on a normal server.
 *
 * Vercel has no permanent disk, so on Vercel:
 *  - enquiries are only accepted when email (Resend) or a CRM webhook is configured;
 *  - the admin dashboard is switched off (edit src/content/ and push instead).
 */
import crypto from 'node:crypto';

export const onVercel = !!process.env.VERCEL;

if (onVercel) {
  const e = process.env;
  e.DATA_DIR = '/tmp/data';
  e.TRUST_PROXY = 'true';
  delete e.ADMIN_PASSWORD;
  if (!e.SITE_URL && e.VERCEL_PROJECT_PRODUCTION_URL) e.SITE_URL = `https://${e.VERCEL_PROJECT_PRODUCTION_URL}`;
  // Every function instance must sign form tokens with the same key.
  e.APP_SECRET ||= crypto.createHash('sha256').update(`form:${e.RESEND_API_KEY || e.CRM_WEBHOOK_URL || e.VERCEL_DEPLOYMENT_ID || 'vercel'}`).digest('hex');
}
