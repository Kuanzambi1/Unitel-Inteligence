"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Banknote,
  Compass,
  Smartphone,
  CalendarDays,
  Gauge,
} from "lucide-react";
import { OverviewKPIs } from "@/types/communications";
import { AnimatedCounter } from "./AnimatedCounter";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import {
  formatAoa,
  formatDatePt,
  formatDecimal,
  formatInteger,
  formatPercent,
  formatUtt,
} from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface ExecutiveOverviewProps {
  kpis: OverviewKPIs;
  totalDatasetRows: number;
}

export function ExecutiveOverview({
  kpis,
  totalDatasetRows,
}: ExecutiveOverviewProps) {
  const shareOfDataset =
    totalDatasetRows > 0
      ? (kpis.totalCommunications / totalDatasetRows) * 100
      : 0;
  const paidShare =
    kpis.totalCommunications > 0
      ? (kpis.nonZeroValueCount / kpis.totalCommunications) * 100
      : 0;
  const commsPerDest =
    kpis.distinctDestinations > 0
      ? kpis.totalCommunications / kpis.distinctDestinations
      : 0;

  const cards = [
    {
      id: "total-comms",
      title: "Total de Comunicações",
      value: kpis.totalCommunications,
      formatter: (v: number) => formatInteger(Math.round(v)),
      description: `${formatPercent(shareOfDataset)} do universo de ${formatInteger(totalDatasetRows)} registos`,
      badge: `${formatInteger(kpis.zeroValueCount)} com valor 0 Kz`,
      icon: Activity,
      barPct: Math.min(100, shareOfDataset),
      accent: "from-[#FF6B00] to-[#FF9B42]",
      iconBg: "border-orange-200/90 bg-orange-50 text-orange-600",
      spotlight: "rgba(255, 107, 0, 0.09)",
    },
    {
      id: "total-aoa",
      title: "Valor Total em AOA",
      value: kpis.totalValorAoa,
      formatter: (v: number) => formatAoa(v),
      description: `${formatUtt(kpis.totalValorUtt)} UTT acumulados · Máx. ${formatAoa(kpis.maxIndividualAoa)}`,
      badge: `${formatInteger(kpis.nonZeroValueCount)} registos > 0 Kz (${formatPercent(paidShare)})`,
      icon: Banknote,
      barPct: Math.max(8, Math.min(100, paidShare * 4)),
      accent: "from-emerald-500 to-teal-400",
      iconBg: "border-emerald-200/90 bg-emerald-50 text-emerald-600",
      spotlight: "rgba(16, 185, 129, 0.09)",
    },
    {
      id: "distinct-dest",
      title: "Destinos Distintos",
      value: kpis.distinctDestinations,
      formatter: (v: number) => formatInteger(Math.round(v)),
      description: `Média de ${formatDecimal(commsPerDest, 1)} registos por destino`,
      badge: "Alcance de rede",
      icon: Compass,
      barPct: Math.min(100, (kpis.distinctDestinations / 229) * 100),
      accent: "from-sky-500 to-cyan-400",
      iconBg: "border-sky-200/90 bg-sky-50 text-sky-600",
      spotlight: "rgba(14, 165, 233, 0.09)",
    },
    {
      id: "distinct-origins",
      title: "Números de Origem",
      value: kpis.distinctOrigins,
      formatter: (v: number) => formatInteger(Math.round(v)),
      description:
        kpis.distinctOrigins === 1
          ? "Linha individual em foco"
          : "Linhas activas com registos no período",
      badge: "Identidade protegida",
      icon: Smartphone,
      barPct: Math.min(100, (kpis.distinctOrigins / 4) * 100),
      accent: "from-violet-500 to-indigo-500",
      iconBg: "border-violet-200/90 bg-violet-50 text-violet-600",
      spotlight: "rgba(139, 92, 246, 0.09)",
    },
    {
      id: "analyzed-days",
      title: "Dias Analisados",
      value: kpis.analyzedDays,
      formatter: (v: number) => formatInteger(Math.round(v)),
      description:
        kpis.periodStart && kpis.periodEnd
          ? `${formatDatePt(kpis.periodStart)} a ${formatDatePt(kpis.periodEnd)}`
          : "Sem dias com registos",
      badge: "Cobertura temporal",
      icon: CalendarDays,
      barPct: Math.min(100, (kpis.analyzedDays / 37) * 100),
      accent: "from-amber-500 to-orange-400",
      iconBg: "border-amber-200/90 bg-amber-50 text-amber-600",
      spotlight: "rgba(245, 158, 11, 0.09)",
    },
    {
      id: "daily-avg",
      title: "Média Diária",
      value: kpis.dailyAverage,
      formatter: (v: number) => formatDecimal(v, 1),
      description: "Comunicações por dia com actividade registada",
      badge: "Cadência operacional",
      icon: Gauge,
      barPct: Math.min(100, (kpis.dailyAverage / 60) * 100),
      accent: "from-[#FF6B00] to-rose-500",
      iconBg: "border-rose-200/90 bg-rose-50 text-rose-600",
      spotlight: "rgba(244, 63, 94, 0.08)",
    },
  ];

  return (
    <section
      id="overview"
      className="scroll-mt-36 mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8"
    >
      <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-600">
            Executive Overview
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Indicadores Principais
          </h2>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-slate-500 sm:text-right">
          Métricas calculadas em tempo real sobre os dados filtrados da planilha
          de comunicações Unitel.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <SpotlightCard
              key={card.id}
              delay={index * 0.05}
              spotlightColor={card.spotlight}
              hoverSheenClassName="group-hover:via-orange-400/75"
              className="p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-slate-500">
                    {card.title}
                  </p>
                  <div className="text-2xl font-bold tracking-tight tabular-nums text-slate-900 sm:text-[1.78rem]">
                    <AnimatedCounter
                      value={card.value}
                      formatter={card.formatter}
                    />
                  </div>
                </div>

                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border shadow-2xs transition-transform duration-300 group-hover:scale-108",
                    card.iconBg
                  )}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                {card.description}
              </p>

              {/* Progress indicator + context badge */}
              <div className="mt-4 space-y-2">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(4, card.barPct)}%` }}
                    transition={{ duration: 0.65, ease: "easeOut" }}
                    className={cn(
                      "h-full rounded-full bg-gradient-to-r",
                      card.accent
                    )}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono font-medium text-slate-500">
                    {card.badge}
                  </span>
                </div>
              </div>
            </SpotlightCard>
          );
        })}
      </div>
    </section>
  );
}
