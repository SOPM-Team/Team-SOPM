// Format simplu (fără Intl): 1234 -> "1.234 €"
export const eur = (n) =>
  Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €'
