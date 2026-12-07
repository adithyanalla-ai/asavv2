/**
 * BRAND CONFIGURATION — the single source for the company name.
 * Change it here and rebuild (npm run build). Header, footer, page titles, SEO and Open Graph tags,
 * structured data, forms, confirmations, legal pages, WhatsApp messages and emails all read from this file.
 */
const shortName = 'ASAV';
const suffix = 'General Trading LLC';
const fullName = `${shortName} ${suffix}`;

export const brand = {
  shortName,
  suffix,
  fullName,
  /** Registered name as printed on the company letterhead. */
  legalName: 'ASAV General Trading Co LLC',
  legalNameAr: 'ايه اس ايه في للتجارة العامة شركة الشخص الواحد ذ.م.م',
  whatsappGreeting: `Hello ${shortName}, I would like to discuss a business requirement.`,
} as const;
