import type { CBTQuestion, StimulusTable, StimulusTableRow } from '../types/cbt';

function extractCells(row: string[] | StimulusTableRow): string[] {
  if (Array.isArray(row)) {
    return row.map((c) => String(c ?? ''));
  }
  if (row && typeof row === 'object' && Array.isArray(row.cells)) {
    return row.cells.map((c) => String(c ?? ''));
  }
  return [];
}

function stripUndefinedDeep<T>(val: T): T {
  if (Array.isArray(val)) {
    return val.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (val && typeof val === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return val;
}

/**
 * Firestore rejects nested arrays (Array<Array<string>>).
 * Converts stimulusTable.rows from string[][] into { cells: string[] }[] before writing.
 */
export function serializeQuestionsForFirestore(questions: CBTQuestion[]): CBTQuestion[] {
  return questions.map((q) => {
    const copy: CBTQuestion = { ...q };
    if (copy.stimulusTable) {
      const table: StimulusTable = {
        headers: (copy.stimulusTable.headers || []).map((h) => String(h ?? '')),
        rows: (copy.stimulusTable.rows || []).map((row) => ({
          cells: extractCells(row),
        })),
        ...(copy.stimulusTable.caption !== undefined
          ? { caption: copy.stimulusTable.caption }
          : {}),
      };
      copy.stimulusTable = table;
    }
    return stripUndefinedDeep(copy);
  });
}

/**
 * Normalizes stimulusTable.rows back to string[][] on read so UI and editors work uniformly.
 */
export function hydrateQuestionsFromFirestore(questions: CBTQuestion[] = []): CBTQuestion[] {
  return questions.map((q) => {
    if (!q.stimulusTable) return q;
    return {
      ...q,
      stimulusTable: {
        ...q.stimulusTable,
        headers: q.stimulusTable.headers || [],
        rows: (q.stimulusTable.rows || []).map((row) => extractCells(row)),
      },
    };
  });
}
