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
import { Smartphone } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { OriginActivityPoint } from "@/types/communications";
import {
  formatAoa,
  formatInteger,
  formatPercent,
} from "@/lib/formatters";
import { ChartTooltipCard } from "./ChartTooltip";
import { cn } from "@/lib/utils";

const ORIGIN_COLORS = ["#EA580C", "#0284C7", "#6366F1", "#059669"];

interface OriginActivityChartProps {
  data: OriginActivityPoint[];
  selectedOriginKey: string;
  onSelectOrigin: (key: string) => void;
}

export function OriginActivityChart({
  data,
  selectedOriginKey,
  onSelectOrigin,
}: OriginActivityChartProps) {
  const toggleOrigin = (key: string) => {
    onSelectOrigin(selectedOriginKey === key ? "ALL" : key);
  };

  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-violet-200/80 bg-violet-50 text-violet-600">
              <Smartphone className="h-3.5 w-3.5" />
            </span>
            <CardTitle>Actividade por Número de Origem</CardTitle>
          </div>
          <CardDescription className="mt-1.5">
            Comparação entre as linhas de origem mascaradas por volume de
            comunicações, valor acumulado em AOA e alcance de destinos. Clique
            numa linha para filtrar.
          </CardDescription>
        </div>
        {selectedOriginKey !== "ALL" && (
          <Badge variant="default" className="self-start sm:self-auto">
            Filtro de origem activo
          </Badge>
        )}
      </CardHeader>

      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-[240px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 text-xs text-slate-500">
            Sem linhas de origem no recorte seleccionado.
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Comparative Bar Chart */}
            <div className="h-[260px] lg:col-span-6">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data}
                  margin={{ top: 10, right: 12, left: -12, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(15,23,42,0.065)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="origemMasked"
                    stroke="#475569"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#64748B"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(15,23,42,0.035)" }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const item = payload[0].payload as OriginActivityPoint;
                      return (
                        <ChartTooltipCard
                          title={`Linha ${item.origemMasked}`}
                          subtitle={`Rubrica principal: ${item.topRubrica}`}
                          entries={[
                            {
                              name: "Comunicações",
                              color: "#EA580C",
                              formattedValue: `${formatInteger(item.count)} (${formatPercent(item.percentage)})`,
                            },
                            {
                              name: "Valor em AOA",
                              color: "#059669",
                              formattedValue: formatAoa(item.valorAoa),
                            },
                            {
                              name: "Destinos distintos",
                              color: "#0284C7",
                              formattedValue: formatInteger(
                                item.distinctDestinations
                              ),
                            },
                            {
                              name: "Registos > 0 Kz",
                              color: "#D97706",
                              formattedValue: formatInteger(item.paidCount),
                            },
                          ]}
                        />
                      );
                    }}
                  />
                  <Bar
                    dataKey="count"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={56}
                    onClick={(entry) => {
                      if (entry?.origemKey) toggleOrigin(entry.origemKey);
                    }}
                    className="cursor-pointer"
                  >
                    {data.map((entry, idx) => {
                      const active =
                        selectedOriginKey === "ALL" ||
                        selectedOriginKey === entry.origemKey;
                      return (
                        <Cell
                          key={entry.origemKey}
                          fill={ORIGIN_COLORS[idx % ORIGIN_COLORS.length]}
                          fillOpacity={active ? 0.92 : 0.22}
                        />
                      );
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Origin Cards Grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-6">
              {data.map((item, idx) => {
                const isSelected = selectedOriginKey === item.origemKey;
                const accent = ORIGIN_COLORS[idx % ORIGIN_COLORS.length];
                return (
                  <button
                    key={item.origemKey}
                    type="button"
                    onClick={() => toggleOrigin(item.origemKey)}
                    className={cn(
                      "flex flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-200 cursor-pointer",
                      isSelected
                        ? "border-orange-300 bg-orange-50/75 shadow-[0_10px_28px_-12px_rgba(255,107,0,0.28)]"
                        : "border-slate-200/80 bg-slate-50/60 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:shadow-md"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 font-mono text-xs font-semibold text-slate-900">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: accent }}
                        />
                        {item.origemMasked}
                      </span>
                      <Badge variant="secondary" className="text-[10px]">
                        Top: {item.topRubrica}
                      </Badge>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                          Volume
                        </p>
                        <p className="mt-0.5 text-base font-bold tabular-nums text-slate-900">
                          {formatInteger(item.count)}
                          <span className="ml-1 text-[11px] font-normal text-slate-500">
                            ({formatPercent(item.percentage, 1)})
                          </span>
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                          Valor AOA
                        </p>
                        <p
                          className={cn(
                            "mt-0.5 text-sm font-bold tabular-nums",
                            item.valorAoa > 0
                              ? "text-emerald-700"
                              : "text-slate-400"
                          )}
                        >
                          {formatAoa(item.valorAoa)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2 text-[11px] text-slate-500">
                      <span>
                        {formatInteger(item.distinctDestinations)} destinos
                      </span>
                      <span>
                        {formatInteger(item.paidCount)} c/ custo ·{" "}
                        {formatInteger(item.zeroCount)} zero
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
