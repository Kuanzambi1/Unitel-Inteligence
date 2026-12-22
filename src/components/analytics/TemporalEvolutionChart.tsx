"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceDot,
} from "recharts";
import { TrendingUp, ArrowUpRight, ArrowDownRight } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DailyActivityPoint } from "@/types/communications";
import {
  formatAoa,
  formatDatePt,
  formatDecimal,
  formatInteger,
} from "@/lib/formatters";
import { ChartTooltipCard } from "./ChartTooltip";
import { cn } from "@/lib/utils";

interface TemporalEvolutionChartProps {
  data: DailyActivityPoint[];
}

export function TemporalEvolutionChart({ data }: TemporalEvolutionChartProps) {
  const [metric, setMetric] = useState<"count" | "valorAoa">("count");

  const peakPoint =
    data.length > 0
      ? [...data].sort((a, b) => b.count - a.count)[0]
      : null;
  const lowPoint =
    data.length > 0
      ? [...data].sort((a, b) => a.count - b.count)[0]
      : null;

  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-orange-200/80 bg-orange-50 text-orange-600">
              <TrendingUp className="h-3.5 w-3.5" />
            </span>
            <CardTitle>Evolução Temporal Diária</CardTitle>
          </div>
          <CardDescription className="mt-1.5">
            Volume diário de comunicações com média móvel de tendência (4 dias)
            e identificação de picos e mínimos.
          </CardDescription>
        </div>

        {/* Mode toggle */}
        <div className="flex items-center gap-1 rounded-xl border border-slate-200/85 bg-slate-100/80 p-1 self-start">
          <button
            type="button"
            onClick={() => setMetric("count")}
            className={cn(
              "rounded-lg px-3 py-1 text-xs font-medium transition-all cursor-pointer",
              metric === "count"
                ? "bg-white text-orange-600 shadow-2xs ring-1 ring-slate-200/80"
                : "text-slate-500 hover:text-slate-800"
            )}
          >
            Comunicações
          </button>
          <button
            type="button"
            onClick={() => setMetric("valorAoa")}
            className={cn(
              "rounded-lg px-3 py-1 text-xs font-medium transition-all cursor-pointer",
              metric === "valorAoa"
                ? "bg-white text-emerald-700 shadow-2xs ring-1 ring-slate-200/80"
                : "text-slate-500 hover:text-slate-800"
            )}
          >
            Valor (AOA)
          </button>
        </div>
      </CardHeader>

      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-[300px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 text-xs text-slate-500">
            Sem registos para o período e filtros seleccionados.
          </div>
        ) : (
          <>
            {/* Peak & Low highlights */}
            <div className="mb-5 flex flex-wrap items-center gap-2.5">
              {peakPoint && (
                <Badge variant="default" className="py-1">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                  Pico: {formatDatePt(peakPoint.date)} ·{" "}
                  <strong className="tabular-nums">
                    {formatInteger(peakPoint.count)}
                  </strong>{" "}
                  registos
                </Badge>
              )}
              {lowPoint && (
                <Badge variant="info" className="py-1">
                  <ArrowDownRight className="h-3.5 w-3.5" />
                  Menor actividade: {formatDatePt(lowPoint.date)} ·{" "}
                  <strong className="tabular-nums">
                    {formatInteger(lowPoint.count)}
                  </strong>{" "}
                  {lowPoint.count === 1 ? "registo" : "registos"}
                </Badge>
              )}
              {metric === "count" && (
                <span className="ml-auto hidden items-center gap-4 text-[11px] font-medium text-slate-500 sm:flex">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#FF6B00]" />
                    Diário
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-0.5 w-4 rounded-full bg-sky-500" />
                    Tendência (MM4)
                  </span>
                </span>
              )}
            </div>

            <div className="h-[310px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={data}
                  margin={{ top: 12, right: 12, left: -12, bottom: 4 }}
                >
                  <defs>
                    <linearGradient
                      id="dailyOrangeFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#FF6B00"
                        stopOpacity={0.28}
                      />
                      <stop
                        offset="95%"
                        stopColor="#FF6B00"
                        stopOpacity={0.01}
                      />
                    </linearGradient>
                    <linearGradient
                      id="dailyEmeraldFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#059669"
                        stopOpacity={0.26}
                      />
                      <stop
                        offset="95%"
                        stopColor="#059669"
                        stopOpacity={0.01}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(15,23,42,0.065)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    stroke="#64748B"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={20}
                  />
                  <YAxis
                    stroke="#64748B"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) =>
                      metric === "valorAoa" ? `${v}` : `${v}`
                    }
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) {
                        return null;
                      }
                      const point = payload[0].payload as DailyActivityPoint;
                      return (
                        <ChartTooltipCard
                          title={formatDatePt(point.date)}
                          subtitle={
                            point.isPeak
                              ? "Dia de pico no recorte"
                              : point.isLow
                                ? "Dia de menor volume"
                                : undefined
                          }
                          entries={[
                            {
                              name: "Comunicações",
                              color: "#FF6B00",
                              formattedValue: formatInteger(point.count),
                            },
                            {
                              name: "Tendência (MM4)",
                              color: "#0284C7",
                              formattedValue: formatDecimal(point.movingAvg, 1),
                            },
                            {
                              name: "Valor em AOA",
                              color: "#059669",
                              formattedValue: formatAoa(point.valorAoa),
                            },
                          ]}
                        />
                      );
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey={metric}
                    stroke={metric === "count" ? "#EA580C" : "#059669"}
                    strokeWidth={2.4}
                    fill={
                      metric === "count"
                        ? "url(#dailyOrangeFill)"
                        : "url(#dailyEmeraldFill)"
                    }
                    activeDot={{
                      r: 5.5,
                      fill: metric === "count" ? "#FF6B00" : "#059669",
                      stroke: "#FFFFFF",
                      strokeWidth: 2.5,
                    }}
                  />
                  {metric === "count" && (
                    <Line
                      type="monotone"
                      dataKey="movingAvg"
                      stroke="#0284C7"
                      strokeWidth={1.9}
                      strokeDasharray="5 4"
                      dot={false}
                    />
                  )}
                  {metric === "count" && peakPoint && (
                    <ReferenceDot
                      x={peakPoint.label}
                      y={peakPoint.count}
                      r={5.5}
                      fill="#FF6B00"
                      stroke="#FFFFFF"
                      strokeWidth={2.5}
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
