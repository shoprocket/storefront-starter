/**
 * Every Shoprocket amount is an integer in the currency's smallest unit: 1250 is $12.50, but 1250
 * is ¥1,250 and 1250 is 1.250 KWD. Pin the decimals from ISO 4217 rather than trusting the
 * runtime's Intl data, which differs between Node, workerd and browsers and would make the server
 * and browser print different prices.
 */
const ZERO = ['BIF','CLP','DJF','GNF','JPY','KMF','KRW','MGA','PYG','RWF','UGX','VND','VUV','XAF','XOF','XPF'];
const THREE = ['BHD','IQD','JOD','KWD','LYD','OMR','TND'];

export function decimalsFor(currency: string): number {
  const c = currency.toUpperCase();
  return ZERO.includes(c) ? 0 : THREE.includes(c) ? 3 : 2;
}

export function formatMoney(minor: number, currency: string, locale = "en"): string {
  const digits = decimalsFor(currency);
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(minor / 10 ** digits);
}
