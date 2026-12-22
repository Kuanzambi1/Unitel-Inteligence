import fs from "node:fs";
import path from "node:path";
import * as XLSX from "xlsx";
import { CommunicationRecord, DatasetMetadata } from "@/types/communications";
import { processSheetMatrix, RawMatrixRow } from "./data-processing";

interface CachedDataset {
  mtimeMs: number;
  records: CommunicationRecord[];
  metadata: DatasetMetadata;
}

let cachedDataset: CachedDataset | null = null;

const EXCEL_FILENAME = "Teste_H_Unitel.xlsx";

function resolveExcelPath(): string {
  const candidates = [
    path.join(process.cwd(), "data", EXCEL_FILENAME),
    path.join(process.cwd(), EXCEL_FILENAME),
    path.join(process.cwd(), "public", "data", EXCEL_FILENAME),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  throw new Error(
    `Ficheiro de dados "${EXCEL_FILENAME}" não encontrado nos caminhos esperados (${candidates.join(", ")}).`
  );
}

/**
 * Loads and parses Teste_H_Unitel.xlsx on the server using SheetJS (xlsx).
 * Uses mtime-aware caching so repeated requests are instantaneous while reflecting file updates.
 */
export function loadCommunicationsDataset(): {
  records: CommunicationRecord[];
  metadata: DatasetMetadata;
} {
  const filePath = resolveExcelPath();
  const stats = fs.statSync(filePath);

  if (cachedDataset && cachedDataset.mtimeMs === stats.mtimeMs) {
    return {
      records: cachedDataset.records,
      metadata: cachedDataset.metadata,
    };
  }

  const fileBuffer = fs.readFileSync(filePath);
  const workbook = XLSX.read(fileBuffer, {
    type: "buffer",
    cellDates: false,
    raw: true,
  });

  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error("A planilha Excel não contém folhas de cálculo válidas.");
  }

  const worksheet = workbook.Sheets[firstSheetName];
  const matrix = XLSX.utils.sheet_to_json<RawMatrixRow>(worksheet, {
    header: 1,
    defval: "",
    raw: true,
  });

  const processed = processSheetMatrix(matrix, EXCEL_FILENAME);

  cachedDataset = {
    mtimeMs: stats.mtimeMs,
    records: processed.records,
    metadata: processed.metadata,
  };

  return processed;
}
