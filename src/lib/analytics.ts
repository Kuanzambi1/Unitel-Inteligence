import {
  CommunicationRecord,
  DailyActivityPoint,
  GlobalFilters,
  HourlyActivityPoint,
  InsightCardData,
  OriginActivityPoint,
  OverviewKPIs,
  RubricaDistributionPoint,
} from "@/types/communications";
import {
  formatAoa,
  formatDatePt,
  formatDateShort,
  formatInteger,
  formatPercent,
} from "./formatters";

export function filterRecords(
  records: CommunicationRecord[],
  filters: GlobalFilters
): CommunicationRecord[] {
  return records.filter((rec) => {
    if (filters.startDate && rec.data < filters.startDate) return false;
    if (filters.endDate && rec.data > filters.endDate) return false;
    if (filters.origemKey !== "ALL" && rec.origemKey !== filters.origemKey) {
      return false;
    }
    if (filters.rubrica !== "ALL" && rec.rubrica !== filters.rubrica) {
      return false;
    }
    return true;
  });
}

export function computeOverviewKPIs(
  records: CommunicationRecord[]
): OverviewKPIs {
  const totalCommunications = records.length;
  let totalValorAoa = 0;
  let totalValorUtt = 0;
  let zeroValueCount = 0;
  let maxIndividualAoa = 0;

  const destinations = new Set<string>();
  const origins = new Set<string>();
  const dates = new Set<string>();

  for (const rec of records) {
    totalValorAoa += rec.valorAoa;
    totalValorUtt += rec.valorUtt;
    if (rec.valorAoa === 0) {
      zeroValueCount += 1;
    }
    if (rec.valorAoa > maxIndividualAoa) {
      maxIndividualAoa = rec.valorAoa;
    }
    destinations.add(rec.destinoKey);
    origins.add(rec.origemKey);
    if (rec.data) dates.add(rec.data);
  }

  // Avoid floating point drift (e.g. 3607.3999999999996 -> 3607.4)
  totalValorAoa = Math.round(totalValorAoa * 100) / 100;
  totalValorUtt = Math.round(totalValorUtt * 100) / 100;
  maxIndividualAoa = Math.round(maxIndividualAoa * 100) / 100;

  const sortedDates = Array.from(dates).sort();
  const analyzedDays = sortedDates.length;
  const dailyAverage =
    analyzedDays > 0 ? totalCommunications / analyzedDays : 0;

  return {
    totalCommunications,
    totalValorAoa,
    totalValorUtt,
    distinctDestinations: destinations.size,
    distinctOrigins: origins.size,
    analyzedDays,
    dailyAverage,
    zeroValueCount,
    nonZeroValueCount: totalCommunications - zeroValueCount,
    maxIndividualAoa,
    periodStart: sortedDates[0] ?? null,
    periodEnd: sortedDates[sortedDates.length - 1] ?? null,
  };
}

export function computeDailyActivity(
  records: CommunicationRecord[]
): DailyActivityPoint[] {
  if (records.length === 0) return [];

  const byDate = new Map<string, { count: number; valorAoa: number }>();

  for (const rec of records) {
    if (!rec.data) continue;
    const prev = byDate.get(rec.data) ?? { count: 0, valorAoa: 0 };
    prev.count += 1;
    prev.valorAoa = Math.round((prev.valorAoa + rec.valorAoa) * 100) / 100;
    byDate.set(rec.data, prev);
  }

  const sorted = Array.from(byDate.entries()).sort((a, b) =>
    a[0].localeCompare(b[0])
  );

  let maxCount = -1;
  let minCount = Number.POSITIVE_INFINITY;
  for (const [, stats] of sorted) {
    if (stats.count > maxCount) maxCount = stats.count;
    if (stats.count < minCount) minCount = stats.count;
  }

  return sorted.map(([date, stats], index) => {
    const windowStart = Math.max(0, index - 3);
    const windowSlice = sorted.slice(windowStart, index + 1);
    const movingAvg =
      windowSlice.reduce((acc, item) => acc + item[1].count, 0) /
      windowSlice.length;

    return {
      date,
      label: formatDateShort(date),
      count: stats.count,
      valorAoa: stats.valorAoa,
      movingAvg: Math.round(movingAvg * 10) / 10,
      isPeak: stats.count === maxCount,
      isLow: stats.count === minCount,
    };
  });
}

