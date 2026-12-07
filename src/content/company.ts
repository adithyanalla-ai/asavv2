import { brand } from './brand';

/**
 * Company contact information (the company NAME lives in ./brand.ts). These are the DEFAULTS used on first run.
 * After that, edit them in the admin dashboard (/admin → Company), which writes data/company.json.
 * Anything left in [square brackets] is a placeholder: it is shown highlighted on the site
 * and is never written into structured data.
 */
export const companyDefaults = {
  intro: `${brand.fullName} is a diversified general trading, sourcing, procurement, import and export company.`,
  email: 'info@asavgeneraltradingcollc.com',
  email2: 'manoj@asavgeneraltradingcollc.com',
  phone: '+971 4 236 5081',
  mobile: '+971 50 588 3564',
  whatsapp: '971505883564', // digits only with country code. Empty hides the WhatsApp link.
  address: 'Office No. 204, P.O. Box 1625, Dubai, United Arab Emirates',
  hours: '', // optional; hidden while empty
  trn: '104025249400003', // tax registration number; empty hides it
  licence: '', // trade licence number, optional
  linkedin: '',
  instagram: '',
  facebook: '',
  x: '',
};
export type Company = typeof companyDefaults;
export const isPlaceholder = (v: string) => !v || /^\s*\[.*\]\s*$/.test(v);
