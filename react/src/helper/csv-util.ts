/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { isString, keys, map, omit } from 'lodash-es';

/**
 * Excel/Sheets evaluate a cell starting with one of these as a formula when
 * the CSV is opened (CSV formula injection); quoting does not prevent it.
 */
const FORMULA_TRIGGER = /^[=@\t\r]/;

const startsFormula = (value: string) => {
  if (FORMULA_TRIGGER.test(value)) {
    return true;
  }
  // "+"/"-" starts are dangerous too ("-1+2" evaluates), but signed numbers
  // and the bare "-" placeholder must survive unchanged.
  return (
    /^[+-]/.test(value) && value !== '-' && !Number.isFinite(Number(value))
  );
};

const CSV_LITERAL = Symbol('csvLiteral');

/** A cell `escapeCsvValue` quotes but never neutralizes. Build one with `csvLiteral`. */
export interface CsvLiteral {
  readonly [CSV_LITERAL]: true;
  readonly value: string;
}

/**
 * Opts a cell out of the formula neutralization. Only for server-generated
 * values that must survive a copy-paste unchanged (a secret key can start
 * with `-`); never for user input.
 */
export const csvLiteral = (value: unknown): CsvLiteral => ({
  [CSV_LITERAL]: true,
  value: value === null || value === undefined ? '' : String(value),
});

const isCsvLiteral = (value: unknown): value is CsvLiteral =>
  typeof value === 'object' && value !== null && CSV_LITERAL in value;

const quoteCsvValue = (value: string) => `"${value.replace(/"/g, '""')}"`;

/**
 * Escapes a value for CSV formatting.
 *
 * Cells that a spreadsheet would run as a formula are neutralized with a
 * leading `'`, which the spreadsheet renders as text, unless the value was
 * wrapped with `csvLiteral`.
 *
 * @param value - The value to escape.
 * @returns The escaped value.
 */
export function escapeCsvValue(value: any) {
  if (value === null || value === undefined) {
    return '';
  }
  if (isCsvLiteral(value)) {
    return quoteCsvValue(value.value);
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  // Convert non-string values to string using JSON.stringify
  value = isString(value) ? value : JSON.stringify(value);

  if (startsFormula(value)) {
    value = `'${value}`;
  }

  return quoteCsvValue(value);
}

/**
 * Converts an array of JSON objects to a CSV string.
 *
 * @param data - The array of JSON objects to convert.
 * @param format_rules - The formatting rules for each property in the JSON objects.
 * @returns The CSV string representation of the JSON objects.
 */
export const JSONToCSVBody = <T>(
  data: T[],
  format_rules?: {
    [key in keyof T]?: (value: any) => any;
  },
) => {
  const displayedData = map(data, (row) => {
    return omit(row as object, '__fragments', '__fragmentOwner', '__id');
  });

  const CSVTitle = keys(displayedData[0]);
  const CSVData = map(displayedData, (row) => {
    return map(row, (value, key) => {
      if (format_rules?.[key as keyof T]) {
        return format_rules[key as keyof T]?.(value) || value;
      }
      return value;
    });
  });

  const csvContent = CSVData.map((row) =>
    row.map(escapeCsvValue).join(','),
  ).join('\n');
  const csvBody = [CSVTitle.map(escapeCsvValue).join(','), csvContent].join(
    '\n',
  );

  return csvBody;
};

/**
 * Download a file from the given blob.
 *
 * The anchor is appended to the document before clicking and the object URL
 * revocation is delayed, so the download also works on Safari and older
 * engines that ignore clicks on detached anchors or cancel downloads whose
 * URL is revoked synchronously.
 *
 * @param {Blob} blob - The file content.
 * @param {string} filename - The name of the file.
 */

export const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 100);
};

export const UTF8_BOM = '\uFEFF';

/**
 * Download a CSV string as a file with a UTF-8 BOM prepended.
 *
 * The BOM makes Excel decode the file as UTF-8 instead of the system ANSI
 * codepage (e.g. CP949 on Korean Windows), which would otherwise garble
 * multibyte characters in localized content.
 *
 * This helper is for CSV content that must be assembled client-side because
 * the backend's server-side CSV export (`POST /export/{nodeKey}/csv`) does not
 * cover the data yet. Once server-side export supports the data you are
 * exporting, use the `useCSVExport` hook instead of building CSV in the
 * client.
 *
 * @param csvContent - The CSV content. A pre-existing BOM is not duplicated.
 * @param filename - The download filename. `.csv` is appended if missing.
 */
export const downloadCSV = (csvContent: string, filename: string) => {
  const content = csvContent.startsWith(UTF8_BOM)
    ? csvContent
    : UTF8_BOM + csvContent;
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(
    blob,
    filename.toLowerCase().endsWith('.csv') ? filename : `${filename}.csv`,
  );
};

export const exportCSVWithFormattingRules = <T>(
  data: T[],
  filename: string,
  format_rules?: {
    [key in keyof T]?: (value: any) => any;
  },
) => {
  const bodyStr = JSONToCSVBody(data, format_rules);
  downloadCSV(bodyStr, filename);
};

/**
 * Parses a CSV string into an array of row objects keyed by the header row.
 *
 * Handles RFC 4180 style quoting: double-quoted fields, escaped double quotes
 * (`""`), and commas / line breaks inside quoted fields. Leading/trailing
 * whitespace around unquoted values and header names is trimmed, and fully
 * empty lines are skipped. Header names are preserved as-is (after trimming);
 * callers that need case-insensitive matching should normalize the keys.
 *
 * @param text - The raw CSV file content.
 * @returns An array of objects, one per data row, keyed by header name.
 */
export const parseCSV = (text: string): Record<string, string>[] => {
  // Strip a leading UTF-8 BOM so the first header cell does not become
  // a BOM-prefixed "email", which would silently fail header matching.
  if (text.charCodeAt(0) === 0xfeff) {
    text = text.slice(1);
  }

  const rows: string[][] = [];
  let cell = '';
  let row: string[] = [];
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          // Escaped double quote inside a quoted field.
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(cell);
      cell = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') {
        i++;
      }
      row.push(cell);
      cell = '';
      rows.push(row);
      row = [];
    } else {
      cell += char;
    }
  }
  // A quote that never closes means the file is malformed; fail loudly so
  // callers can surface a parse error instead of silently importing garbage.
  if (inQuotes) {
    throw new Error('Unterminated quoted field in CSV');
  }

  // Flush the final cell/row when the file does not end with a line break.
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  const nonEmptyRows = rows.filter((r) => r.some((c) => c.trim() !== ''));
  if (nonEmptyRows.length === 0) {
    return [];
  }

  const header = nonEmptyRows[0].map((h) => h.trim());
  return nonEmptyRows.slice(1).map((dataRow) => {
    const record: Record<string, string> = {};
    header.forEach((key, index) => {
      record[key] = (dataRow[index] ?? '').trim();
    });
    return record;
  });
};
