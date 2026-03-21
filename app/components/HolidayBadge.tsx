'use client'

import { STATE_NAMES } from '@/lib/holidays'

const STATE_COLORS: Record<string, string> = {
  BW: "bg-purple-100 text-purple-800 border-purple-200",
  BY: "bg-blue-100 text-blue-800 border-blue-200",
  BE: "bg-red-100 text-red-800 border-red-200",
  BB: "bg-orange-100 text-orange-800 border-orange-200",
  HB: "bg-cyan-100 text-cyan-800 border-cyan-200",
  HH: "bg-pink-100 text-pink-800 border-pink-200",
  HE: "bg-green-100 text-green-800 border-green-200",
  MV: "bg-teal-100 text-teal-800 border-teal-200",
  NI: "bg-indigo-100 text-indigo-800 border-indigo-200",
  NW: "bg-yellow-100 text-yellow-800 border-yellow-200",
  RP: "bg-lime-100 text-lime-800 border-lime-200",
  SL: "bg-emerald-100 text-emerald-800 border-emerald-200",
  SN: "bg-amber-100 text-amber-800 border-amber-200",
  ST: "bg-violet-100 text-violet-800 border-violet-200",
  SH: "bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200",
  TH: "bg-rose-100 text-rose-800 border-rose-200",
  alle: "bg-gray-100 text-gray-800 border-gray-200",
}

export default function HolidayBadge({ name, states }: { name: string; states: string[] }) {
  return (
    <div className="flex flex-wrap gap-1">
      {states.map((state) => {
        const color = STATE_COLORS[state] || STATE_COLORS.alle
        const fullName = STATE_NAMES[state] || state
        const display = state === "alle" ? name : `${name} (${state})`
        return (
          <span
            key={state}
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border cursor-help ${color}`}
            title={state === "alle" ? `${name} (bundesweit)` : `${name} in ${fullName}`}
          >
            {display}
          </span>
        )
      })}
    </div>
  )
}