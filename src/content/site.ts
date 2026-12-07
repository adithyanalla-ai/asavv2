export const industries = [
  { name: 'Construction & Infrastructure', image: 'construction', text: 'Materials, tools, electrical items and safety supplies coordinated around project stages.' },
  { name: 'Manufacturing', image: 'machinery', text: 'Equipment, components, consumables and protective supplies that keep lines running.' },
  { name: 'Retail & Wholesale', image: 'retail', text: 'Consumer goods, homeware and general merchandise for resale.' },
  { name: 'Commercial Establishments', image: 'meeting', text: 'Furnishings, lighting and everyday supplies for offices and business premises.' },
  { name: 'Hospitality', image: 'hospitality', text: 'Furniture, food, beverages and consumables for hotels, restaurants and catering.' },
  { name: 'Industrial Operations', image: 'hardware', text: 'Maintenance, repair and operating supplies drawn from several categories.' },
  { name: 'FMCG Distribution', image: 'fmcg', text: 'Packaged food, beverages and consumer lines in distribution quantities.' },
  { name: 'Corporate Procurement', image: 'desk', text: 'Consolidated requests for teams that prefer one conversation to many.' },
];

export const capabilities = [
  ['International Product Sourcing', 'We start from your specification and look for suitable products and suppliers beyond a single catalogue.'],
  ['Procurement Coordination', 'Quotations, samples, terms and follow-up held together in one thread.'],
  ['Import & Export Operations', 'Documentation and freight responsibilities agreed before goods move.'],
  ['Commercial Supply & Distribution', 'Supply arranged to business destinations in the quantities you need.'],
] as const;

export const process = [
  { title: 'Understand Your Requirement', text: 'Tell us the product, quantity, destination and anything it must comply with.', image: 'desk' },
  { title: 'Identify Suitable Products', text: 'We shortlist options against your specification and raise open questions early.', image: 'electrical' },
  { title: 'Coordinate Sourcing & Quotation', text: 'We gather offers and set out specification, terms and lead time as stated by the source.', image: 'meeting' },
  { title: 'Confirm Order Requirements', text: 'You approve the products, quantities, documents and responsibilities in writing.', image: 'warehouse' },
  { title: 'Coordinate Supply & Delivery', text: 'We follow the order through dispatch and keep you informed of changes.', image: 'road' },
];

export const values = [
  ['Diverse Product Portfolio', 'Six product categories and trade services under one enquiry.'],
  ['Requirement-Based Sourcing', 'We work from your need, not from what happens to be in stock.'],
  ['Professional Procurement Coordination', 'Specifications, offers and approvals kept in order.'],
  ['Business-Focused Communication', 'Clear answers, including when the answer is that we cannot supply.'],
  ['International Trade Capabilities', 'Import and export requirements considered from the start.'],
  ['Relationship-Oriented Service', 'We record what you approved so the next order is easier.'],
] as const;
