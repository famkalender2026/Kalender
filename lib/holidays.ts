// Feste Feiertage mit genauer Bundesland-Zuordnung
export const FIXED_HOLIDAYS: Record<string, { name: string; states: string[] }> = {
  // Bundesweite Feiertage
  "01-01": { name: "Neujahr", states: ["alle"] },
  "05-01": { name: "Tag der Arbeit", states: ["alle"] },
  "10-03": { name: "Tag der Deutschen Einheit", states: ["alle"] },
  "12-25": { name: "1. Weihnachtstag", states: ["alle"] },
  "12-26": { name: "2. Weihnachtstag", states: ["alle"] },
  
  // Regionale Feiertage
  "01-06": { name: "Heilige Drei Könige", states: ["BW", "BY", "ST"] },
  "03-08": { name: "Internationaler Frauentag", states: ["BE", "MV"] },
  "08-15": { name: "Mariä Himmelfahrt", states: ["BY", "SL"] },
  "10-31": { name: "Reformationstag", states: ["BB", "MV", "SN", "ST", "TH"] },
  "11-01": { name: "Allerheiligen", states: ["BW", "BY", "NW", "RP", "SL"] }, // ✅ Allerheiligen korrekt
  "11-20": { name: "Buß- und Bettag", states: ["SN"] },
}

// Ostern berechnen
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

function formatDateKey(date: Date): string {
  return `${date.getMonth() + 1}-${date.getDate()}`
}

// Bewegliche Feiertage
export function getMovableHolidays(year: number): Record<string, { name: string; states: string[] }> {
  const easter = getEasterDate(year)
  const holidays: Record<string, { name: string; states: string[] }> = {}
  
  const goodFriday = new Date(easter)
  goodFriday.setDate(easter.getDate() - 2)
  holidays[formatDateKey(goodFriday)] = { name: "Karfreitag", states: ["alle"] }
  
  const easterMonday = new Date(easter)
  easterMonday.setDate(easter.getDate() + 1)
  holidays[formatDateKey(easterMonday)] = { name: "Ostermontag", states: ["alle"] }
  
  const ascension = new Date(easter)
  ascension.setDate(easter.getDate() + 39)
  holidays[formatDateKey(ascension)] = { name: "Christi Himmelfahrt", states: ["alle"] }
  
  const pentecost = new Date(easter)
  pentecost.setDate(easter.getDate() + 50)
  holidays[formatDateKey(pentecost)] = { name: "Pfingstmontag", states: ["alle"] }
  
  const corpusChristi = new Date(easter)
  corpusChristi.setDate(easter.getDate() + 60)
  holidays[formatDateKey(corpusChristi)] = { name: "Fronleichnam", states: ["BW", "BY", "HE", "NW", "RP", "SL"] }
  
  return holidays
}

let holidaysCache: Record<number, Record<string, { name: string; states: string[] }>> = {}

export function fetchHolidaysForYear(year: number): Record<string, { name: string; states: string[] }> {
  if (holidaysCache[year]) return holidaysCache[year]
  
  const holidaysByDate: Record<string, { name: string; states: string[] }> = {}
  
  Object.entries(FIXED_HOLIDAYS).forEach(([key, holiday]) => {
    holidaysByDate[key] = { name: holiday.name, states: [...holiday.states] }
  })
  
  const movable = getMovableHolidays(year)
  Object.entries(movable).forEach(([date, holiday]) => {
    if (!holidaysByDate[date]) {
      holidaysByDate[date] = { name: holiday.name, states: [] }
    }
    holiday.states.forEach(state => {
      if (!holidaysByDate[date].states.includes(state)) {
        holidaysByDate[date].states.push(state)
      }
    })
  })
  
  holidaysCache[year] = holidaysByDate
  return holidaysByDate
}

export function getHolidaysForDate(date: Date, selectedStates: string[]): { name: string; states: string[] }[] {
  const year = date.getFullYear()
  const key = `${date.getMonth() + 1}-${date.getDate()}`
  const holidays = fetchHolidaysForYear(year)
  const holiday = holidays[key]
  
  if (!holiday) return []
  
  // Wenn "alle" ausgewählt ist, zeige den Feiertag mit allen Bundesländern
  if (selectedStates.includes("alle")) {
    // Bei bundesweiten Feiertagen nur einen Eintrag
    if (holiday.states.length === 1 && holiday.states[0] === "alle") {
      return [{ name: holiday.name, states: ["alle"] }]
    }
    // Bei regionalen Feiertagen alle Bundesländer anzeigen, die diesen Feiertag haben
    return [{ name: holiday.name, states: holiday.states.filter(s => s !== "alle") }]
  }
  
  // Gefilterte Auswahl
  const matchingStates = holiday.states.filter(s => s === "alle" || selectedStates.includes(s))
  if (matchingStates.length === 0) return []
  
  // Wenn bundesweit und ausgewählt
  if (matchingStates.includes("alle")) {
    return [{ name: holiday.name, states: ["alle"] }]
  }
  
  return [{ name: holiday.name, states: matchingStates }]
}

export const STATE_NAMES: Record<string, string> = {
  BW: "Baden-Württemberg", BY: "Bayern", BE: "Berlin", BB: "Brandenburg",
  HB: "Bremen", HH: "Hamburg", HE: "Hessen", MV: "Mecklenburg-Vorpommern",
  NI: "Niedersachsen", NW: "Nordrhein-Westfalen", RP: "Rheinland-Pfalz",
  SL: "Saarland", SN: "Sachsen", ST: "Sachsen-Anhalt", SH: "Schleswig-Holstein",
  TH: "Thüringen", alle: "Deutschlandweit",
}