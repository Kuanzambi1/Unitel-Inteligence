import {
  CommunicationRecord,
  DatasetMetadata,
  DurationKind,
} from "@/types/communications";
import { maskPhoneNumber } from "./formatters";

export type RawMatrixRow = (
  | string
  | number
  | boolean
  | Date
  | null
  | undefined
)[];

function normalizeHeader(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");
}

function toTrimmedString(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

function parseNumeric(value: unknown): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }
  const str = toTrimmedString(value).replace(/\s/g, "").replace(",", ".");
  if (!str) return 0;
  const parsed = Number.parseFloat(str);
  return Number.isFinite(parsed) ? parsed : 0;
}

function parseIsoDate(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const y = value.getUTCFullYear();
    const m = String(value.getUTCMonth() + 1).padStart(2, "0");
    const d = String(value.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  // Handle Excel serial dates if numeric
  if (typeof value === "number" && Number.isFinite(value) && value > 20000) {
    const utcDays = Math.floor(value - 25569);
    const date = new Date(utcDays * 86400 * 1000);
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, "0");
    const d = String(date.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  const raw = toTrimmedString(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return raw;
  }
  const dmyMatch = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (dmyMatch) {
    return `${dmyMatch[3]}-${dmyMatch[2]}-${dmyMatch[1]}`;
  }
  return raw;
}

function parseTimeString(value: unknown): { time: string; hour: number } {
  if (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value < 1
  ) {
    const totalSeconds = Math.round(value * 86400);
    const h = Math.floor(totalSeconds / 3600) % 24;
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return {
      time: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`,
      hour: h,
    };
  }

  const raw = toTrimmedString(value);
  const match = raw.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (match) {
    const h = Math.min(23, Math.max(0, Number.parseInt(match[1], 10)));
    const m = match[2];
    const s = match[3] ?? "00";
    return {
      time: `${String(h).padStart(2, "0")}:${m}:${s}`,
      hour: h,
    };
  }
  return { time: raw || "00:00:00", hour: 0 };
}

function parseDurationField(rawValue: unknown): {
  raw: string;
  kind: DurationKind;
  seconds: number | null;
  kb: number | null;
} {
  const raw = toTrimmedString(rawValue);
  if (!raw) {
    return { raw: "—", kind: "other", seconds: null, kb: null };
  }

  if (/^no\s+amount$/i.test(raw)) {
    return { raw: "No amount", kind: "no_amount", seconds: null, kb: null };
  }

  // Preserve message counts (e.g. "1 msg") without converting to seconds
  if (/msg$/i.test(raw)) {
    return { raw, kind: "message", seconds: null, kb: null };
  }

  // Preserve data traffic in KB without interpreting as call duration
  const kbMatch = raw.match(/^([\d.,]+)\s*kb$/i);
  if (kbMatch) {
    const kbVal = parseNumeric(kbMatch[1]);
    return { raw, kind: "data_kb", seconds: null, kb: kbVal };
  }

  // Time duration HH:MM:SS
  const timeMatch = raw.match(/^(\d{1,2}):(\d{2}):(\d{2})$/);
  if (timeMatch) {
    const hours = Number.parseInt(timeMatch[1], 10);
    const minutes = Number.parseInt(timeMatch[2], 10);
    const seconds = Number.parseInt(timeMatch[3], 10);
    return {
      raw,
      kind: "time",
      seconds: hours * 3600 + minutes * 60 + seconds,
      kb: null,
    };
  }

  return { raw, kind: "other", seconds: null, kb: null };
}

export function processSheetMatrix(
  matrix: RawMatrixRow[],
  sourceFile: string
): { records: CommunicationRecord[]; metadata: DatasetMetadata } {
  let headerRowIndex = -1;
  const colMap: Record<string, number> = {};

  for (let i = 0; i < Math.min(matrix.length, 20); i++) {
    const row = matrix[i];
    if (!Array.isArray(row)) continue;
    const normalized = row.map(normalizeHeader);
    if (normalized.includes("origem") && normalized.includes("rubrica")) {
      headerRowIndex = i;
      normalized.forEach((col, idx) => {
        if (col) colMap[col] = idx;
      });
      break;
    }
  }

  if (headerRowIndex === -1) {
    throw new Error(
      "Não foi possível localizar o cabeçalho esperado (Origem, Destino, Data, Rubrica) na planilha."
    );
  }

  const idxOrigem = colMap["origem"] ?? 0;
  const idxDestino = colMap["destino"] ?? 1;
  const idxData = colMap["data"] ?? 2;
  const idxInicio = colMap["inicio"] ?? 3;
  const idxDuracao = colMap["duracao"] ?? 4;
  const idxUtt = colMap["valor em utt"] ?? 5;
  const idxAoa = colMap["valor em aoa"] ?? 6;
  const idxDesconto = colMap["desconto"] ?? 7;
  const idxRubrica = colMap["rubrica"] ?? 8;

  const originKeyMap = new Map<string, string>();
  const destKeyMap = new Map<string, string>();
  const originCounts = new Map<string, { masked: string; count: number }>();
  const rubricaCounts = new Map<string, number>();

  const records: CommunicationRecord[] = [];
  let rowCounter = 0;

  for (let r = headerRowIndex + 1; r < matrix.length; r++) {
    const row = matrix[r];
    if (!Array.isArray(row)) continue;

    const origemRaw = toTrimmedString(row[idxOrigem]);
    const destinoRaw = toTrimmedString(row[idxDestino]);
    const rubricaRaw = toTrimmedString(row[idxRubrica]).toUpperCase();

    if (!origemRaw && !destinoRaw && !rubricaRaw) continue;

    rowCounter += 1;

    let origemKey = originKeyMap.get(origemRaw);
    if (!origemKey) {
      origemKey = `ORIG-${String(originKeyMap.size + 1).padStart(2, "0")}`;
      originKeyMap.set(origemRaw, origemKey);
    }

    let destinoKey = destKeyMap.get(destinoRaw);
    if (!destinoKey) {
      destinoKey = `DEST-${String(destKeyMap.size + 1).padStart(3, "0")}`;
      destKeyMap.set(destinoRaw, destinoKey);
    }

    const origemMasked = maskPhoneNumber(origemRaw);
    const destinoIsService = !/^\+?\d[\d\s-]{5,}$/.test(destinoRaw);
    const destinoMasked = maskPhoneNumber(destinoRaw);

    const data = parseIsoDate(row[idxData]);
    const { time: inicio, hour: hora } = parseTimeString(row[idxInicio]);
    const duration = parseDurationField(row[idxDuracao]);

    const valorUtt = Number(parseNumeric(row[idxUtt]).toFixed(4));
    const valorAoa = Number(parseNumeric(row[idxAoa]).toFixed(4));
    const desconto = Number(parseNumeric(row[idxDesconto]).toFixed(4));

    records.push({
      id: rowCounter,
      origemKey,
      origemMasked,
      destinoKey,
      destinoMasked,
      destinoIsService,
      data,
      inicio,
      hora,
      duracaoRaw: duration.raw,
      duracaoKind: duration.kind,
      duracaoSeconds: duration.seconds,
      duracaoKb: duration.kb,
      valorUtt,
      valorAoa,
      desconto,
      rubrica: rubricaRaw || "N/A",
    });

    const prevOrig = originCounts.get(origemKey);
    originCounts.set(origemKey, {
      masked: origemMasked,
      count: (prevOrig?.count ?? 0) + 1,
    });
    rubricaCounts.set(rubricaRaw, (rubricaCounts.get(rubricaRaw) ?? 0) + 1);
  }

  const sortedDates = Array.from(new Set(records.map((rec) => rec.data)))
    .filter(Boolean)
    .sort();

  const availableOrigins = Array.from(originCounts.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .map(([key, info]) => ({ key, masked: info.masked }));

  const availableRubricas = Array.from(rubricaCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([rubrica]) => rubrica);

  return {
    records,
    metadata: {
      sourceFile,
      totalRawRows: records.length,
      minDate: sortedDates[0] ?? "",
      maxDate: sortedDates[sortedDates.length - 1] ?? "",
      availableOrigins,
      availableRubricas,
    },
  };
}
