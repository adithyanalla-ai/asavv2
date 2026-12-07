export interface Product {
  id: string; name: string; division: string; sub: string; summary: string;
  specs: [string, string][]; image: string; sample: boolean; published: boolean;
}
const H = 'hardware-building-materials', E = 'electrical-electronics', S = 'safety-equipment', F = 'household-furniture', C = 'fmcg-food-products', M = 'machinery-industrial-equipment';
const p = (id: string, name: string, division: string, sub: string, summary: string, specs: string): Product => ({
  id, name, division, sub, summary, image: `prod-${id}`, sample: true, published: true,
  specs: specs.split('|').map((s) => [s, 'State in enquiry'] as [string, string]),
});

/** SAMPLE DATA. Replace through /admin → Products once the company confirms its range. */
export const sampleProducts: Product[] = [
  p('fasteners', 'Bolts, nuts & washers', H, 'Fasteners', 'Assorted fasteners by grade, size and finish.', 'Grade|Thread & length|Finish'),
  p('handtools', 'Spanner & screwdriver sets', H, 'Hand tools', 'Trade hand tools in individual or set quantities.', 'Sizes|Set contents|Material'),
  p('drill', 'Cordless drill driver', H, 'Power tools', 'Drilling and fixing tool with battery options.', 'Voltage|Chuck size|Battery & charger'),
  p('cement', 'Bagged construction materials', H, 'Construction materials', 'Palletised bagged materials for site supply.', 'Material type|Bag weight|Standard'),
  p('pipes', 'Steel pipe', H, 'Pipes & fittings', 'Pipe supplied by diameter, wall and length.', 'Diameter|Wall thickness|Length|Coating'),
  p('cable', 'Power & control cable', E, 'Cables & conductors', 'Cable on drums, cut to required lengths.', 'Cores|Cross-section|Insulation|Length'),
  p('breaker', 'Miniature circuit breakers', E, 'Circuit protection', 'DIN-rail protection devices.', 'Rated current|Poles|Curve|Breaking capacity'),
  p('switch', 'Switches & wiring accessories', E, 'Switches & accessories', 'Wiring devices and cover plates.', 'Gangs|Rating|Finish'),
  p('ledpanel', 'LED panels & lamps', E, 'Lighting', 'Commercial lighting for offices and retail.', 'Wattage|Colour temperature|Size|IP rating'),
  p('sensor', 'Control & sensor modules', E, 'Electronic products', 'Electronic control equipment.', 'Input / output|Supply voltage|Protocol'),
  p('helmet', 'Safety helmets', S, 'Head & face', 'Industrial head protection in site colours.', 'Standard|Colour|Suspension type'),
  p('gloves', 'Work gloves', S, 'Hand protection', 'Task-specific hand protection.', 'Hazard|Size breakdown|Standard'),
  p('boots', 'Safety boots', S, 'Footwear', 'Protective footwear by class and size.', 'Protection class|Size breakdown|Standard'),
  p('eyewear', 'Protective eyewear', S, 'Head & face', 'Goggles and safety spectacles.', 'Lens type|Coating|Standard'),
  p('hivis', 'High-visibility vests', S, 'Protective clothing', 'Reflective garments, plain or printed.', 'Class|Size breakdown|Printing'),
  p('chair', 'Side & visitor chairs', F, 'Commercial furniture', 'Upholstered seating for offices and dining.', 'Fabric|Frame finish|Use level'),
  p('sofa', 'Lounge & reception sofas', F, 'Residential furniture', 'Soft seating for homes and lobbies.', 'Seats|Fabric|Dimensions'),
  p('desk', 'Office desks', F, 'Office furnishings', 'Workstations with optional pedestals.', 'Width & depth|Top finish|Storage'),
  p('kitchen', 'Cookware & homeware', F, 'Household essentials', 'Kitchen and household items.', 'Material|Capacity|Pack format'),
  p('storage', 'Storage cabinets', F, 'Office furnishings', 'Cabinets for office and home storage.', 'Dimensions|Finish|Lock'),
  p('rice', 'Rice & dry staples', C, 'Packaged food', 'Bagged staples for retail or catering.', 'Variety|Bag size|Remaining shelf life'),
  p('beverage', 'Packaged beverages', C, 'Beverages', 'Bottled and canned drinks by the case.', 'Pack size|Units per case|Label language'),
  p('canned', 'Canned & jarred foods', C, 'Packaged food', 'Ambient-stable preserved foods.', 'Product|Net weight|Remaining shelf life'),
  p('care', 'Personal & home care', C, 'Personal & home care', 'Toiletries and cleaning consumables.', 'Product|Pack size|Label language'),
  p('motor', 'Electric motors', M, 'Mechanical components', 'Motors for industrial drives.', 'Power|Speed|Voltage & phase|Mounting'),
  p('pump', 'Centrifugal pumps', M, 'Commercial equipment', 'Pump sets for water and process duty.', 'Flow|Head|Fluid|Material'),
  p('compressor', 'Air compressors', M, 'Commercial equipment', 'Workshop and industrial compressed air.', 'Pressure|Air delivery|Tank size|Power supply'),
  p('conveyor', 'Roller conveyors', M, 'Material handling', 'Gravity or powered conveyor sections.', 'Width|Length|Load per metre'),
  p('gear', 'Gears & transmission parts', M, 'Spares & accessories', 'Replacement drive components.', 'Drawing or part number|Material|Quantity'),
];
