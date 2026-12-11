export const CURRENCY = "RWF";

export function formatPrice(value) {
  return `${Number(value).toLocaleString()} ${CURRENCY}`;
}