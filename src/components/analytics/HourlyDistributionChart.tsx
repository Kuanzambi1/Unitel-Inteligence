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
import { Clock } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HourlyActivityPoint } from "@/types/communications";
import {
  formatAoa,
  formatInteger,
  formatPercent,
} from "@/lib/formatters";
import { ChartTooltipCard } from "./ChartTooltip";

interface HourlyDistributionChartProps {
  data: HourlyActivityPoint[];
}

export function HourlyDistributionChart({
  data,
}: HourlyDistributionChartProps) {
  const totalCount = data.reduce((acc, item) => acc + item.count, 0);
  const peak = [...data].sort((a, b) => b.count - a.count)[0];

  const morning = data
    .filter((d) => d.hour >= 6 && d.hour < 12)
    .reduce((a, b) => a + b.count, 0);
  const afternoon = data
    .filter((d) => d.hour >= 12 && d.hour < 18)
    .reduce((a, b) => a + b.count, 0);
  const evening = totalCount - morning - afternoon;

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-sky-200/80 bg-sky-50 text-sky-600">
                <Clock className="h-3.5 w-3.5" />
              </span>
              <CardTitle>Distribuição por Horário</CardTitle>
            </div>
            <CardDescription className="mt-1.5">
              Concentração das comunicações ao longo das 24 horas do dia.
            </CardDescription>
          </div>
          {peak && peak.count > 0 && (
            <Badge variant="default" className="shrink-0">
              Pico: {peak.label} ({formatInteger(peak.count)})
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-4">
        {totalCount === 0 ? (
          <div className="flex h-[260px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 text-xs text-slate-500">
            Sem dados horários no recorte actual.
          </div>
        ) : (
          <>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data}
                  margin={{ top: 10, right: 8, left: -18, bottom: 2 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(15,23,42,0.065)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    stroke="#64748B"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    interval={2}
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
                      const item = payload[0].payload as HourlyActivityPoint;
                      const nextHour = String((item.hour + 1) % 24).padStart(
                        2,
                        "0"
                      );
                      return (
                        <ChartTooltipCard
                          title={`${String(item.hour).padStart(2, "0")}:00 – ${nextHour}:00`}
                          subtitle={
                            item.isPeak ? "Hora de maior volume" : undefined
                          }
                          entries={[
                            {
                              name: "Registos",
                              color: item.isPeak ? "#EA580C" : "#0284C7",
                              formattedValue: formatInteger(item.count),
                            },
                            {
                              name: "Participação",
                              color: "#7C3AED",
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
                  <Bar dataKey="count" radius={[5, 5, 0, 0]} maxBarSize={20}>
                    {data.map((entry) => {
                      const ratio =
                        peak && peak.count > 0 ? entry.count / peak.count : 0;
                      const fill = entry.isPeak
                        ? "#EA580C"
                        : ratio >= 0.65
                          ? "#FB923C"
                          : ratio >= 0.35
                            ? "#0EA5E9"
                            : "#CBD5E1";
                      return <Cell key={entry.hour} fill={fill} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Period bands summary */}
            <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
              {[
                {
                  label: "Manhã (06–11h)",
                  value: morning,
                  pct: (morning / totalCount) * 100,
                },
                {
                  label: "Tarde (12–17h)",
                  value: afternoon,
                  pct: (afternoon / totalCount) * 100,
                },
                {
                  label: "Noite/Madr.",
                  value: evening,
                  pct: (evening / totalCount) * 100,
                },
              ].map((band) => (
                <div
                  key={band.label}
                  className="rounded-xl border border-slate-200/75 bg-slate-50/75 px-2.5 py-2"
                >
                  <p className="text-[10px] font-medium text-slate-500">
                    {band.label}
                  </p>
                  <p className="mt-0.5 text-xs font-bold tabular-nums text-slate-900">
                    {formatInteger(band.value)}{" "}
                    <span className="font-normal text-slate-500">
                      ({formatPercent(band.pct, 0)})
                    </span>
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