export function computeRubricaDistribution(
  records: CommunicationRecord[]
): RubricaDistributionPoint[] {
  if (records.length === 0) return [];

  const total = records.length;
  const map = new Map<
    string,
    { count: number; valorAoa: number; paidCount: number; zeroCount: number; maxAoa: number }
  >();

  for (const rec of records) {
    const prev = map.get(rec.rubrica) ?? {
      count: 0,
      valorAoa: 0,
      paidCount: 0,
      zeroCount: 0,
      maxAoa: 0,
    };
    prev.count += 1;
    prev.valorAoa = Math.round((prev.valorAoa + rec.valorAoa) * 100) / 100;
    if (rec.valorAoa > 0) {
      prev.paidCount += 1;
      if (rec.valorAoa > prev.maxAoa) prev.maxAoa = rec.valorAoa;
    } else {
      prev.zeroCount += 1;
    }
    map.set(rec.rubrica, prev);
  }

  return Array.from(map.entries())
    .map(([rubrica, stats]) => ({
      rubrica,
      count: stats.count,
      percentage: (stats.count / total) * 100,
      valorAoa: stats.valorAoa,
      paidCount: stats.paidCount,
      zeroCount: stats.zeroCount,
      maxAoa: Math.round(stats.maxAoa * 100) / 100,
    }))
    .sort((a, b) => b.count - a.count || a.rubrica.localeCompare(b.rubrica));
}

export function computeHourlyActivity(
  records: CommunicationRecord[]
): HourlyActivityPoint[] {
  const buckets = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    label: `${String(hour).padStart(2, "0")}h`,
    count: 0,
    valorAoa: 0,
  }));

  for (const rec of records) {
    if (rec.hora >= 0 && rec.hora <= 23) {
      buckets[rec.hora].count += 1;
      buckets[rec.hora].valorAoa =
        Math.round((buckets[rec.hora].valorAoa + rec.valorAoa) * 100) / 100;
    }
  }

  const total = records.length || 1;
  const maxCount = Math.max(...buckets.map((b) => b.count));

  return buckets.map((b) => ({
    ...b,
    percentage: (b.count / total) * 100,
    isPeak: maxCount > 0 && b.count === maxCount,
  }));
}

export function computeOriginActivity(
  records: CommunicationRecord[]
): OriginActivityPoint[] {
  if (records.length === 0) return [];

  const total = records.length;
  const map = new Map<
    string,
    {
      origemMasked: string;
      count: number;
      valorAoa: number;
      paidCount: number;
      zeroCount: number;
      destinations: Set<string>;
      rubricaCounts: Map<string, number>;
    }
  >();

  for (const rec of records) {
    let entry = map.get(rec.origemKey);
    if (!entry) {
      entry = {
        origemMasked: rec.origemMasked,
        count: 0,
        valorAoa: 0,
        paidCount: 0,
        zeroCount: 0,
        destinations: new Set<string>(),
        rubricaCounts: new Map<string, number>(),
      };
      map.set(rec.origemKey, entry);
    }

    entry.count += 1;
    entry.valorAoa = Math.round((entry.valorAoa + rec.valorAoa) * 100) / 100;
    if (rec.valorAoa > 0) entry.paidCount += 1;
    else entry.zeroCount += 1;
    entry.destinations.add(rec.destinoKey);
    entry.rubricaCounts.set(
      rec.rubrica,
      (entry.rubricaCounts.get(rec.rubrica) ?? 0) + 1
    );
  }

  return Array.from(map.entries())
    .map(([origemKey, entry]) => {
      let topRubrica = "—";
      let topCount = -1;
      for (const [rub, cnt] of entry.rubricaCounts.entries()) {
        if (cnt > topCount) {
          topCount = cnt;
          topRubrica = rub;
        }
      }

      return {
        origemKey,
        origemMasked: entry.origemMasked,
        count: entry.count,
        percentage: (entry.count / total) * 100,
        valorAoa: entry.valorAoa,
        paidCount: entry.paidCount,
        zeroCount: entry.zeroCount,
        distinctDestinations: entry.destinations.size,
        topRubrica,
      };
    })
    .sort((a, b) => b.count - a.count);
}

