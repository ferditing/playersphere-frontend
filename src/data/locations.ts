// Full location hierarchy: Country > Region > County > SubCounty/Constituency > Ward/Village

export const EAST_AFRICA_COUNTRIES = ['Kenya', 'Uganda', 'Tanzania', 'Rwanda'] as const;

export type EastAfricaCountry = typeof EAST_AFRICA_COUNTRIES[number];

export interface LocationHierarchy {
  regions: string[];
  counties: Record<string, string[]>; // county -> subcounties
  subcounties: Record<string, string[]>; // subcounty -> wards/villages
}

// Re-export Kenya locations with proper structure
export { KENYA_COUNTIES, getCountyNames, getConstituencies, getWards } from './kenyaLocations';

// Country-specific regions
export const COUNTRY_REGIONS: Record<EastAfricaCountry, string[]> = {
  Kenya: [
    'Central', 'Coast', 'Eastern', 'Nairobi', 'North Eastern', 
    'Nyanza', 'Rift Valley', 'Western'
  ],
  Uganda: [
    'Central', 'Eastern', 'Northern', 'Western', 'Kampala'
  ],
  Tanzania: [
    'Arusha', 'Dar es Salaam', 'Dodoma', 'Geita', 'Iringa', 
    'Kagera', 'Katavi', 'Kigoma', 'Kilimanjaro', 'Lindi', 
    'Manyara', 'Mara', 'Mbeya', 'Morogoro', 'Mtwara', 
    'Mwanza', 'Njombe', 'Pwani', 'Rukwa', 'Ruvuma', 
    'Shinyanga', 'Simiyu', 'Singida', 'Songwe', 'Tabora', 
    'Tanga', 'Zanzibar'
  ],
  Rwanda: [
    'Kigali', 'Eastern', 'Northern', 'Southern', 'Western'
  ]
};

// Kenya region to county mapping
export const KENYA_REGION_COUNTIES: Record<string, string[]> = {
  'Central': ['Kiambu', 'Kirinyaga', 'Murang\'a', 'Nyandarua', 'Nyeri'],
  'Coast': ['Kilifi', 'Kwale', 'Lamu', 'Mombasa', 'Taita-Taveta', 'Tana River'],
  'Eastern': ['Embu', 'Isiolo', 'Kitui', 'Machakos', 'Makueni', 'Marsabit', 'Meru', 'Tharaka-Nithi'],
  'Nairobi': ['Nairobi'],
  'North Eastern': ['Garissa', 'Mandera', 'Wajir'],
  'Nyanza': ['Homa Bay', 'Kisii', 'Kisumu', 'Migori', 'Nyamira', 'Siaya'],
  'Rift Valley': [
    'Baringo', 'Bomet', 'Elgeyo-Marakwet', 'Kajiado', 'Kericho', 'Laikipia', 
    'Nakuru', 'Nandi', 'Narok', 'Samburu', 'Trans-Nzoia', 'Turkana', 
    'Uasin Gishu', 'West Pokot'
  ],
  'Western': ['Bungoma', 'Busia', 'Kakamega', 'Vihiga']
};

// Helper functions
export function getRegions(country: EastAfricaCountry): string[] {
  return COUNTRY_REGIONS[country] || [];
}

export function getCountiesForRegion(country: EastAfricaCountry, region: string): string[] {
  if (country === 'Kenya') {
    return KENYA_REGION_COUNTIES[region] || [];
  }
  // For other countries, return region as county for now
  return [region];
}
