export const RV_TYPES = [
  'Campervan',
  'Caravan',
  'Expander',
  'Fifth Wheel',
  'Hard-floor Camper Trailer',
  'Motorhome',
  'Other',
  'Pop top',
  'Soft-floor Camper Trailer',
  'Tow Vehicle',
  'Toy Hauler',
];

export const HIRE_TYPES = [
  { value: 'deliver', label: 'Deliver', description: 'Have one of our owners deliver and set up their van at a location of your choice' },
  { value: 'drive', label: 'Drive', description: 'Get behind the wheel and drive one of our campervans or motorhomes' },
  { value: 'drive_to_tow', label: 'Drive to tow', description: "Borrow one of our community's cars to tow a caravan or camper trailer" },
  { value: 'stay', label: 'Stay', description: 'Stay in luxury in one of our on-site caravans, cabins or glamping tents' },
  { value: 'tow', label: 'Tow', description: 'Hitch up one of our camper trailers or caravans to your own vehicle and drive away' },
];

export const USER_ROLES = {
  OWNER: 'owner',
  HIRER: 'hirer',
  BOTH: 'both',
};
