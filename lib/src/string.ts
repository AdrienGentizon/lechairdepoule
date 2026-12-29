export const removeAccents = (value: string) =>
  value.normalize("NFD").replace(/\p{Diacritic}/gu, "");

export const trimAccentsAndCase = (value: string) =>
  removeAccents(value).trim().toLowerCase();

export const includesIgnoringAccentsAndCase = (value: string, search: string) =>
  trimAccentsAndCase(value).includes(trimAccentsAndCase(search));
