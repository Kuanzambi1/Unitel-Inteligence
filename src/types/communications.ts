export type DurationKind = "time" | "data_kb" | "message" | "no_amount" | "other";

export interface CommunicationRecord {
  id: number;
  origemKey: string;
  origemMasked: string;
  destinoKey: string;
  destinoMasked: string;
  destinoIsService: boolean;
  data: string; // YYYY-MM-DD
  inicio: string; // HH:MM:SS
  hora: number; // 0 - 23
  duracaoRaw: string;
  duracaoKind: DurationKind;
  duracaoSeconds: number | null;
  duracaoKb: number | null;
  valorUtt: number;
  valorAoa: number;
  desconto: number;
  rubrica: string;
}

export interface GlobalFilters {
  startDate: string;
  endDate: string;
  origemKey: string; // "ALL" or specific origemKey
  rubrica: string; // "ALL" or specific rubrica
}

export interface OverviewKPIs {
  totalCommunications: number;
  totalValorAoa: number;
  totalValorUtt: number;
  distinctDestinations: number;
  distinctOrigins: number;
  analyzedDays: number;
  dailyAverage: number;
  zeroValueCount: number;
  nonZeroValueCount: number;
  maxIndividualAoa: number;
  periodStart: string | null;
  periodEnd: string | null;
}

export interface DailyActivityPoint {
  date: string;
  label: string;
  count: number;
  valorAoa: number;
  movingAvg: number;
  isPeak: boolean;
  isLow: boolean;
}

export interface RubricaDistributionPoint {
  rubrica: string;
  count: number;
  percentage: number;
  valorAoa: number;
  paidCount: number;
  zeroCount: number;
  maxAoa: number;
}

export interface HourlyActivityPoint {
  hour: number;
  label: string;
  count: number;
  valorAoa: number;
  percentage: number;
  isPeak: boolean;
}

export interface OriginActivityPoint {
  origemKey: string;
  origemMasked: string;
  count: number;
  percentage: number;
  valorAoa: number;
  paidCount: number;
  zeroCount: number;
  distinctDestinations: number;
  topRubrica: string;
}

export interface InsightCardData {
  id: string;
  category: "volume" | "temporal" | "financeiro" | "rede";
  title: string;
  value: string;
  metricBadge: string;
  interpretation: string;
  accentColor: "orange" | "amber" | "sky" | "emerald" | "violet" | "rose";
}

export interface DatasetMetadata {
  sourceFile: string;
  totalRawRows: number;
  minDate: string;
  maxDate: string;
  availableOrigins: { key: string; masked: string }[];
  availableRubricas: string[];
}
