"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Flame,
  Calendar,
  Clock,
  Smartphone,
  Target,
  Wallet,
  Percent,
  AlertCircle,
} from "lucide-react";
import { InsightCardData } from "@/types/communications";
import { Badge } from "@/components/ui/badge";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { cn } from "@/lib/utils";

interface InsightsSectionProps {
  insights: InsightCardData[];
}

const CATEGORY_TABS: {
  id: "all" | InsightCardData["category"];
  label: string;
}[] = [
  { id: "all", label: "Todos" },
  { id: "volume", label: "Volume" },
  { id: "temporal", label: "Temporal" },
  { id: "rede", label: "Rede" },
  { id: "financeiro", label: "Financeiro" },
];

const ACCENT_MAP: Record<
  InsightCardData["accentColor"],
  {
    border: string;
    iconBg: string;
    badge: string;
    bar: string;
    spotlight: string;
  }
> = {
  orange: {
    border: "hover:border-orange-300",
    iconBg: "border-orange-200/90 bg-orange-50 text-orange-600",
    badge: "border-orange-200/90 bg-orange-50 text-orange-700",
    bar: "from-[#FF6B00] to-[#FF9B42]",
    spotlight: "rgba(255, 107, 0, 0.08)",
  },
  amber: {
    border: "hover:border-amber-300",
    iconBg: "border-amber-200/90 bg-amber-50 text-amber-600",
    badge: "border-amber-200/90 bg-amber-50 text-amber-700",
    bar: "from-amber-500 to-orange-400",
    spotlight: "rgba(245, 158, 11, 0.08)",
  },
  sky: {
    border: "hover:border-sky-300",
    iconBg: "border-sky-200/90 bg-sky-50 text-sky-600",
    badge: "border-sky-200/90 bg-sky-50 text-sky-700",
    bar: "from-sky-500 to-cyan-400",
    spotlight: "rgba(14, 165, 233, 0.08)",
  },
  emerald: {
    border: "hover:border-emerald-300",
    iconBg: "border-emerald-200/90 bg-emerald-50 text-emerald-600",
    badge: "border-emerald-200/90 bg-emerald-50 text-emerald-700",
    bar: "from-emerald-500 to-teal-400",
    spotlight: "rgba(16, 185, 129, 0.08)",
  },
  violet: {
    border: "hover:border-violet-300",
    iconBg: "border-violet-200/90 bg-violet-50 text-violet-600",
    badge: "border-violet-200/90 bg-violet-50 text-violet-700",
    bar: "from-violet-500 to-indigo-500",
    spotlight: "rgba(139, 92, 246, 0.08)",
  },
  rose: {
    border: "hover:border-rose-300",
    iconBg: "border-rose-200/90 bg-rose-50 text-rose-600",
    badge: "border-rose-200/90 bg-rose-50 text-rose-700",
    bar: "from-rose-500 to-orange-400",
    spotlight: "rgba(244, 63, 94, 0.08)",
  },
};

function getInsightIcon(id: string) {
  switch (id) {
    case "top-rubrica-volume":
      return Flame;
    case "peak-day":
      return Calendar;
    case "peak-hour":
      return Clock;
    case "top-origin":
      return Smartphone;
    case "top-destination":
      return Target;
    case "top-financial-rubrica":
      return Wallet;
    case "zero-value-ratio":
      return Percent;
    case "max-individual-record":
      return AlertCircle;
    default:
      return Sparkles;
  }
}

export function InsightsSection({ insights }: InsightsSectionProps) {
  const [category, setCategory] = useState<"all" | InsightCardData["category"]>(
    "all"
  );

  const visibleInsights =
    category === "all"
      ? insights
      : insights.filter((item) => item.category === category);

  return (
    <section
      id="insights"
      className="scroll-mt-36 mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8"
    >
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-600">
            <Sparkles className="h-3.5 w-3.5" />
            Intelligence &amp; Insights
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Descobertas Automáticas dos Dados
          </h2>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-500">
            Indicadores sintetizados directamente a partir dos registos reais
            activos, sem inferências especulativas nem classificações externas.
          </p>
        </div>

        {/* Category filter with animated active pill */}
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/85 bg-slate-100/80 p-1 self-start sm:self-auto">
          {CATEGORY_TABS.map((tab) => {
            const isActive = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={cn(
                  "relative rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  isActive
                    ? "text-orange-700"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-insight-tab"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-white shadow-2xs ring-1 ring-slate-200/80"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {visibleInsights.length === 0 ? (
        <div className="flex h-44 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/60 text-xs text-slate-500">
          Nenhum insight disponível para os filtros seleccionados.
        </div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {visibleInsights.map((insight, index) => {
              const Icon = getInsightIcon(insight.id);
              const styles = ACCENT_MAP[insight.accentColor];
              return (
                <motion.div
                  key={insight.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className="h-full"
                >
                  <SpotlightCard
                    delay={index * 0.03}
                    spotlightColor={styles.spotlight}
                    topAccentClassName={styles.bar}
                    className={cn("flex h-full flex-col p-6 pt-7", styles.border)}
                  >
                    <div className="flex h-full flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                            {insight.category}
                          </span>
                          <div
                            className={cn(
                              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border shadow-2xs transition-transform duration-300 group-hover:scale-108",
                              styles.iconBg
                            )}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                        </div>

                        <h3 className="mt-3 text-xs font-semibold text-slate-600">
                          {insight.title}
                        </h3>

                        <p className="mt-1.5 text-xl font-bold tracking-tight tabular-nums text-slate-900">
                          {insight.value}
                        </p>

                        <div className="mt-2.5">
                          <Badge
                            className={cn(
                              "border text-[10px] font-medium tabular-nums",
                              styles.badge
                            )}
                          >
                            {insight.metricBadge}
                          </Badge>
                        </div>
                      </div>

                      <p className="mt-4 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-500">
                        {insight.interpretation}
                      </p>
                    </div>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
