/** Letters without accents or case, so "Helene" finds "Hélène". */
export const plainText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
