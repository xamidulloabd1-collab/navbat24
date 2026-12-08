import Papa from 'papaparse';

export function exportCSV(data: Record<string, unknown>[], filename: string, headers?: string[]) {
  const csv = Papa.unparse(data, { columns: headers });
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

export function escapeCSV(value: string): string {
  if (!value) return '';
  // Formula injection protection
  if (/^[=+\-@\t\r]/.test(value)) return `'${value}`;
  return value;
}
