"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  DailyActivityPoint,
  HourlyActivityPoint,
  OriginActivityPoint,
  OverviewKPIs,
  RubricaDistributionPoint,
} from "@/types/communications";
import { TemporalEvolutionChart } from "./TemporalEvolutionChart";
import { RubricaDistributionChart } from "./RubricaDistributionChart";
import { HourlyDistributionChart } from "./HourlyDistributionChart";
import { FinancialDistributionChart } from "./FinancialDistributionChart";
import { OriginActivityChart } from "./OriginActivityChart";

interface CommunicationAnalyticsProps {
  daily: DailyActivityPoint[];
  rubricas: RubricaDistributionPoint[];
  hourly: HourlyActivityPoint[];
  origins: OriginActivityPoint[];
  kpis: OverviewKPIs;
  selectedRubrica: string;
  selectedOriginKey: string;
  onSelectRubrica: (rubrica: string) => void;
  onSelectOrigin: (originKey: string) => void;
}

export function CommunicationAnalytics({
  daily,
  rubricas,
  hourly,
  origins,
  kpis,
  selectedRubrica,
  selectedOriginKey,
  onSelectRubrica,
  onSelectOrigin,
}: CommunicationAnalyticsProps) {
  return (
    <section
      id="analytics"
      className="scroll-mt-36 mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8"
    >
      <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-600">
            Communication Analytics
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Visualizações Analíticas
          </h2>
        </div>
        <p className="max-w-lg text-xs leading-relaxed text-slate-500 sm:text-right">
          Explore padrões temporais, distribuição por rubrica, picos horários,
          concentração financeira e comportamento individual por linha de
          origem.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.48 }}
        className="grid grid-cols-1 gap-5 lg:grid-cols-2"
      >
        {/* 1. Temporal Evolution (full width 2 cols on desktop) */}
        <TemporalEvolutionChart data={daily} />

        {/* 2. Distribution by Rubrica */}
        <RubricaDistributionChart
          data={rubricas}
          selectedRubrica={selectedRubrica}
          onSelectRubrica={onSelectRubrica}
        />

        {/* 3. Distribution by Hour */}
        <HourlyDistributionChart data={hourly} />

        {/* 4. Financial Distribution */}
        <div className="col-span-1 lg:col-span-2 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-12">
            <FinancialDistributionChart rubricas={rubricas} kpis={kpis} />
          </div>
        </div>

        {/* 5. Origin Activity (full width 2 cols on desktop) */}
        <OriginActivityChart
          data={origins}
          selectedOriginKey={selectedOriginKey}
          onSelectOrigin={onSelectOrigin}
        />
      </motion.div>
    </section>
  );
}
