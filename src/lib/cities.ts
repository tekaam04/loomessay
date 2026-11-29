// Written with Claude Code
// City search for the "Where are you applying from?" question (BUILD_GUIDE
// section 8). A built-in list so nothing about the student leaves the app; each
// city carries its IANA time zone, which becomes profiles.time_zone.

export interface City {
  city: string;
  country: string;
  timeZone: string;
}

/** [city, country, IANA time zone] */
const RAW: [string, string, string][] = [
  // United States
  ['New York', 'United States', 'America/New_York'],
  ['Boston', 'United States', 'America/New_York'],
  ['Philadelphia', 'United States', 'America/New_York'],
  ['Washington', 'United States', 'America/New_York'],
  ['Atlanta', 'United States', 'America/New_York'],
  ['Miami', 'United States', 'America/New_York'],
  ['Detroit', 'United States', 'America/Detroit'],
  ['Chicago', 'United States', 'America/Chicago'],
  ['Houston', 'United States', 'America/Chicago'],
  ['Dallas', 'United States', 'America/Chicago'],
  ['Austin', 'United States', 'America/Chicago'],
  ['Minneapolis', 'United States', 'America/Chicago'],
  ['New Orleans', 'United States', 'America/Chicago'],
  ['Denver', 'United States', 'America/Denver'],
  ['Phoenix', 'United States', 'America/Phoenix'],
  ['Salt Lake City', 'United States', 'America/Denver'],
  ['Los Angeles', 'United States', 'America/Los_Angeles'],
  ['San Francisco', 'United States', 'America/Los_Angeles'],
  ['San Diego', 'United States', 'America/Los_Angeles'],
  ['Seattle', 'United States', 'America/Los_Angeles'],
  ['Portland', 'United States', 'America/Los_Angeles'],
  ['Anchorage', 'United States', 'America/Anchorage'],
  ['Honolulu', 'United States', 'Pacific/Honolulu'],
  // Americas
  ['Toronto', 'Canada', 'America/Toronto'],
  ['Montreal', 'Canada', 'America/Toronto'],
  ['Vancouver', 'Canada', 'America/Vancouver'],
  ['Calgary', 'Canada', 'America/Edmonton'],
  ['Mexico City', 'Mexico', 'America/Mexico_City'],
  ['Guadalajara', 'Mexico', 'America/Mexico_City'],
  ['Guatemala City', 'Guatemala', 'America/Guatemala'],
  ['San José', 'Costa Rica', 'America/Costa_Rica'],
  ['Panama City', 'Panama', 'America/Panama'],
  ['Havana', 'Cuba', 'America/Havana'],
  ['Santo Domingo', 'Dominican Republic', 'America/Santo_Domingo'],
  ['Kingston', 'Jamaica', 'America/Jamaica'],
  ['San Juan', 'Puerto Rico', 'America/Puerto_Rico'],
  ['Bogotá', 'Colombia', 'America/Bogota'],
  ['Medellín', 'Colombia', 'America/Bogota'],
  ['Caracas', 'Venezuela', 'America/Caracas'],
  ['Quito', 'Ecuador', 'America/Guayaquil'],
  ['Lima', 'Peru', 'America/Lima'],
  ['La Paz', 'Bolivia', 'America/La_Paz'],
  ['Santiago', 'Chile', 'America/Santiago'],
  ['Buenos Aires', 'Argentina', 'America/Argentina/Buenos_Aires'],
  ['Montevideo', 'Uruguay', 'America/Montevideo'],
  ['São Paulo', 'Brazil', 'America/Sao_Paulo'],
  ['Rio de Janeiro', 'Brazil', 'America/Sao_Paulo'],
  // Europe
  ['London', 'United Kingdom', 'Europe/London'],
  ['Manchester', 'United Kingdom', 'Europe/London'],
  ['Edinburgh', 'United Kingdom', 'Europe/London'],
  ['Dublin', 'Ireland', 'Europe/Dublin'],
  ['Lisbon', 'Portugal', 'Europe/Lisbon'],
  ['Madrid', 'Spain', 'Europe/Madrid'],
  ['Barcelona', 'Spain', 'Europe/Madrid'],
  ['Paris', 'France', 'Europe/Paris'],
  ['Brussels', 'Belgium', 'Europe/Brussels'],
  ['Amsterdam', 'Netherlands', 'Europe/Amsterdam'],
  ['Berlin', 'Germany', 'Europe/Berlin'],
  ['Munich', 'Germany', 'Europe/Berlin'],
  ['Zurich', 'Switzerland', 'Europe/Zurich'],
  ['Geneva', 'Switzerland', 'Europe/Zurich'],
  ['Vienna', 'Austria', 'Europe/Vienna'],
  ['Rome', 'Italy', 'Europe/Rome'],
  ['Milan', 'Italy', 'Europe/Rome'],
  ['Copenhagen', 'Denmark', 'Europe/Copenhagen'],
  ['Oslo', 'Norway', 'Europe/Oslo'],
  ['Stockholm', 'Sweden', 'Europe/Stockholm'],
  ['Helsinki', 'Finland', 'Europe/Helsinki'],
  ['Warsaw', 'Poland', 'Europe/Warsaw'],
  ['Prague', 'Czechia', 'Europe/Prague'],
  ['Budapest', 'Hungary', 'Europe/Budapest'],
  ['Bucharest', 'Romania', 'Europe/Bucharest'],
  ['Sofia', 'Bulgaria', 'Europe/Sofia'],
  ['Belgrade', 'Serbia', 'Europe/Belgrade'],
  ['Athens', 'Greece', 'Europe/Athens'],
  ['Istanbul', 'Turkey', 'Europe/Istanbul'],
  ['Ankara', 'Turkey', 'Europe/Istanbul'],
  ['Kyiv', 'Ukraine', 'Europe/Kyiv'],
  ['Moscow', 'Russia', 'Europe/Moscow'],
  // Africa
  ['Mekelle', 'Ethiopia', 'Africa/Addis_Ababa'],
  ['Addis Ababa', 'Ethiopia', 'Africa/Addis_Ababa'],
  ['Bahir Dar', 'Ethiopia', 'Africa/Addis_Ababa'],
  ['Gondar', 'Ethiopia', 'Africa/Addis_Ababa'],
  ['Hawassa', 'Ethiopia', 'Africa/Addis_Ababa'],
  ['Asmara', 'Eritrea', 'Africa/Asmara'],
  ['Nairobi', 'Kenya', 'Africa/Nairobi'],
  ['Mombasa', 'Kenya', 'Africa/Nairobi'],
  ['Kampala', 'Uganda', 'Africa/Kampala'],
  ['Kigali', 'Rwanda', 'Africa/Kigali'],
  ['Dar es Salaam', 'Tanzania', 'Africa/Dar_es_Salaam'],
  ['Mogadishu', 'Somalia', 'Africa/Mogadishu'],
  ['Khartoum', 'Sudan', 'Africa/Khartoum'],
  ['Cairo', 'Egypt', 'Africa/Cairo'],
  ['Tunis', 'Tunisia', 'Africa/Tunis'],
  ['Algiers', 'Algeria', 'Africa/Algiers'],
  ['Casablanca', 'Morocco', 'Africa/Casablanca'],
  ['Dakar', 'Senegal', 'Africa/Dakar'],
  ['Accra', 'Ghana', 'Africa/Accra'],
  ['Kumasi', 'Ghana', 'Africa/Accra'],
  ['Abidjan', 'Côte d’Ivoire', 'Africa/Abidjan'],
  ['Lagos', 'Nigeria', 'Africa/Lagos'],
  ['Abuja', 'Nigeria', 'Africa/Lagos'],
  ['Douala', 'Cameroon', 'Africa/Douala'],
  ['Kinshasa', 'DR Congo', 'Africa/Kinshasa'],
  ['Luanda', 'Angola', 'Africa/Luanda'],
  ['Lusaka', 'Zambia', 'Africa/Lusaka'],
  ['Harare', 'Zimbabwe', 'Africa/Harare'],
  ['Maputo', 'Mozambique', 'Africa/Maputo'],
  ['Gaborone', 'Botswana', 'Africa/Gaborone'],
  ['Windhoek', 'Namibia', 'Africa/Windhoek'],
  ['Johannesburg', 'South Africa', 'Africa/Johannesburg'],
  ['Cape Town', 'South Africa', 'Africa/Johannesburg'],
  // Middle East and Asia
  ['Jerusalem', 'Israel', 'Asia/Jerusalem'],
  ['Tel Aviv', 'Israel', 'Asia/Jerusalem'],
  ['Amman', 'Jordan', 'Asia/Amman'],
  ['Beirut', 'Lebanon', 'Asia/Beirut'],
  ['Riyadh', 'Saudi Arabia', 'Asia/Riyadh'],
  ['Jeddah', 'Saudi Arabia', 'Asia/Riyadh'],
  ['Doha', 'Qatar', 'Asia/Qatar'],
  ['Dubai', 'United Arab Emirates', 'Asia/Dubai'],
  ['Abu Dhabi', 'United Arab Emirates', 'Asia/Dubai'],
  ['Muscat', 'Oman', 'Asia/Muscat'],
  ['Tehran', 'Iran', 'Asia/Tehran'],
  ['Karachi', 'Pakistan', 'Asia/Karachi'],
  ['Lahore', 'Pakistan', 'Asia/Karachi'],
  ['Islamabad', 'Pakistan', 'Asia/Karachi'],
  ['Kabul', 'Afghanistan', 'Asia/Kabul'],
  ['Almaty', 'Kazakhstan', 'Asia/Almaty'],
  ['Tashkent', 'Uzbekistan', 'Asia/Tashkent'],
  ['Delhi', 'India', 'Asia/Kolkata'],
  ['Mumbai', 'India', 'Asia/Kolkata'],
  ['Bengaluru', 'India', 'Asia/Kolkata'],
  ['Chennai', 'India', 'Asia/Kolkata'],
  ['Hyderabad', 'India', 'Asia/Kolkata'],
  ['Kolkata', 'India', 'Asia/Kolkata'],
  ['Kathmandu', 'Nepal', 'Asia/Kathmandu'],
  ['Dhaka', 'Bangladesh', 'Asia/Dhaka'],
  ['Colombo', 'Sri Lanka', 'Asia/Colombo'],
  ['Yangon', 'Myanmar', 'Asia/Yangon'],
  ['Bangkok', 'Thailand', 'Asia/Bangkok'],
  ['Hanoi', 'Vietnam', 'Asia/Ho_Chi_Minh'],
  ['Ho Chi Minh City', 'Vietnam', 'Asia/Ho_Chi_Minh'],
  ['Phnom Penh', 'Cambodia', 'Asia/Phnom_Penh'],
  ['Kuala Lumpur', 'Malaysia', 'Asia/Kuala_Lumpur'],
  ['Singapore', 'Singapore', 'Asia/Singapore'],
  ['Jakarta', 'Indonesia', 'Asia/Jakarta'],
  ['Manila', 'Philippines', 'Asia/Manila'],
  ['Hong Kong', 'Hong Kong', 'Asia/Hong_Kong'],
  ['Beijing', 'China', 'Asia/Shanghai'],
  ['Shanghai', 'China', 'Asia/Shanghai'],
  ['Shenzhen', 'China', 'Asia/Shanghai'],
  ['Taipei', 'Taiwan', 'Asia/Taipei'],
  ['Seoul', 'South Korea', 'Asia/Seoul'],
  ['Tokyo', 'Japan', 'Asia/Tokyo'],
  ['Osaka', 'Japan', 'Asia/Tokyo'],
  ['Ulaanbaatar', 'Mongolia', 'Asia/Ulaanbaatar'],
  // Oceania
  ['Sydney', 'Australia', 'Australia/Sydney'],
  ['Melbourne', 'Australia', 'Australia/Melbourne'],
  ['Brisbane', 'Australia', 'Australia/Brisbane'],
  ['Perth', 'Australia', 'Australia/Perth'],
  ['Auckland', 'New Zealand', 'Pacific/Auckland'],
];

