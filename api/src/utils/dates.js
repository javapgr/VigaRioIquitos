export function utcInstant(value) {
  if (value instanceof Date) return value.toISOString();
  const text = String(value);
  return `${text.replace(' ', 'T')}${text.endsWith('Z') ? '' : 'Z'}`;
}

export function mapDateFields(row, fields) {
  return Object.fromEntries(Object.entries(row).map(([key, value]) => [key, fields.includes(key) && value != null ? utcInstant(value) : value]));
}