export function computeInsights(
  records: CommunicationRecord[]
): InsightCardData[] {
  if (records.length === 0) return [];

  const kpis = computeOverviewKPIs(records);
  const daily = computeDailyActivity(records);
  const rubricas = computeRubricaDistribution(records);
  const hourly = computeHourlyActivity(records);
  const origins = computeOriginActivity(records);

  const insights: InsightCardData[] = [];

  // 1. Rubrica com maior volume de actividade
  const topRubrica = rubricas[0];
  if (topRubrica) {
    insights.push({
      id: "top-rubrica-volume",
      category: "volume",
      title: "Rubrica com maior volume",
      value: topRubrica.rubrica,
      metricBadge: `${formatInteger(topRubrica.count)} registos (${formatPercent(topRubrica.percentage)})`,
      interpretation: `A rubrica ${topRubrica.rubrica} concentra a maior fatia da actividade no período filtrado, representando ${formatPercent(topRubrica.percentage)} do total de comunicações registadas.`,
      accentColor: "orange",
    });
  }

  // 2. Dia com maior número de comunicações
  const peakDay = [...daily].sort((a, b) => b.count - a.count)[0];
  if (peakDay) {
    const ratio =
      kpis.dailyAverage > 0 ? peakDay.count / kpis.dailyAverage : 1;
    insights.push({
      id: "peak-day",
      category: "temporal",
      title: "Dia de pico de actividade",
      value: formatDatePt(peakDay.date),
      metricBadge: `${formatInteger(peakDay.count)} comunicações`,
      interpretation: `Volume máximo diário observado, equivalente a ${ratio.toFixed(1).replace(".", ",")}× a média diária de ${formatInteger(Math.round(kpis.dailyAverage))} registos no conjunto seleccionado.`,
      accentColor: "amber",
    });
  }

  // 3. Horário com maior concentração de actividade
  const peakHour = [...hourly].sort((a, b) => b.count - a.count)[0];
  if (peakHour && peakHour.count > 0) {
    const nextHour = String((peakHour.hour + 1) % 24).padStart(2, "0");
    insights.push({
      id: "peak-hour",
      category: "temporal",
      title: "Faixa horária dominante",
      value: `${peakHour.label} – ${nextHour}h`,
      metricBadge: `${formatInteger(peakHour.count)} registos (${formatPercent(peakHour.percentage)})`,
      interpretation: `A maior concentração de eventos ocorre entre as ${String(peakHour.hour).padStart(2, "0")}:00 e as ${String(peakHour.hour).padStart(2, "0")}:59, evidenciando o período de maior intensidade operacional.`,
      accentColor: "sky",
    });
  }

  // 4. Número de origem com maior volume
  const topOrigin = origins[0];
  if (topOrigin) {
    insights.push({
      id: "top-origin",
      category: "rede",
      title: "Origem mais activa",
      value: topOrigin.origemMasked,
      metricBadge: `${formatInteger(topOrigin.count)} registos (${formatPercent(topOrigin.percentage)})`,
      interpretation: `Esta linha de origem lidera o volume de registos, alcançando ${formatInteger(topOrigin.distinctDestinations)} destinos distintos com predominância na rubrica ${topOrigin.topRubrica}.`,
      accentColor: "orange",
    });
  }

  // 5. Destino mais frequente
  const destMap = new Map<
    string,
    { masked: string; isService: boolean; count: number; rubricas: Set<string> }
  >();
  for (const rec of records) {
    const prev = destMap.get(rec.destinoKey) ?? {
      masked: rec.destinoMasked,
      isService: rec.destinoIsService,
      count: 0,
      rubricas: new Set<string>(),
    };
    prev.count += 1;
    prev.rubricas.add(rec.rubrica);
    destMap.set(rec.destinoKey, prev);
  }
  const sortedDests = Array.from(destMap.values()).sort(
    (a, b) => b.count - a.count
  );
  const topDest = sortedDests[0];
  const topPhoneDest = sortedDests.find((d) => !d.isService);

  if (topDest) {
    const secondaryNote =
      topDest.isService && topPhoneDest
        ? ` Entre contactos telefónicos mascarados, destaca-se ${topPhoneDest.masked} (${formatInteger(topPhoneDest.count)} registos).`
        : "";
    insights.push({
      id: "top-destination",
      category: "rede",
      title: "Destino mais frequente",
      value: topDest.masked,
      metricBadge: `${formatInteger(topDest.count)} ocorrências (${formatPercent((topDest.count / records.length) * 100)})`,
      interpretation: `Identificador de destino com maior recorrência nos registos analisados (${Array.from(topDest.rubricas).join(", ")}).${secondaryNote}`,
      accentColor: "violet",
    });
  }

  // 6. Rubrica com maior valor financeiro acumulado
  const topFinancialRubrica = [...rubricas].sort(
    (a, b) => b.valorAoa - a.valorAoa
  )[0];
  if (topFinancialRubrica && topFinancialRubrica.valorAoa > 0) {
    const finShare =
      kpis.totalValorAoa > 0
        ? (topFinancialRubrica.valorAoa / kpis.totalValorAoa) * 100
        : 0;
    insights.push({
      id: "top-financial-rubrica",
      category: "financeiro",
      title: "Maior valor acumulado por rubrica",
      value: `${topFinancialRubrica.rubrica} · ${formatAoa(topFinancialRubrica.valorAoa)}`,
      metricBadge: `${formatPercent(finShare)} do total facturado`,
      interpretation: `A rubrica ${topFinancialRubrica.rubrica} reúne ${formatInteger(topFinancialRubrica.paidCount)} registos com valor superior a zero, concentrando ${formatPercent(finShare)} do montante total em AOA.`,
      accentColor: "emerald",
    });
  } else {
    insights.push({
      id: "top-financial-rubrica",
      category: "financeiro",
      title: "Valor acumulado por rubrica",
      value: formatAoa(0),
      metricBadge: "Sem valores > 0 Kz no filtro",
      interpretation:
        "No recorte actualmente filtrado, todos os registos apresentam valor monetário registado igual a 0,00 Kz.",
      accentColor: "emerald",
    });
  }

  // 7. Percentagem de registos sem valor monetário
  const zeroPct =
    kpis.totalCommunications > 0
      ? (kpis.zeroValueCount / kpis.totalCommunications) * 100
      : 0;
  insights.push({
    id: "zero-value-ratio",
    category: "financeiro",
    title: "Registos com valor zero em AOA",
    value: formatPercent(zeroPct),
    metricBadge: `${formatInteger(kpis.zeroValueCount)} de ${formatInteger(kpis.totalCommunications)} registos`,
    interpretation: `${formatInteger(kpis.zeroValueCount)} registos constam com 0,00 Kz na coluna financeira (e ${formatInteger(kpis.nonZeroValueCount)} com valor superior a zero). O valor zero registado não implica necessariamente serviço gratuito.`,
    accentColor: "sky",
  });

  // 8. Maior valor individual registado
  let maxRecord: CommunicationRecord | null = null;
  for (const rec of records) {
    if (!maxRecord || rec.valorAoa > maxRecord.valorAoa) {
      maxRecord = rec;
    }
  }
  if (maxRecord && maxRecord.valorAoa > 0) {
    insights.push({
      id: "max-individual-record",
      category: "financeiro",
      title: "Maior valor individual registado",
      value: formatAoa(maxRecord.valorAoa),
      metricBadge: `Rubrica ${maxRecord.rubrica} · ${formatDatePt(maxRecord.data)}`,
      interpretation: `Registo isolado na linha ${maxRecord.origemMasked} às ${maxRecord.inicio} (${maxRecord.duracaoRaw}), correspondente a ${formatPercent((maxRecord.valorAoa / (kpis.totalValorAoa || 1)) * 100)} de todo o valor em AOA do recorte.`,
      accentColor: "rose",
    });
  }

  return insights;
}
