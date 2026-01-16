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

// Unified locations object for Settings page compatibility
export const locations: Record<string, Record<string, Record<string, string[]>>> = {
  Kenya: {
    Central: {
      Kiambu: ['Gatundu', 'Githunguri', 'Juja', 'Kabete', 'Kiambaa', 'Kiambu', 'Kikuyu', 'Limuru', 'Ruiru', 'Thika'],
      Kirinyaga: ['Gichugu', 'Kirinyaga Central', 'Mwea'],
      "Murang'a": ['Gatanga', 'Kahuro', 'Kandara', 'Kangema', 'Kigumo', 'Kiharu', 'Mathioya', 'Murang\'a South'],
      Nyandarua: ['Kinangop', 'Kipipiri', 'Mirangine', 'Ndaragwa', 'Ol Kalou'],
      Nyeri: ['Kieni', 'Mathira', 'Mukurweini', 'Nyeri Town', 'Othaya', 'Tetu']
    },
    Coast: {
      Kilifi: ['Ganze', 'Kaloleni', 'Kilifi North', 'Kilifi South', 'Magarini', 'Malindi', 'Rabai'],
      Kwale: ['Kinango', 'Lungalunga', 'Matuga', 'Msambweni'],
      Lamu: ['Lamu East', 'Lamu West'],
      Mombasa: ['Changamwe', 'Jomvu', 'Kisauni', 'Likoni', 'Mvita', 'Nyali'],
      'Taita-Taveta': ['Mwatate', 'Taveta', 'Voi', 'Wundanyi'],
      'Tana River': ['Bura', 'Galole', 'Garsen']
    },
    Eastern: {
      Embu: ['Embu East', 'Embu North', 'Embu West', 'Mbeere North', 'Mbeere South'],
      Isiolo: ['Garbatulla', 'Isiolo North', 'Isiolo South'],
      Kitui: ['Kitui Central', 'Kitui East', 'Kitui Rural', 'Kitui South', 'Kitui West', 'Mwingi Central', 'Mwingi North', 'Mwingi West'],
      Machakos: ['Kangundo', 'Kathiani', 'Machakos', 'Masinga', 'Matungulu', 'Mavoko', 'Mwala', 'Yatta'],
      Makueni: ['Kaiti', 'Kibwezi East', 'Kibwezi West', 'Kilome', 'Makueni', 'Mbooni'],
      Marsabit: ['Laisamis', 'Moyale', 'North Horr', 'Saku'],
      Meru: ['Buuri', 'Central Imenti', 'Igembe Central', 'Igembe North', 'Igembe South', 'North Imenti', 'South Imenti', 'Tigania East', 'Tigania West'],
      'Tharaka-Nithi': ['Chuka', 'Igambang\'ombe', 'Maara', 'Tharaka']
    },
    Nairobi: {
      Nairobi: ['Dagoretti North', 'Dagoretti South', 'Embakasi Central', 'Embakasi East', 'Embakasi North', 'Embakasi South', 'Embakasi West', 'Kamukunji', 'Kasarani', 'Kibra', 'Lang\'ata', 'Makadara', 'Mathare', 'Roysambu', 'Ruaraka', 'Starehe', 'Westlands']
    },
    'North Eastern': {
      Garissa: ['Balambala', 'Dadaab', 'Fafi', 'Garissa', 'Hulugho', 'Ijara', 'Lagdera'],
      Mandera: ['Banissa', 'Lafey', 'Mandera East', 'Mandera North', 'Mandera South', 'Mandera West'],
      Wajir: ['Eldas', 'Tarbaj', 'Wajir East', 'Wajir North', 'Wajir South', 'Wajir West']
    },
    Nyanza: {
      'Homa Bay': ['Homa Bay', 'Kabondo Kasipul', 'Karachuonyo', 'Kasipul', 'Mbita', 'Ndhiwa', 'Rangwe', 'Suba'],
      Kisii: ['Bobasi', 'Bomachoge Borabu', 'Bomachoge Chache', 'Bonchari', 'Kitutu Chache North', 'Kitutu Chache South', 'Nyaribari Chache', 'Nyaribari Masaba', 'South Mugirango'],
      Kisumu: ['Kisumu Central', 'Kisumu East', 'Kisumu West', 'Muhoroni', 'Nyakach', 'Nyando', 'Seme'],
      Migori: ['Awendo', 'Kuria East', 'Kuria West', 'Nyatike', 'Rongo', 'Suna East', 'Suna West', 'Uriri'],
      Nyamira: ['Borabu', 'Manga', 'Masaba North', 'Nyamira North', 'Nyamira South'],
      Siaya: ['Alego Usonga', 'Bondo', 'Gem', 'Rarieda', 'Ugenya', 'Ugunja']
    },
    'Rift Valley': {
      Baringo: ['Baringo Central', 'Baringo North', 'Baringo South', 'Eldama Ravine', 'Mogotio', 'Tiaty'],
      Bomet: ['Bomet Central', 'Bomet East', 'Chepalungu', 'Konoin', 'Sotik'],
      'Elgeyo-Marakwet': ['Keiyo North', 'Keiyo South', 'Marakwet East', 'Marakwet West'],
      Kajiado: ['Isinya', 'Kajiado Central', 'Kajiado East', 'Kajiado North', 'Kajiado West'],
      Kericho: ['Ainamoi', 'Belgut', 'Bureti', 'Kipkelion East', 'Kipkelion West', 'Sigowet-Soin'],
      Laikipia: ['Laikipia East', 'Laikipia North', 'Laikipia West'],
      Nakuru: ['Bahati', 'Gilgil', 'Kuresoi North', 'Kuresoi South', 'Molo', 'Naivasha', 'Nakuru East', 'Nakuru North', 'Nakuru Town West', 'Njoro', 'Rongai', 'Subukia'],
      Nandi: ['Aldai', 'Chesumei', 'Emgwen', 'Mosop', 'Nandi Hills', 'Tinderet'],
      Narok: ['Emurua Dikirr', 'Kilgoris', 'Narok East', 'Narok North', 'Narok South', 'Narok West'],
      Samburu: ['Samburu East', 'Samburu North', 'Samburu West'],
      'Trans-Nzoia': ['Cherangany', 'Endebess', 'Kiminini', 'Kwanza', 'Saboti'],
      Turkana: ['Loima', 'Turkana Central', 'Turkana East', 'Turkana North', 'Turkana South', 'Turkana West'],
      'Uasin Gishu': ['Ainabkoi', 'Kapseret', 'Kesses', 'Moiben', 'Soy', 'Turbo'],
      'West Pokot': ['Kapenguria', 'Kacheliba', 'Pokot South', 'Sigor']
    },
    Western: {
      Bungoma: ['Bumula', 'Kabuchai', 'Kanduyi', 'Kimilili', 'Mt. Elgon', 'Sirisia', 'Tongaren', 'Webuye East', 'Webuye West'],
      Busia: ['Budalang\'i', 'Butula', 'Funyula', 'Matayos', 'Nambale', 'Samia', 'Teso North', 'Teso South'],
      Kakamega: ['Butere', 'Ikolomani', 'Khwisero', 'Likuyani', 'Lugari', 'Lurambi', 'Malava', 'Matungu', 'Mumias East', 'Mumias West', 'Navakholo', 'Shinyalu'],
      Vihiga: ['Emuhaya', 'Hamisi', 'Luanda', 'Sabatia', 'Vihiga']
    }
  },
  Uganda: {
    Central: {
      Kampala: ['Kampala Central', 'Kawempe', 'Makindye', 'Nakawa', 'Rubaga'],
      Wakiso: ['Entebbe', 'Kasangati', 'Nansana', 'Wakiso'],
      Mukono: ['Buikwe', 'Mukono', 'Njeru']
    },
    Eastern: {
      Jinja: ['Jinja', 'Bugembe', 'Buwenge'],
      Mbale: ['Mbale', 'Wanale', 'Bungokho']
    },
    Northern: {
      Gulu: ['Gulu', 'Awach', 'Bungatira'],
      Lira: ['Lira', 'Erute', 'Moroto']
    },
    Western: {
      Mbarara: ['Mbarara', 'Kakoba', 'Kamukuzi'],
      Kabale: ['Kabale', 'Ndorwa', 'Rubanda']
    }
  },
  Tanzania: {
    'Dar es Salaam': {
      'Dar es Salaam': ['Ilala', 'Kinondoni', 'Temeke', 'Ubungo', 'Kigamboni']
    },
    Arusha: {
      Arusha: ['Arusha City', 'Monduli', 'Meru', 'Karatu', 'Ngorongoro']
    },
    Mwanza: {
      Mwanza: ['Ilemela', 'Nyamagana', 'Misungwi', 'Magu']
    },
    Kilimanjaro: {
      Kilimanjaro: ['Moshi', 'Hai', 'Rombo', 'Mwanga', 'Same']
    }
  },
  Rwanda: {
    Kigali: {
      Kigali: ['Gasabo', 'Kicukiro', 'Nyarugenge']
    },
    Eastern: {
      'Eastern Province': ['Bugesera', 'Gatsibo', 'Kayonza', 'Kirehe', 'Ngoma', 'Nyagatare', 'Rwamagana']
    },
    Northern: {
      'Northern Province': ['Burera', 'Gakenke', 'Gicumbi', 'Musanze', 'Rulindo']
    },
    Southern: {
      'Southern Province': ['Gisagara', 'Huye', 'Kamonyi', 'Muhanga', 'Nyamagabe', 'Nyanza', 'Nyaruguru', 'Ruhango']
    },
    Western: {
      'Western Province': ['Karongi', 'Ngororero', 'Nyabihu', 'Nyamasheke', 'Rubavu', 'Rusizi', 'Rutsiro']
    }
  }
};
