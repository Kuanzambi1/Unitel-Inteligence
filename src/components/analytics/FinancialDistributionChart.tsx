"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import { Wallet, Info } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { OverviewKPIs, RubricaDistributionPoint } from "@/types/communications";
import {
  formatAoa,
  formatInteger,
  formatPercent,
} from "@/lib/formatters";
import { ChartTooltipCard } from "./ChartTooltip";

const FINANCIAL_COLORS = [
  "#EA580C",
  "#059669",
  "#0284C7",
  "#D97706",
  "#7C3AED",
  "#DB2777",
];

interface FinancialDistributionChartProps {
  rubricas: RubricaDistributionPoint[];
  kpis: OverviewKPIs;
}

export function FinancialDistributionChart({
  rubricas,
  kpis,
}: FinancialDistributionChartProps) {
  const paidRubricas = [...rubricas]
    .filter((r) => r.valorAoa > 0)
    .sort((a, b) => b.valorAoa - a.valorAoa);

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-200/80 bg-emerald-50 text-emerald-600">
            <Wallet className="h-3.5 w-3.5" />
          </span>
          <CardTitle>Distribuição Financeira (AOA)</CardTitle>
        </div>
        <CardDescription className="mt-1.5">
          Montantes acumulados em Kwanza por rubrica, separando registos com
          valor superior a zero dos registos com valor zero.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-4">
        {/* Financial Summary Strip */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/75 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
              Acumulado
            </p>
            <p className="mt-1 text-sm font-bold tabular-nums text-slate-900">
              {formatAoa(kpis.totalValorAoa)}
            </p>
          </div>
          <div className="rounded-xl border border-orange-200/80 bg-orange-50/75 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-orange-700">
              Com Custo (&gt;0)
            </p>
            <p className="mt-1 text-sm font-bold tabular-nums text-slate-900">
              {formatInteger(kpis.nonZeroValueCount)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Valor Zero
            </p>
            <p className="mt-1 text-sm font-bold tabular-nums text-slate-800">
              {formatInteger(kpis.zeroValueCount)}
            </p>
          </div>
          <div className="rounded-xl border border-rose-200/80 bg-rose-50/75 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-rose-700">
              Maior Individual
            </p>
            <p className="mt-1 text-sm font-bold tabular-nums text-slate-900">
              {formatAoa(kpis.maxIndividualAoa)}
            </p>
          </div>
        </div>

        {/* Bar chart of rubricas with > 0 Kz */}
        {paidRubricas.length === 0 ? (
          <div className="flex h-[210px] flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 text-center text-xs text-slate-500">
            <p className="font-medium text-slate-700">
              Nenhum registo com valor superior a 0,00 Kz neste recorte.
            </p>
            <p className="text-[11px] text-slate-500">
              Todos os {formatInteger(kpis.totalCommunications)} registos
              filtrados constam com valor 0,00 Kz.
            </p>
          </div>
        ) : (
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={paidRubricas}
                layout="vertical"
                margin={{ top: 6, right: 20, left: 4, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(15,23,42,0.065)"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${v} Kz`}
                />
                <YAxis
                  type="category"
                  dataKey="rubrica"
                  stroke="#334155"
                  fontSize={11}
                  fontWeight={600}
                  tickLine={false}
                  axisLine={false}
                  width={48}
                />
                <Tooltip
                  cursor={{ fill: "rgba(15,23,42,0.035)" }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0]
                      .payload as RubricaDistributionPoint;
                    const share =
                      kpis.totalValorAoa > 0
                        ? (item.valorAoa / kpis.totalValorAoa) * 100
                        : 0;
                    return (
                      <ChartTooltipCard
                        title={`Rubrica ${item.rubrica}`}
                        subtitle={`${formatPercent(share)} do total em AOA`}
                        entries={[
                          {
                            name: "Acumulado",
                            color: "#059669",
                            formattedValue: formatAoa(item.valorAoa),
                          },
                          {
                            name: "Registos > 0 Kz",
                            color: "#EA580C",
                            formattedValue: formatInteger(item.paidCount),
                          },
                          {
                            name: "Registos 0 Kz",
                            color: "#64748B",
                            formattedValue: formatInteger(item.zeroCount),
                          },
                          {
                            name: "Máximo individual",
                            color: "#E11D48",
                            formattedValue: formatAoa(item.maxAoa),
                          },
                        ]}
                      />
                    );
                  }}
                />
                <Bar dataKey="valorAoa" radius={[0, 6, 6, 0]} barSize={22}>
                  {paidRubricas.map((entry, idx) => (
                    <Cell
                      key={entry.rubrica}
                      fill={FINANCIAL_COLORS[idx % FINANCIAL_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Integrity footnote */}
        <div className="flex items-start gap-2 rounded-xl border border-slate-200/75 bg-slate-50/80 px-3 py-2 text-[11px] text-slate-600">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
          <span>
            Apenas as rubricas com montante superior a 0,00 Kz são traçadas
            acima. Registos com valor zero podem reflectir inclusão em planos ou
            plafonds, sem assumir gratuitidade.
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
