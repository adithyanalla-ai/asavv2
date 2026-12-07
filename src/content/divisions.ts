export type Layout = 'ledger' | 'specimen' | 'columns' | 'gallery' | 'aisle' | 'engineering' | 'voyage';
export interface Division {
  slug: string; code: string; title: string; short: string; image: string; alt: string; layout: Layout;
  summary: string; hover: string;
  headline: string; intro: string[];
  subs: { name: string; text: string }[];
  industries: string[];
  brief: [string, string][];
  sourcingTitle: string; sourcing: string[];
  faqs: [string, string][];
  cta: string; placeholder: string; related: string[];
  metaTitle: string; metaDescription: string;
}

export const divisions: Division[] = [
  {
    slug: 'hardware-building-materials', code: '01', title: 'Hardware & Building Materials', short: 'Hardware', image: 'hardware', layout: 'ledger',
    alt: 'Illustrative image of steel pipes, reinforcement bar, masonry blocks, bagged material, spanners and fasteners',
    summary: 'Construction materials, tools, fasteners and fittings for building and maintenance work.',
    hover: 'From reinforcement and pipe to a single grade of fastener, listed and quoted against your schedule.',
    headline: 'The materials a site runs on.',
    intro: [
      'Building work depends on hundreds of small items arriving as reliably as the large ones. We take requirements for construction materials, hardware, tools and fittings and coordinate them as one enquiry.',
      'Send a bill of quantities, a tool list or a single part number. We work from what you have and ask about what is missing.',
    ],
    subs: [
      { name: 'Construction materials', text: 'Bagged materials, masonry, reinforcement, sheet and structural supplies.' },
      { name: 'Hand tools', text: 'Spanners, striking, cutting and measuring tools for trade use.' },
      { name: 'Power tools', text: 'Drilling, fixing, cutting and grinding equipment with consumables.' },
      { name: 'Fasteners', text: 'Bolts, nuts, washers, anchors and screws by grade and finish.' },
      { name: 'Pipes & fittings', text: 'Pipe, couplings, valves and plumbing accessories.' },
    ],
    industries: ['Construction & Infrastructure', 'Industrial Operations', 'Retail & Wholesale'],
    brief: [
      ['Material and grade', 'e.g. steel grade, finish or coating'], ['Dimensions', 'Size, length, thread or pressure rating'],
      ['Standard', 'Any standard your project specifies'], ['Quantity & phasing', 'Total volume and delivery stages'], ['Site details', 'Destination and access constraints'],
    ],
    sourcingTitle: 'Quoting against a schedule, not a shelf',
    sourcing: [
      'Project requirements rarely match a standard price list. We break your schedule into supply groups, identify suitable sources for each and note any substitutions for your approval before quoting.',
      'Where a specification cannot be matched, we say so and propose the closest alternative with its differences set out.',
    ],
    faqs: [
      ['Can I send a bill of quantities?', 'Yes. Attach it to the enquiry form as a spreadsheet or PDF. Include any approved-brand or standard requirements.'],
      ['Do you quote small quantities?', 'Send the requirement and quantity. Whether it can be supplied depends on the item and source, and we will confirm either way.'],
      ['Can you propose alternatives to a named brand?', 'We can propose alternatives where your project allows. Nothing is substituted without your written approval.'],
      ['What information speeds up a quotation?', 'Grade, dimensions, standard, quantity and delivery destination.'],
    ],
    cta: 'Request Hardware Supplies', placeholder: 'e.g. M12 galvanised anchor bolts, 2,000 pcs; 20 mm reinforcement bar, 15 t',
    related: ['safety-equipment', 'electrical-electronics', 'machinery-industrial-equipment'],
    metaTitle: 'Hardware and Building Materials Suppliers', metaDescription: 'Request quotations for construction materials, hand and power tools, fasteners, pipes and fittings. Send a bill of quantities or a single item.',
  },
  {
    slug: 'electrical-electronics', code: '02', title: 'Electrical & Electronics', short: 'Electrical', image: 'electrical', layout: 'specimen',
    alt: 'Illustrative image of circuit breakers on a rail with cable drums, coiled conductors, lamps and a switch plate',
    summary: 'Cables, lighting, switchgear, accessories and electronic products.',
    hover: 'Matched by rating, size and standard, so what arrives fits the installation.',
    headline: 'Specified to the ampere.',
    intro: [
      'Electrical supply leaves little room for approximation. A cable size, breaking capacity or ingress rating that is nearly right is wrong.',
      'We gather the ratings that matter before we look for products, then coordinate cables, protection devices, lighting and accessories against them.',
    ],
    subs: [
      { name: 'Cables & conductors', text: 'Power, control and data cable by cross-section and insulation.' },
      { name: 'Circuit protection', text: 'Breakers, isolators, fuses and distribution components.' },
      { name: 'Lighting', text: 'Indoor, outdoor, industrial and commercial luminaires and lamps.' },
      { name: 'Switches & accessories', text: 'Wiring devices, enclosures, glands and connectors.' },
      { name: 'Electronic products', text: 'Control modules, sensors and electronic equipment.' },
    ],
    industries: ['Construction & Infrastructure', 'Manufacturing', 'Commercial Establishments'],
    brief: [
      ['Voltage & current', 'System voltage and rated current'], ['Cable data', 'Cores, cross-section, insulation, length'], ['Protection rating', 'IP rating and breaking capacity'],
      ['Compliance', 'Standards or approvals your market requires'], ['Compatibility', 'Existing panel or system make'],
    ],
    sourcingTitle: 'Ratings first, product second',
    sourcing: [
      'We confirm technical parameters with you, then request offers that state them. Datasheets accompany the options we put forward where the manufacturer provides them.',
      'Approval and certification requirements differ by destination. Tell us which apply, and we will check each offered item against them before you decide.',
    ],
    faqs: [
      ['Will I receive datasheets?', 'We share manufacturer datasheets where they are available for the offered item.'],
      ['Can you match an existing installation?', 'Send the make, model or a photograph of the label. We will look for the same item or a compatible one.'],
      ['How should I list cable requirements?', 'Number of cores, cross-section, insulation type, voltage grade and total length, with preferred drum lengths.'],
      ['Do you confirm product certifications?', 'Only against documents supplied for the specific item. Tell us which approvals you need.'],
    ],
    cta: 'Enquire About Electrical Products', placeholder: 'e.g. 4-core 16 mm² armoured copper cable, 500 m; 32 A MCBs, 60 pcs',
    related: ['hardware-building-materials', 'machinery-industrial-equipment', 'safety-equipment'],
    metaTitle: 'Electrical Equipment Suppliers', metaDescription: 'Source cables, circuit protection, lighting, switches and electronic products by technical rating. Request a consolidated quotation.',
  },
  {
    slug: 'safety-equipment', code: '03', title: 'Safety Equipment', short: 'Safety', image: 'safety', layout: 'columns',
    alt: 'Illustrative image of safety helmets, boots, gloves, goggles, ear defenders and folded high-visibility clothing',
    summary: 'Personal protective equipment and workplace safety supplies.',
    hover: 'Head to foot protection, sized and listed for the whole crew.',
    headline: 'Protection, issued properly.',
    intro: [
      'Safety supply is about people: the right protection for the task, in sizes that fit, available when a new starter arrives.',
      'We coordinate protective equipment and site safety items against your risk requirements and headcount.',
    ],
    subs: [
      { name: 'Head & face', text: 'Helmets, visors, eyewear and hearing protection.' },
      { name: 'Hand protection', text: 'Task-specific gloves for handling, cutting, heat and chemicals.' },
      { name: 'Footwear', text: 'Safety boots and shoes by protection class and size.' },
      { name: 'Protective clothing', text: 'High-visibility garments, coveralls and weather protection.' },
      { name: 'Site safety', text: 'Signage, barriers, first-aid and fall-protection items.' },
    ],
    industries: ['Construction & Infrastructure', 'Manufacturing', 'Industrial Operations', 'Hospitality'],
    brief: [
      ['Hazard', 'What the equipment protects against'], ['Required standard', 'The standard your safety policy names'], ['Size breakdown', 'Quantity per size'],
      ['Branding', 'Colour coding or logo printing'], ['Reorder pattern', 'One-off issue or recurring supply'],
    ],
    sourcingTitle: 'Documentation travels with the product',
    sourcing: [
      'Protective equipment should be selected against a named standard. Tell us yours; we request supporting documentation from the source for each item offered.',
      'We do not assess your workplace risks. Your safety officer or competent person should confirm that the selected equipment is suitable for the task.',
    ],
    faqs: [
      ['Can you supply mixed sizes in one order?', 'Yes, list the quantity required per size. Availability is confirmed in the quotation.'],
      ['Are the products certified?', 'Certification varies by item. State the standard you require and we will only put forward items with documentation for it.'],
      ['Can garments carry our logo?', 'Ask in your enquiry and attach the artwork. Feasibility and minimum quantities depend on the source.'],
      ['Can we set up repeat supply?', 'Tell us your expected issue rate and we can discuss a recurring arrangement.'],
    ],
    cta: 'Request Safety Equipment', placeholder: 'e.g. White helmets x 80; cut-resistant gloves size 9 x 300 pairs',
    related: ['hardware-building-materials', 'machinery-industrial-equipment', 'electrical-electronics'],
    metaTitle: 'Industrial Safety Equipment Suppliers', metaDescription: 'Helmets, gloves, safety footwear, protective clothing and site safety supplies, quoted by size and required standard.',
  },
  {
    slug: 'household-furniture', code: '04', title: 'Household & Furniture', short: 'Furniture', image: 'household', layout: 'gallery',
    alt: 'Illustrative image of a styled living space with a sofa, accent chair, side table, floor lamp and plant',
    summary: 'Residential and commercial furniture, office furnishings and household essentials.',
    hover: 'Furnish one room or an entire floor with a consistent finish.',
    headline: 'Rooms, furnished with intent.',
    intro: [
      'Whether it is an office floor, staff accommodation or a retail range, furniture buying is a question of consistency: the same finish, the same quality, across every unit.',
      'We coordinate furniture, furnishings and household goods against your layouts, finishes and budget direction.',
    ],
    subs: [
      { name: 'Residential furniture', text: 'Seating, tables, beds and storage for homes and accommodation.' },
      { name: 'Office furnishings', text: 'Desks, task seating, meeting and reception furniture.' },
      { name: 'Commercial furniture', text: 'Pieces for hospitality, retail and public interiors.' },
      { name: 'Household essentials', text: 'Kitchenware, homeware and everyday items.' },
      { name: 'Home accessories', text: 'Lighting, décor and soft furnishings.' },
    ],
    industries: ['Hospitality', 'Commercial Establishments', 'Corporate Procurement', 'Retail & Wholesale'],
    brief: [
      ['Room schedule', 'Items and quantities per room type'], ['Dimensions', 'Maximum sizes and layout drawings'], ['Finish', 'Materials, colours and fabric references'],
      ['Use level', 'Domestic or heavy commercial use'], ['Delivery form', 'Assembled or flat-packed'],
    ],
    sourcingTitle: 'Samples and finishes before volume',
    sourcing: [
      'For furniture, a photograph is not enough. Where the source allows, we arrange finish references or samples for approval before a volume order is confirmed.',
      'We record the approved dimensions, materials and colours in the order requirements so repeat orders can match.',
    ],
    faqs: [
      ['Can you work from an interior designer’s schedule?', 'Yes. Attach the schedule and drawings and tell us which items must match exactly.'],
      ['Are samples available?', 'It depends on the item and source. Ask in your enquiry and we will confirm.'],
      ['Do you handle assembly?', 'State whether you need assembly at destination; we will confirm what can be coordinated.'],
      ['Can you supply single pieces?', 'Our focus is business requirements. Send the details and we will advise.'],
    ],
    cta: 'Discuss Furnishing Requirements', placeholder: 'e.g. Task chairs x 40, 1600 mm desks x 40, reception seating x 6',
    related: ['fmcg-food-products', 'electrical-electronics', 'imports-exports'],
    metaTitle: 'Commercial Furniture and Household Goods Supplier', metaDescription: 'Residential, office and commercial furniture with household essentials, sourced against your room schedule and finishes.',
  },
  {
    slug: 'fmcg-food-products', code: '05', title: 'FMCG & Food Products', short: 'FMCG', image: 'fmcg', layout: 'aisle',
    alt: 'Illustrative image of distribution shelving with packaged goods, bottles, cans, sacks and cartons',
    summary: 'Packaged food, beverages, grocery and fast-moving consumer goods.',
    hover: 'Shelf life, labelling and pack format confirmed before anything moves.',
    headline: 'Stock that keeps moving.',
    intro: [
      'Consumer goods are bought on rhythm. Pack format, shelf life and labelling matter as much as the product itself.',
      'We coordinate packaged food, beverages and consumer goods for distributors, retailers and institutional buyers.',
    ],
    subs: [
      { name: 'Packaged food', text: 'Dry goods, staples, canned and jarred products.' },
      { name: 'Beverages', text: 'Water, juices, soft drinks and hot-beverage supplies.' },
      { name: 'Grocery products', text: 'Everyday grocery lines for retail and catering.' },
      { name: 'Personal & home care', text: 'Toiletries, cleaning and household consumables.' },
    ],
    industries: ['FMCG Distribution', 'Retail & Wholesale', 'Hospitality'],
    brief: [
      ['Product & pack size', 'Unit weight or volume and units per case'], ['Shelf life', 'Minimum remaining life on arrival'], ['Labelling', 'Languages and mandatory label content'],
      ['Destination rules', 'Import registrations or permits that apply'], ['Storage', 'Ambient or temperature-controlled'],
    ],
    sourcingTitle: 'Dates, labels and permits first',
    sourcing: [
      'Food imports are regulated by destination. Before quoting we ask about labelling, remaining shelf life and any registration or permit requirements.',
      'The importer of record is normally responsible for local approvals. We will clarify responsibilities in writing for each order.',
    ],
    faqs: [
      ['Do you supply private-label goods?', 'Ask in your enquiry. Availability and minimum quantities depend on the manufacturer.'],
      ['How is shelf life handled?', 'Tell us the minimum remaining shelf life you accept; it is recorded in the order requirements.'],
      ['Can you ship temperature-controlled goods?', 'State the temperature range. We will confirm whether it can be coordinated for your lane.'],
      ['Can I mix products in a container?', 'Mixed loads are often possible, subject to the sources and product compatibility.'],
    ],
    cta: 'Discuss FMCG Requirements', placeholder: 'e.g. 5 kg basmati rice, 1,000 bags; 330 ml sparkling water, 2 containers',
    related: ['household-furniture', 'imports-exports', 'safety-equipment'],
    metaTitle: 'FMCG and Food Product Suppliers', metaDescription: 'Packaged food, beverages, grocery and consumer goods for distributors, retailers and hospitality buyers. Request a bulk quotation.',
  },
  {
    slug: 'machinery-industrial-equipment', code: '06', title: 'Machinery & Industrial Equipment', short: 'Machinery', image: 'machinery', layout: 'engineering',
    alt: 'Illustrative image of an electric motor, machine enclosure, conveyor, process tank and pipework in a plant hall',
    summary: 'Industrial machinery, commercial equipment, components and accessories.',
    hover: 'Duty, power supply and spare-part support considered before price.',
    headline: 'Equipment that earns its floor space.',
    intro: [
      'A machine is a long commitment. Capacity, power supply, footprint, spares and commissioning all affect what it will really cost you.',
      'We help define the duty first, then coordinate machinery, mechanical components and accessories from suitable sources.',
    ],
    subs: [
      { name: 'Industrial machinery', text: 'Processing, packaging and production machines.' },
      { name: 'Commercial equipment', text: 'Compressors, generators, pumps and workshop equipment.' },
      { name: 'Mechanical components', text: 'Motors, gears, bearings, drives and transmission parts.' },
      { name: 'Material handling', text: 'Conveyors, lifting and warehouse equipment.' },
      { name: 'Spares & accessories', text: 'Replacement parts and consumables.' },
    ],
    industries: ['Manufacturing', 'Industrial Operations', 'Construction & Infrastructure'],
    brief: [
      ['Duty / capacity', 'Output, load, flow or pressure required'], ['Power supply', 'Voltage, phase and frequency at site'], ['Environment', 'Footprint, temperature, dust or hazard zone'],
      ['Existing equipment', 'Nameplate data or drawings for spares'], ['Support', 'Installation, training and spare-part needs'],
    ],
    sourcingTitle: 'A technical conversation before a commercial one',
    sourcing: [
      'We collect duty and site data, request technical offers and set them side by side: specification, lead time as stated by the source, spares and support terms.',
      'Warranty and commissioning terms come from the manufacturer or supplier. We include them in the quotation so you can judge the whole offer.',
    ],
    faqs: [
      ['Can you find a replacement part from a nameplate?', 'Send a clear photograph of the nameplate and the part. That is usually the best starting point.'],
      ['Do you offer installation?', 'Tell us you need it. Where it can be arranged through the source or a local contractor, we will state the terms.'],
      ['What lead time should I expect?', 'It varies widely. The quotation states the lead time given by the source for your specific item.'],
      ['Is used equipment an option?', 'State whether you will consider it; condition and inspection requirements need to be agreed first.'],
    ],
    cta: 'Source Industrial Machinery', placeholder: 'e.g. Screw compressor, 7.5 bar, 3 m³/min, 415 V 3-phase 50 Hz',
    related: ['electrical-electronics', 'hardware-building-materials', 'imports-exports'],
    metaTitle: 'Machinery and Industrial Equipment Suppliers', metaDescription: 'Source industrial machinery, compressors, pumps, motors, conveyors and spares against your duty and site requirements.',
  },
  {
    slug: 'imports-exports', code: '07', title: 'Imports & Exports', short: 'Imports & Exports', image: 'exports', layout: 'voyage',
    alt: 'Illustrative image of stacked freight containers, delivery trucks and a gantry crane at a terminal',
    summary: 'International sourcing, procurement coordination and distribution.',
    hover: 'One point of coordination from supplier conversation to shipment documents.',
    headline: 'Between supplier and destination.',
    intro: [
      'Cross-border trade is a chain of dependent steps: supplier, terms, documents, freight, clearance. A gap in any one holds up all of them.',
      'We coordinate sourcing and import or export requirements so that each step is agreed before the next begins.',
    ],
    subs: [
      { name: 'International product sourcing', text: 'Identifying suitable suppliers for a defined requirement.' },
      { name: 'Procurement coordination', text: 'Quotations, samples, terms and order follow-up.' },
      { name: 'Supplier relationships', text: 'Clear communication with manufacturers and distributors.' },
      { name: 'Import & export operations', text: 'Documentation and coordination with freight and clearing partners.' },
      { name: 'Commercial distribution', text: 'Onward supply to business customers.' },
    ],
    industries: ['FMCG Distribution', 'Retail & Wholesale', 'Manufacturing', 'Corporate Procurement'],
    brief: [
      ['Goods & HS code', 'Description, and HS code if known'], ['Origin preference', 'Preferred or excluded sources'], ['Incoterm', 'e.g. EXW, FOB, CIF, DAP'],
      ['Volume', 'Quantity, weight or container count'], ['Destination', 'Port, airport or delivery address'],
    ],
    sourcingTitle: 'Responsibilities written down',
    sourcing: [
      'Each order records the agreed Incoterm, documents required and who arranges insurance, freight and clearance.',
      'Duties, restrictions and licensing depend on the goods and destination. These are confirmed case by case and are not guaranteed by an enquiry or quotation.',
    ],
    faqs: [
      ['Which countries do you trade with?', 'Tell us your origin and destination. We will confirm whether we can support that route before quoting.'],
      ['Can you source a product you do not list?', 'Yes, send the specification. We will tell you whether we can identify a suitable source.'],
      ['Who pays import duty?', 'That follows the agreed Incoterm. The quotation states it.'],
      ['Can you handle export from our supplier?', 'Share the supplier and shipment details and we will confirm what we can coordinate.'],
    ],
    cta: 'Discuss an Import or Export', placeholder: 'e.g. 1 x 40 ft container of ceramic fittings, CIF destination port',
    related: ['fmcg-food-products', 'machinery-industrial-equipment', 'hardware-building-materials'],
    metaTitle: 'Import and Export Company – International Sourcing', metaDescription: 'International product sourcing, procurement coordination and import and export operations with clearly agreed responsibilities.',
  },
];
export const bySlug = (s: string) => divisions.find((d) => d.slug === s);
