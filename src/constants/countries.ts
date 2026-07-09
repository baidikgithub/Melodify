export const COUNTRIES = [
  { id: 'all', name: 'All', code: null, flag: '🌐' },
  { id: 'in', name: 'India', code: 'IN', flag: '🇮🇳' },
  { id: 'us', name: 'United States', code: 'US', flag: '🇺🇸' },
  { id: 'gb', name: 'United Kingdom', code: 'GB', flag: '🇬🇧' },
  { id: 'ca', name: 'Canada', code: 'CA', flag: '🇨🇦' },
  { id: 'kr', name: 'South Korea', code: 'KR', flag: '🇰🇷' },
  { id: 'jp', name: 'Japan', code: 'JP', flag: '🇯🇵' },
  { id: 'au', name: 'Australia', code: 'AU', flag: '🇦🇺' },
  { id: 'de', name: 'Germany', code: 'DE', flag: '🇩🇪' },
  { id: 'fr', name: 'France', code: 'FR', flag: '🇫🇷' },
  { id: 'br', name: 'Brazil', code: 'BR', flag: '🇧🇷' },
  { id: 'it', name: 'Italy', code: 'IT', flag: '🇮🇹' },
  { id: 'es', name: 'Spain', code: 'ES', flag: '🇪🇸' },
  { id: 'mx', name: 'Mexico', code: 'MX', flag: '🇲🇽' },
  { id: 'ru', name: 'Russia', code: 'RU', flag: '🇷🇺' },
  { id: 'cn', name: 'China', code: 'CN', flag: '🇨🇳' },
];

export const COUNTRY_MAP = COUNTRIES.reduce((acc, c) => {
  if (c.code) {
    acc[c.code] = { name: c.name, flag: c.flag };
  }
  return acc;
}, {} as { [key: string]: { name: string; flag: string } });
