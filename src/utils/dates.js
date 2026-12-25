const dateLocales = {
  locale: undefined,
  'MM/DD/YYYY': 'en-US',
  'DD/MM/YYYY': 'en-GB',
}

export function parseTransactionDate(value) {
  if (typeof value !== 'string' || !value.trim()) return null

  const parsed = new Date(value)
  if (!Number.isNaN(parsed.getTime())) return parsed

  // Older records were saved with toLocaleString(); recover common slash dates.
  const slashDate = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:,?\s+(.*))?$/)
  if (slashDate) {
    const [, first, second, year, time = '00:00:00'] = slashDate
    const [hour = '0', minute = '0', secondOfMinute = '0'] = time.split(/[:\s]/)
    const monthFirst = Number(first) <= 12
    const month = monthFirst ? Number(first) : Number(second)
    const day = monthFirst ? Number(second) : Number(first)
    const fallback = new Date(Number(year), month - 1, day, Number(hour), Number(minute), Number(secondOfMinute))
    if (fallback.getFullYear() === Number(year) && fallback.getMonth() === month - 1 && fallback.getDate() === day) return fallback
  }

  return null
}

export function formatTransactionDate(value, dateFormat = 'locale') {
  const date = parseTransactionDate(value)
  if (!date) return 'Date unavailable'

  return new Intl.DateTimeFormat(dateLocales[dateFormat], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function isSameLocalDay(dateValue, referenceDate = new Date()) {
  const date = parseTransactionDate(dateValue)
  return Boolean(date &&
    date.getFullYear() === referenceDate.getFullYear() &&
    date.getMonth() === referenceDate.getMonth() &&
    date.getDate() === referenceDate.getDate())
}

export function getTransactionDateLabel(dateValue, dateFormat = 'locale') {
  const date = parseTransactionDate(dateValue)
  if (!date) return 'Date unavailable'
  return new Intl.DateTimeFormat(dateLocales[dateFormat], { month: 'short', day: 'numeric' }).format(date)
}
