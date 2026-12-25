/** Illustrative reference rates only; these are not live market exchange rates. */
export const CURRENCY_METADATA = {
  USD: { name: 'US Dollar', locale: 'en-US', rateFromUsd: 1.00 },
  GMD: { name: 'Gambian Dalasi', locale: 'en-GM', rateFromUsd: 74.80 },
  EUR: { name: 'Euro', locale: 'de-DE', rateFromUsd: 0.9346 },
  GBP: { name: 'British Pound', locale: 'en-GB', rateFromUsd: 0.7821 },
}

export function convertFromUsd(amountInUsd, currency = 'USD') {
  const metadata = CURRENCY_METADATA[currency] || CURRENCY_METADATA.USD
  return Number(amountInUsd) * metadata.rateFromUsd
}

export function formatCurrency(amountInUsd, currency = 'USD') {
  const metadata = CURRENCY_METADATA[currency] || CURRENCY_METADATA.USD
  return new Intl.NumberFormat(metadata.locale, {
    style: 'currency',
    currency: CURRENCY_METADATA[currency] ? currency : 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(convertFromUsd(amountInUsd, currency))
}
