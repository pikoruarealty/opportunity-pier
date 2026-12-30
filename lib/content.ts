// Source: FAQ Oct '26, Fact Sheet, Sales Deck Nov '26. Market superlatives and charges are left out pending approval.
export const spaces = [
  {
    id: 'dining', name: 'Terrace dining', floors: '17th floor', band: [6.4, 11.2],
    text: 'Three restaurants with terrace seating and river views. Four escalators run up to the 17th floor, so diners can walk straight in.',
    facts: [['Restaurants', 'Three'], ['Seating', 'Terrace, facing the river'], ['Also on this floor', 'Common gym and cafeteria']],
  },
  {
    id: 'corporate', name: 'Corporate offices', floors: 'Floors 9–16', band: [11.2, 40.8], plan: 'plan-corporate', planNote: '9th floor plan. River side at the top, road side at the bottom.', planSize: [1031, 287],
    text: 'Large configurations for companies that want to work on one level, across a floor plate of about 90,000 sq ft saleable area.',
    facts: [['Sizes', '6,500–16,000 sq ft'], ['Basis', 'Saleable area (SBU)'], ['Refuge areas', '11th and 15th floors']],
  },
  {
    id: 'office', name: 'Office spaces', floors: 'Floors 3–8', band: [40.8, 73], plan: 'plan-office', planNote: '6th floor plan, typical of floors 5–7. River side at the top, road side at the bottom.', planSize: [1036, 275],
    text: 'Individual offices arranged around common passages and lifts, with a landscaped terrace on the 3rd floor overlooking the river.',
    facts: [['Sizes', '1,500–4,000 sq ft'], ['Basis', 'Saleable area (SBU)'], ['Corner offices', 'Around 4,000 sq ft, with river views']],
  },
  {
    id: 'retail', name: 'High-street retail', floors: 'Ground to 2nd floor', band: [73, 90],
    text: 'Shopfronts along the full building frontage, 1.5 metres (5 ft) from the road, with four escalators serving the retail floors.',
    facts: [['Ground floor', '1,500–2,500 sq ft'], ['1st and 2nd floors', '1,500–3,500 sq ft'], ['Basis', 'Saleable area (SBU)']],
  },
] as const

export const amenities = [
  { title: 'Getting around', rows: [['High-speed elevators, including service', '12'], ['Escalators to the retail floors', '4'], ['Escalators to the 17th floor', '4'], ['Car parks', '410'], ['Two-wheeler spaces', '250'], ['Basement levels', '4']] },
  { title: 'For the working day', rows: [['Common gym', '17th floor'], ['Common cafeteria', '17th floor'], ['Landscaped terrace', '3rd floor'], ['Wi-Fi', 'Common areas'], ['Fibre', 'High-speed connectivity'], ['Power backup', 'Common areas']] },
  { title: 'Behind the scenes', rows: [['Security', 'CCTV and access control'], ['Operations', 'Building management system'], ['Parking', 'Smart management, EV charging provision'], ['Arrivals', 'Visitor parking and drop-off'], ['Water', 'Treatment, recycling, rainwater harvesting'], ['Lighting', 'Energy-efficient in common areas']] },
] as const

export const places = {
  Transport: [['Old High Court Metro interchange', 1.1], ['Kalupur station', 6.4], ['Sabarmati Bullet Train Terminal', 7.5], ['Sardar Vallabhbhai Patel International Airport', 11]],
  'Business and landmarks': [['Reserve Bank of India', 0.8], ['Patang Re-Evolve', 1.4], ['Sardar Patel Stadium, Navrangpura', 1.7], ['Atal Bridge', 2.3]],
  Hotels: [['The House of MG', 2.3], ['Hyatt Regency', 2.4], ['Rivera Sarovar Portico', 2.7], ['Fairfield by Marriott, Ashram Road', 2.7], ['Welcomhotel by ITC Hotels, Ashram Road', 2.9], ['Radisson Blu', 3.2], ['Hyatt Ahmedabad', 5.6], ['ITC Narmada', 6.1]],
  'Hospitals and schools': [['Sukhamani Hospital', 0.85], ['Mahatma Gandhi International School', 1.4], ['Dream India School', 1.5], ['Karnavati Hospital', 1.8], ['SVP Institute of Medical Sciences and Research', 2.1], ['VS General Hospital', 2.2]],
} as const

export const gallery = [
  { src: 'perspective', w: 1672, h: 941, alt: 'The full tower seen from the road corner by day', cap: 'The tower by day' },
  { src: 'side', w: 1100, h: 2017, alt: 'Narrow end elevation with a slatted central spine and recessed copper terraces', cap: 'End elevation, 34 metres (112 ft) wide' },
  { src: 'retail', w: 1672, h: 941, alt: 'Glazed shopfronts beneath a slatted screen and planting', cap: 'Retail frontage' },
  { src: 'cabin', w: 1672, h: 941, alt: 'Private cabin with a walnut desk, a lounge corner and a wide river view at sunset', cap: 'Owner’s cabin concept' },
  { src: 'sunset', w: 1672, h: 941, alt: 'The tower at sunset under a pink sky', cap: 'The tower at sunset' },
  { src: 'corporate', w: 1672, h: 941, alt: 'Open corporate office floor with glass meeting rooms', cap: 'Corporate floor concept' },
  { src: 'cafe', w: 1672, h: 941, alt: 'Cafeteria with marble tables, velvet chairs and a green marble coffee counter beside the river', cap: 'Cafeteria concept' },
  { src: 'night', w: 1672, h: 941, alt: 'The tower at night with lit office windows', cap: 'The tower at night' },
] as const

export const faqs = [
  ['Is the land freehold or leased?', 'It is leased for 99 years, commencing January 2027. The plot has been allotted by the Sabarmati Riverfront Development Corporation Ltd.'],
  ['What is the smallest unit available?', 'Units start from 1,500 sq ft saleable area.'],
  ['What is the difference between carpet, built-up and saleable area?', 'Carpet area is the net usable floor area inside the premises. Built-up area adds the external walls. Saleable area adds a proportionate share of common areas such as lobbies, corridors and lifts. At The Opportunity Pier, the saleable area is twice the built-up area.'],
  ['What is included at handover?', 'Units are handed over with finished floors, finished toilets and painted walls. Air-conditioning, false ceiling, lights and fixtures are not included.'],
  ['How does air-conditioning work?', 'Copper piping is provided between the allocated outdoor-unit spaces and each premises. Buyers purchase and install their own indoor and outdoor units.'],
  ['Will the glass façade make offices hot in summer?', 'Solar-control glazing is specified to help reduce heat gain. Its performance depends on the final glazing specification, orientation and exposure.'],
  ['Can retailers install their own signage?', 'Ground-floor retailers can install signage on their shopfronts. On the first and second floors, signage goes in earmarked spaces and needs prior approval.'],
  ['Is it suited to self-use or investment?', 'Both. There are configurations for businesses that want their own premises and for buyers evaluating commercial property for rental income.'],
] as const

export const interests = ['High-street retail', 'Office spaces', 'Corporate offices', 'Terrace dining', 'Not sure yet'] as const
