import type { Company } from '../content/company';
import type { Product } from '../content/products';
import type { Division } from '../content/divisions';

export interface Ctx {
  company: Company;
  products: Product[];     // published only
  divisions: Division[];   // with admin summary overrides applied
  siteUrl: string;
  indexable: boolean;
  path: string;
  query: URLSearchParams;
}
export interface PageDef {
  title: string; description: string; body: React.ReactNode;
  overHero?: boolean; crumbs?: [string, string][]; schema?: object[]; image?: string; noindex?: boolean; status?: number;
}
export const waLink = (c: Company, text: string) => (c.whatsapp ? `https://wa.me/${c.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(text)}` : '');
