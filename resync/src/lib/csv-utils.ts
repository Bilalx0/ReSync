import Papa from "papaparse";

/**
 * Counts the number of data rows in a CSV file without loading the entire file into memory.
 * Uses PapaParse's streaming for efficiency.
 */
export function countCsvRows(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    let rowCount = 0;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      step: () => {
        rowCount++;
      },
      complete: () => {
        resolve(rowCount);
      },
      error: (error) => {
        reject(error);
      },
    });
  });
}