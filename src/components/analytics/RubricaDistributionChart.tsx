"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import { Layers, BarChart3, PieChart as PieIcon } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RubricaDistributionPoint } from "@/types/communications";
import {
  formatAoa,
  formatInteger,
  formatPercent,
} from "@/lib/formatters";
import { ChartTooltipCard } from "./ChartTooltip";
import { cn } from "@/lib/utils";

const RUBRICA_PALETTE = [
  "#EA580C",
  "#F97316",
  "#0284C7",
  "#6366F1",
  "#059669",
  "#D97706",
  "#DB2777",
  "#0D9488",
  "#9333EA",
  "#E11D48",
];

interface RubricaDistributionChartProps {
  data: RubricaDistributionPoint[];
  selectedRubrica: string;
  onSelectRubrica: (rubrica: string) => void;
}

export function RubricaDistributionChart({
  data,
  selectedRubrica,
  onSelectRubrica,
}: RubricaDistributionChartProps) {
  const [view, setView] = useState<"bar" | "donut">("bar");

  const handleToggleRubrica = (rubrica: string) => {
    onSelectRubrica(selectedRubrica === rubrica ? "ALL" : rubrica);
  };

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-orange-200/80 bg-orange-50 text-orange-600">
              <Layers className="h-3.5 w-3.5" />
            </span>
            <CardTitle>Distribuição por Rubrica</CardTitle>
          </div>
          <CardDescription className="mt-1.5">
            Códigos originais da planilha por volume e quota. Clique numa
            rubrica para filtrar.
          </CardDescription>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-slate-200/85 bg-slate-100/80 p-1">
          <button
            type="button"
            aria-label="Vista de barras"
            onClick={() => setView("bar")}
            className={cn(
              "rounded-lg p-1.5 transition-all cursor-pointer",
              view === "bar"
                ? "bg-white text-orange-600 shadow-2xs ring-1 ring-slate-200/80"
                : "text-slate-500 hover:text-slate-900"
            )}
          >
            <BarChart3 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Vista donut"
            onClick={() => setView("donut")}
            className={cn(
              "rounded-lg p-1.5 transition-all cursor-pointer",
              view === "donut"
                ? "bg-white text-orange-600 shadow-2xs ring-1 ring-slate-200/80"
                : "text-slate-500 hover:text-slate-900"
            )}
          >
            <PieIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-4">
        {data.length === 0 ? (
          <div className="flex h-[280px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 text-xs text-slate-500">
            Sem dados disponíveis para os filtros actuais.
          </div>
        ) : (
          <>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                {view === "bar" ? (
                  <BarChart
                    data={data}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
                  >
                    <XAxis
                      type="number"
                      stroke="#64748B"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="rubrica"
                      stroke="#334155"
                      fontSize={11}
                      fontWeight={600}
                      tickLine={false}
                      axisLine={false}
                      width={46}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(15,23,42,0.035)" }}
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const item = payload[0]
                          .payload as RubricaDistributionPoint;
                        return (
                          <ChartTooltipCard
                            title={`Rubrica ${item.rubrica}`}
                            entries={[
                              {
                                name: "Quantidade",
                                color: "#EA580C",
                                formattedValue: formatInteger(item.count),
                              },
                              {
                                name: "Quota",
                                color: "#0284C7",
                                formattedValue: formatPercent(item.percentage),
                              },
                              {
                                name: "Valor em AOA",
                                color: "#059669",
                                formattedValue: formatAoa(item.valorAoa),
                              },
                            ]}
                          />
                        );
                      }}
                    />
                    <Bar
                      dataKey="count"
                      radius={[0, 6, 6, 0]}
                      barSize={16}
                      onClick={(entry) => {
                        if (entry?.rubrica) handleToggleRubrica(entry.rubrica);
                      }}
                      className="cursor-pointer"
                    >
                      {data.map((entry, idx) => {
                        const isSelected =
                          selectedRubrica === "ALL" ||
                          selectedRubrica === entry.rubrica;
                        return (
                          <Cell
                            key={entry.rubrica}
                            fill={RUBRICA_PALETTE[idx % RUBRICA_PALETTE.length]}
                            fillOpacity={isSelected ? 0.92 : 0.22}
                          />
                        );
                      })}
                    </Bar>
                  </BarChart>
                ) : (
                  <PieChart>
                    <Pie
                      data={data}
                      dataKey="count"
                      nameKey="rubrica"
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={102}
                      paddingAngle={2.5}
                      onClick={(entry) => {
                        if (entry?.rubrica) handleToggleRubrica(entry.rubrica);
                      }}
                      className="cursor-pointer"
                    >
                      {data.map((entry, idx) => (
                        <Cell
                          key={entry.rubrica}
                          fill={RUBRICA_PALETTE[idx % RUBRICA_PALETTE.length]}
                          stroke="#FFFFFF"
                          strokeWidth={2.5}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const item = payload[0]
                          .payload as RubricaDistributionPoint;
                        return (
                          <ChartTooltipCard
                            title={`Rubrica ${item.rubrica}`}
                            entries={[
                              {
                                name: "Quantidade",
                                color: "#EA580C",
                                formattedValue: formatInteger(item.count),
                              },
                              {
                                name: "Percentagem",
                                color: "#0284C7",
                                formattedValue: formatPercent(item.percentage),
                              },
                            ]}
                          />
                        );
                      }}
                    />
                  </PieChart>
                )}
              </ResponsiveContainer>
            </div>

            {/* Compact exact breakdown list (all rubricas with count & %) */}
            <div className="grid grid-cols-2 gap-1.5 border-t border-slate-100 pt-3 sm:grid-cols-2">
              {data.map((item, idx) => {
                const active = selectedRubrica === item.rubrica;
                return (
                  <button
                    key={item.rubrica}
                    type="button"
                    onClick={() => handleToggleRubrica(item.rubrica)}
                    className={cn(
                      "flex items-center justify-between rounded-xl border px-2.5 py-1.5 text-[11px] transition-all cursor-pointer",
                      active
                        ? "border-orange-300 bg-orange-50 text-orange-900 shadow-2xs"
                        : "border-slate-200/70 bg-slate-50/60 text-slate-600 hover:border-slate-300 hover:bg-white"
                    )}
                  >
                    <span className="flex items-center gap-1.5 font-mono font-semibold text-slate-800">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor:
                            RUBRICA_PALETTE[idx % RUBRICA_PALETTE.length],
                        }}
                      />
                      {item.rubrica}
                    </span>
                    <span className="tabular-nums text-slate-500">
                      <strong className="text-slate-900">
                        {formatInteger(item.count)}
                      </strong>{" "}
                      ({formatPercent(item.percentage, 1)})
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