export const CITIES: City[] = RAW.map(([city, country, timeZone]) => ({ city, country, timeZone }));

/** Lowercase and drop accents so "bogota" finds "Bogotá". */
export const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/**
 * Cities whose name (or "city, country") starts with the query, then cities
 * that merely contain it; at most `limit`.
 */
export function searchCities(query: string, limit = 6): City[] {
  const q = fold(query);
  if (!q) return [];
  const starts: City[] = [];
  const contains: City[] = [];
  for (const c of CITIES) {
    const name = fold(c.city);
    const full = fold(`${c.city}, ${c.country}`);
    if (name.startsWith(q) || full.startsWith(q)) starts.push(c);
    else if (full.includes(q)) contains.push(c);
  }
  return [...starts, ...contains].slice(0, limit);
}

/** Exact match on the city name (accent-insensitive), or undefined. */
export const findCity = (city: string, country?: string | null): City | undefined =>
  CITIES.find(
    (c) => fold(c.city) === fold(city) && (!country || fold(c.country) === fold(country)),
  );

/** The browser's time zone, falling back to US Eastern (the column default). */
export function browserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York';
  } catch {
    return 'America/New_York';
  }
}

/** "Addis Ababa" from "Africa/Addis_Ababa", for showing a time zone briefly. */
export const timeZoneLabel = (tz: string) => (tz.split('/').pop() ?? tz).replace(/_/g, ' ');
