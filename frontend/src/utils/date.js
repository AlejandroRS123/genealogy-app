export function toISO(dateStr) {
  if (!dateStr) return null;

  if (/^\d{4}$/.test(dateStr.trim())) {
    return dateStr.trim();
  }

  const match = dateStr.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;

  const [, day, month, year] = match;
  return `${year}-${month}-${day}`;
}

export function toSpanish(dateStr) {
  if (!dateStr) return "";

  const str = String(dateStr).trim();

  if (/^\d{4}$/.test(str)) {
    return str;
  }

  const parts = str.split("-");
  if (parts.length !== 3) return "";

  const [year, month, day] = parts;
  if (!/^\d{4}$/.test(year) || !/^\d{2}$/.test(month) || !/^\d{2}$/.test(day)) {
    return "";
  }

  return `${day}/${month}/${year}`;
}

export function isYearOnly(dateStr) {
  if (!dateStr) return false;
  return /^\d{4}$/.test(String(dateStr).trim());
}
