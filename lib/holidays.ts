// Alle Feiertage mit Bundesland-Zuordnung
// Format: "MM-DD" (Monat-Tag, zweistellig)
export const HOLIDAYS: Record<string, { name: string; states: string[] }> = {
  // Bundesweite Feiertage
  "01-01": { name: "Neujahr",                    states: ["alle"] },
  "05-01": { name: "Tag der Arbeit",              states: ["alle"] },
  "10-03": { name: "Tag der Deutschen Einheit",   states: ["alle"] },
  "12-25": { name: "1. Weihnachtstag",            states: ["alle"] },
  "12-26": { name: "2. Weihnachtstag",            states: ["alle"] },

  // Regionale Feiertage
  "01-06": { name: "Heilige Drei Könige",   states: ["BW", "BY", "ST"] },
  "03-08": { name: "Frauentag",             states: ["BE", "MV"] },
  "08-15": { name: "Mariä Himmelfahrt",     states: ["BY", "SL"] },
  "10-31": { name: "Reformationstag",       states: ["BB", "MV", "SN", "ST", "TH", "HB", "HH", "NI", "SH"] },
  "11-01": { name: "Allerheiligen",         states: ["BW", "BY", "NW", "RP", "SL"] },
  "11-20": { name: "Buß- und Bettag",       states: ["SN"] },
}

// Ostern berechnen (Gaußsche Osterformel)
function getEasterDate(year: number): Date {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(year, month - 1, day)
}

// Datum → "MM-DD" (immer zweistellig, damit der Key passt)
function formatKey(date: Date): string {
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  return `${mm}-${dd}`
}

// Bewegliche Feiertage
export function getMovableHolidays(year: number): Record<string, { name: string; states: string[] }> {
  const easter = getEasterDate(year)
  const add = (days: number) => {
    const d = new Date(easter)
    d.setDate(easter.getDate() + days)
    return d
  }

  return {
    [formatKey(add(-2))]:  { name: "Karfreitag",          states: ["alle"] },
    [formatKey(easter)]:   { name: "Ostersonntag",         states: ["BB"] },
    [formatKey(add(1))]:   { name: "Ostermontag",          states: ["alle"] },
    [formatKey(add(39))]:  { name: "Christi Himmelfahrt",  states: ["alle"] },
    [formatKey(add(49))]:  { name: "Pfingstsonntag",       states: ["BB"] },
    [formatKey(add(50))]:  { name: "Pfingstmontag",        states: ["alle"] },
    [formatKey(add(60))]:  { name: "Fronleichnam",         states: ["BW", "BY", "HE", "NW", "RP", "SL"] },
  }
}

// Cache
const holidaysCache: Record<number, Record<string, { name: string; states: string[] }>> = {}

export function fetchHolidaysForYear(year: number): Record<string, { name: string; states: string[] }> {
  if (holidaysCache[year]) return holidaysCache[year]

  const result: Record<string, { name: string; states: string[] }> = {}

  // Feste Feiertage
  for (const [key, holiday] of Object.entries(HOLIDAYS)) {
    result[key] = { name: holiday.name, states: [...holiday.states] }
  }

  // Bewegliche Feiertage zusammenführen
  for (const [key, holiday] of Object.entries(getMovableHolidays(year))) {
    if (!result[key]) {
      result[key] = { name: holiday.name, states: [] }
    }
    for (const s of holiday.states) {
      if (!result[key].states.includes(s)) result[key].states.push(s)
    }
  }

  holidaysCache[year] = result
  return result
}

// Feiertage für ein konkretes Datum zurückgeben
export function getHolidaysForDate(date: Date): { name: string; states: string[] }[] {
  const year  = date.getFullYear()
  const key   = formatKey(date)              // ← immer zweistellig, kein Bug mehr
  const all   = fetchHolidaysForYear(year)
  const entry = all[key]

  if (!entry) return []

  if (entry.states.length === 1 && entry.states[0] === "alle") {
    return [{ name: entry.name, states: ["alle"] }]
  }

  return [{ name: entry.name, states: entry.states.filter(s => s !== "alle") }]
}

export const STATE_NAMES: Record<string, string> = {
  BW: "Baden-Württemberg",
  BY: "Bayern",
  BE: "Berlin",
  BB: "Brandenburg",
  HB: "Bremen",
  HH: "Hamburg",
  HE: "Hessen",
  MV: "Mecklenburg-Vorpommern",
  NI: "Niedersachsen",
  NW: "Nordrhein-Westfalen",
  RP: "Rheinland-Pfalz",
  SL: "Saarland",
  SN: "Sachsen",
  ST: "Sachsen-Anhalt",
  SH: "Schleswig-Holstein",
  TH: "Thüringen",
  alle: "Deutschlandweit",
}