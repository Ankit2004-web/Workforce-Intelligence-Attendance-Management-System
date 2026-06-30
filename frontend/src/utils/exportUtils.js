function escapeCsvValue(value) {
  const text = String(value ?? '');
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function downloadCsv(fileName, headers, rows) {
  const lines = [
    headers.map(escapeCsvValue).join(','),
    ...rows.map((row) => row.map(escapeCsvValue).join(',')),
  ];

  const blob = new Blob([`\uFEFF${lines.join('\n')}`], {
    type: 'text/csv;charset=utf-8;',
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName.endsWith('.csv') ? fileName : `${fileName}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function downloadReportTable(fileName, columns, rows) {
  const headers = columns.map((column) => column.label ?? column.key);
  const dataRows = rows.map((row) => columns.map((column) => {
    const value = row[column.key];
    if (value == null) return '';
    return typeof value === 'object' ? JSON.stringify(value) : value;
  }));
  downloadCsv(fileName, headers, dataRows);
}
