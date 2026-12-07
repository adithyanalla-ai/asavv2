import { brand } from '../content/brand';
import React from 'react';
import { LuArrowRight, LuPaperclip } from 'react-icons/lu';
import type { Ctx } from '../lib/ctx';
import { WhatsApp } from './ui';

const regions = new Intl.DisplayNames(['en'], { type: 'region' });
const codes = 'AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG KP MK NO OM PK PW PS PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW'.split(' ');
export const countryList = codes.map((c) => regions.of(c)!).sort((a, b) => a.localeCompare(b));

const dial = ['+971 AE', '+966 SA', '+974 QA', '+968 OM', '+965 KW', '+973 BH', '+91 IN', '+92 PK', '+880 BD', '+94 LK', '+86 CN', '+852 HK', '+65 SG', '+60 MY', '+62 ID', '+66 TH', '+84 VN', '+63 PH', '+81 JP', '+82 KR', '+61 AU', '+64 NZ', '+44 GB', '+353 IE', '+49 DE', '+33 FR', '+39 IT', '+34 ES', '+31 NL', '+32 BE', '+41 CH', '+46 SE', '+48 PL', '+30 GR', '+90 TR', '+7 RU', '+1 US/CA', '+52 MX', '+55 BR', '+54 AR', '+20 EG', '+27 ZA', '+234 NG', '+254 KE', '+255 TZ', '+233 GH', '+251 ET', '+212 MA', '+962 JO', '+961 LB', '+964 IQ'];

const F = ({ id, label, required, hint, children, wide }: { id: string; label: string; required?: boolean; hint?: string; children: React.ReactNode; wide?: boolean }) => (
  <div className={`field${wide ? ' wide' : ''}`}>
    <label htmlFor={id}>{label}{required ? <span aria-hidden="true"> *</span> : <small> optional</small>}</label>
    {children}
    {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
    <p className="err" id={`${id}-err`}></p>
  </div>
);

export function EnquiryForm({ ctx, division = '', placeholder, requirements = '', id = 'enq', compact }: { ctx: Ctx; division?: string; placeholder?: string; requirements?: string; id?: string; compact?: boolean }) {
  const i = (n: string) => `${id}-${n}`;
  return (
    <form className="form" action="/api/enquiry" method="post" encType="multipart/form-data" data-enquiry>
      <div className="form-basket wide" data-form-basket hidden><p className="label">Products in this enquiry</p><ul></ul><button type="button" className="linklike" data-basket-open>Edit quantities</button></div>
      <input type="hidden" name="items" value="[]" />
      <input type="hidden" name="token" value="" />
      <div className="hp" aria-hidden="true"><label>Leave this empty<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></div>

      <F id={i('name')} label="Full Name" required><input id={i('name')} name="name" autoComplete="name" required maxLength={120} /></F>
      <F id={i('company')} label="Company Name" required><input id={i('company')} name="company" autoComplete="organization" required maxLength={160} /></F>
      <F id={i('email')} label="Email Address" required><input id={i('email')} name="email" type="email" autoComplete="email" required maxLength={200} /></F>
      <F id={i('phone')} label="Phone Number" required>
        <div className="phone">
          <select name="dial" aria-label="Country dialling code" defaultValue="">
            <option value="">Code</option>{dial.map((d) => <option key={d} value={d.split(' ')[0]}>{d}</option>)}
          </select>
          <input id={i('phone')} name="phone" type="tel" autoComplete="tel-national" required maxLength={30} pattern="\+?[0-9 \(\)\-]{5,}" />
        </div>
        <p className="hint">If your code is not listed, type the full number starting with +.</p>
      </F>
      <F id={i('country')} label="Country" required><input id={i('country')} name="country" list="countries" autoComplete="country-name" required maxLength={80} /></F>
      <F id={i('division')} label="Business Division" required>
        <select id={i('division')} name="division" required defaultValue={division}>
          <option value="">Select a division</option>
          {ctx.divisions.map((d) => <option key={d.slug} value={d.slug}>{d.title}</option>)}
          <option value="multiple">Several divisions / not sure</option>
        </select>
      </F>
      <F id={i('requirements')} label="Product Requirements" required wide><textarea id={i('requirements')} name="requirements" rows={4} required maxLength={5000} placeholder={placeholder ?? 'Products, specifications and any standards they must meet'} defaultValue={requirements}></textarea></F>
      <F id={i('quantity')} label="Required Quantity"><input id={i('quantity')} name="quantity" maxLength={200} placeholder="e.g. 500 units, 2 containers" /></F>
      <F id={i('destination')} label="Delivery Destination"><input id={i('destination')} name="destination" maxLength={200} placeholder="City, port or site" /></F>
      {!compact && <F id={i('info')} label="Additional Information" wide><textarea id={i('info')} name="info" rows={3} maxLength={5000}></textarea></F>}
      <F id={i('files')} label="Attachment Upload" wide hint={`Up to 3 files, ${process.env.VERCEL ? '4 MB in total' : '8 MB each'}: PDF, Excel, Word, CSV, TXT, JPG, PNG.`}>
        <label className="drop" htmlFor={i('files')}><LuPaperclip aria-hidden /><span data-file-names>Add product lists, specifications or requirement documents</span></label>
        <input id={i('files')} className="file" type="file" name="files" multiple data-max-total={process.env.VERCEL ? 4 * 1024 * 1024 : undefined} accept=".pdf,.xlsx,.xls,.docx,.doc,.csv,.txt,.jpg,.jpeg,.png" aria-describedby={`${i('files')}-hint`} />
      </F>
      <div className="field wide consent">
        <label><input type="checkbox" name="consent" value="yes" required id={i('consent')} /><span>I agree to my details being used to respond to this enquiry, as described in the <a href="/privacy-policy">Privacy Policy</a>.</span></label>
        <p className="err" id={`${i('consent')}-err`}></p>
      </div>
      <div className="form-actions wide">
        <button type="submit" className="btn btn-primary" data-magnetic><span>Submit Business Enquiry</span><LuArrowRight aria-hidden /></button>
        <WhatsApp company={ctx.company} text={brand.whatsappGreeting} />
      </div>
      <p className="form-status wide" role="alert" data-form-status></p>
    </form>
  );
}
