export function formatUtcDateTime(value) {
  return `${value.replace(' ', 'T')}Z`;
}

export function mapUtcDateTimeFields(row, fields) {
  return Object.fromEntries(Object.entries(row).map(([key, value]) => [key, fields.includes(key) && value != null ? formatUtcDateTime(value) : value]));
}
