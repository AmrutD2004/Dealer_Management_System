import { getCountries, getStates } from "@/api/endpoints"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useEffect, useMemo, useState } from "react"

type Country = { name: string; code: string }
type Region = { id: string | number; name: string }

const DEFAULT_COUNTRY_CODE = "IN"

let countriesCache: Country[] | null = null
let countriesRequest: Promise<Country[]> | null = null
const statesCache = new Map<string, Region[]>()
const statesRequests = new Map<string, Promise<Region[]>>()

async function loadCountries(): Promise<Country[]> {
  if (countriesCache) return countriesCache
  if (countriesRequest) return countriesRequest
  countriesRequest = getCountries()
    .then((data) => {
      const list: Country[] = data?.countries ?? []
      countriesCache = list
      return list
    })
    .catch(() => {
      countriesRequest = null
      return [] as Country[]
    })
  return countriesRequest
}

async function loadStates(countryCode: string): Promise<Region[]> {
  const cached = statesCache.get(countryCode)
  if (cached) return cached
  let request = statesRequests.get(countryCode)
  if (!request) {
    request = getStates(countryCode)
      .then((data) => {
        const regions: Region[] = data?.regions ?? []
        statesCache.set(countryCode, regions)
        return regions
      })
      .catch(() => {
        statesRequests.delete(countryCode)
        return []
      })
    statesRequests.set(countryCode, request)
  }
  return request
}

function resolveCountryCode(country: string | undefined, countries: Country[]): string {
  const query = country?.trim().toLowerCase()
  if (!query) return DEFAULT_COUNTRY_CODE
  const match = countries.find(
    (item) =>
      item.name?.toLowerCase() === query || item.code?.toLowerCase() === query
  )
  return match?.code ?? DEFAULT_COUNTRY_CODE
}

interface StateSelectProps {
  name?: string
  value: string
  onChange: (name: string, value: string) => void
  country?: string
  required?: boolean
  disabled?: boolean
  placeholder?: string
  className?: string
}

export function StateSelect({
  name = "state",
  value,
  onChange,
  country,
  required,
  disabled,
  placeholder = "Select State",
  className = "h-7 w-full rounded-none px-2 text-xs",
}: StateSelectProps) {
  const [countries, setCountries] = useState<Country[]>(countriesCache ?? [])
  const [states, setStates] = useState<Region[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let active = true
    loadCountries().then((list) => {
      if (active) setCountries(list)
    })
    return () => {
      active = false
    }
  }, [])

  const countryCode = useMemo(
    () => resolveCountryCode(country, countries),
    [country, countries]
  )

  useEffect(() => {
    let active = true
    setLoading(true)
    loadStates(countryCode)
      .then((list) => {
        if (active) setStates(list)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [countryCode])

  const items = useMemo(() => {
    const list = states.map((region) => ({
      value: region.name,
      label: region.name,
    }))
    if (value && !list.some((item) => item.value === value)) {
      list.unshift({ value, label: value })
    }
    return list
  }, [states, value])

  return (
    <Select
      items={items}
      value={value || null}
      onValueChange={(next) => onChange(name, next ?? "")}
      required={required}
      disabled={disabled}
    >
      <SelectTrigger className={className}>
        <SelectValue placeholder={loading ? "Loading..." : placeholder} />
      </SelectTrigger>
      <SelectContent align="start" alignItemWithTrigger={false}>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
