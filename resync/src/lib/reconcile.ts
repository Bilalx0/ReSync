export interface ReconciliationRow {
  id: string;
  status: "MATCHED" | "MISMATCH" | "MISSING_IN_B" | "MISSING_IN_A";
  amountA: number;
  amountB: number;
  diff: number;
  rowA?: Record<string, any>;
  rowB?: Record<string, any>;
}

export interface ReconciliationResult {
  results: ReconciliationRow[];
  summary: {
    totalProcessed: number;
    matched: number;
    mismatched: number;
    missingInB: number;
    missingInA: number;
  };
}

// Sanitization Helpers
function cleanAmount(val: any): number {
  if (typeof val === "number") return val;
  if (!val) return 0;
  // Strip $, €, commas, quotes, and spaces. Keep digits, dots, and minus signs.
  const cleaned = String(val).replace(/[^\d.-]/g, "");
  return parseFloat(cleaned) || 0;
}

function cleanId(val: any): string {
  if (!val) return "";
  return String(val).trim().toLowerCase();
}

export function reconcileData(
  fileAData: Record<string, any>[],
  fileBData: Record<string, any>[],
  idKeyA: string,
  amountKeyA: string,
  idKeyB: string,
  amountKeyB: string
): ReconciliationResult {
  const results: ReconciliationRow[] = [];
  const visitedSet = new Set<string>();

  // 1. Build O(1) lookup Map for File B
  const fileBMap = new Map<string, Record<string, any>>();
  for (const row of fileBData) {
    const cleanIdB = cleanId(row[idKeyB]);
    if (cleanIdB) {
      fileBMap.set(cleanIdB, row);
    }
  }

  // 2. Loop through File A
  for (const rowA of fileAData) {
    const cleanIdA = cleanId(rowA[idKeyA]);
    const amountA = cleanAmount(rowA[amountKeyA]);

    if (!cleanIdA) continue; // Skip rows with no ID

    const rowB = fileBMap.get(cleanIdA);

    if (rowB) {
      // Match found
      visitedSet.add(cleanIdA);
      const amountB = cleanAmount(rowB[amountKeyB]);
      const diff = amountA - amountB;

      if (Math.abs(diff) < 0.01) {
        results.push({
          id: cleanIdA,
          status: "MATCHED",
          amountA,
          amountB,
          diff: 0,
          rowA,
          rowB,
        });
      } else {
        results.push({
          id: cleanIdA,
          status: "MISMATCH",
          amountA,
          amountB,
          diff,
          rowA,
          rowB,
        });
      }
    } else {
      // Not found in File B
      results.push({
        id: cleanIdA,
        status: "MISSING_IN_B",
        amountA,
        amountB: 0,
        diff: amountA,
        rowA,
      });
    }
  }

  // 3. Loop through File B to find MISSING_IN_A
  for (const rowB of fileBData) {
    const cleanIdB = cleanId(rowB[idKeyB]);
    if (!cleanIdB) continue;

    if (!visitedSet.has(cleanIdB)) {
      results.push({
        id: cleanIdB,
        status: "MISSING_IN_A",
        amountA: 0,
        amountB: cleanAmount(rowB[amountKeyB]),
        diff: -cleanAmount(rowB[amountKeyB]),
        rowB,
      });
    }
  }

  // 4. Calculate Summary
  const summary = {
    totalProcessed: fileAData.length + fileBData.length,
    matched: results.filter((r) => r.status === "MATCHED").length,
    mismatched: results.filter((r) => r.status === "MISMATCH").length,
    missingInB: results.filter((r) => r.status === "MISSING_IN_B").length,
    missingInA: results.filter((r) => r.status === "MISSING_IN_A").length,
  };

  return { results, summary };
}