"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowDownRight,
  Sparkles,
  Activity,
  CalendarRange,
  Layers,
  Compass,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { TelecomNetworkVisual } from "./TelecomNetworkVisual";
import { formatDatePt, formatInteger } from "@/lib/formatters";
import { OriginActivityPoint, OverviewKPIs } from "@/types/communications";

interface HeroSectionProps {
  initialKpis: OverviewKPIs;
  rubricaCount: number;
  origins: OriginActivityPoint[];
  selectedOriginKey: string;
  onSelectOrigin: (originKey: string) => void;
}

export function HeroSection({
  initialKpis,
  rubricaCount,
  origins,
  selectedOriginKey,
  onSelectOrigin,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const copyY = useTransform(scrollYProgress, [0, 1], [0, 28]);
  const visualY = useTransform(scrollYProgress, [0, 1], [0, -24]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative overflow-hidden border-b border-slate-200/75 bg-gradient-to-b from-white via-[#F9FAFD] to-[#F4F6FB] pt-24 pb-20 sm:pt-32 sm:pb-28"
    >
      {/* Daylight Architectural Atmospheric Layers */}
      <div className="bg-telemetry-grid pointer-events-none absolute inset-0 opacity-70" />
      <div className="pointer-events-none absolute -top-44 left-1/2 h-[540px] w-[960px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,107,0,0.13)_0%,rgba(255,148,51,0.04)_44%,transparent_70%)] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 right-0 h-[380px] w-[540px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(14,165,233,0.11)_0%,transparent_70%)] blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Copy Column with subtle scroll depth */}
          <motion.div style={{ y: copyY }} className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="mb-6 inline-flex flex-wrap items-center gap-2.5 rounded-full border border-orange-200/90 bg-white/90 px-4 py-1.5 shadow-[0_4px_16px_-6px_rgba(255,107,0,0.2)] backdrop-blur-md"
            >
              
              <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-orange-700">
                DATA ANALYSIS ACTIVE
              </span>
              <span className="text-slate-300">•</span>
              <span className="font-mono text-[11px] font-medium text-slate-600">
                {initialKpis.periodStart && initialKpis.periodEnd
                  ? `${formatDatePt(initialKpis.periodStart)} – ${formatDatePt(initialKpis.periodEnd)}`
                  : "Período completo"}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.65rem] lg:leading-[1.06]"
            >
              Transformar comunicações em{" "}
              <span className="bg-gradient-to-r from-[#EA580C] via-[#FF6B00] to-[#F59E0B] bg-clip-text text-transparent">
                inteligência.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg"
            >
              Uma visão analítica e imersiva dos padrões de comunicação,
              utilização e consumo, através de dados reais que revelam
              oportunidades operacionais.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24 }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <Button
                size="lg"
                onClick={() => scrollToSection("overview")}
                className="group"
              >
                Explorar Dashboard
                <ArrowDownRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </Button>
              <Button
                size="lg"
                variant="secondary"
                onClick={() => scrollToSection("insights")}
              >
                Ver Insights
              </Button>
            </motion.div>

            {/* Real Data Telemetry Strip */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.34 }}
              className="mt-10 grid grid-cols-2 gap-3 border-t border-slate-200/80 pt-6 sm:grid-cols-4"
            >
              {[
                {
                  label: "Registos",
                  value: formatInteger(initialKpis.totalCommunications),
                  icon: Activity,
                  color: "text-orange-600",
                },
                {
                  label: "Dias activos",
                  value: String(initialKpis.analyzedDays),
                  icon: CalendarRange,
                  color: "text-sky-600",
                },
                {
                  label: "Rubricas",
                  value: String(rubricaCount),
                  icon: Layers,
                  color: "text-violet-600",
                },
                {
                  label: "Destinos",
                  value: formatInteger(initialKpis.distinctDestinations),
                  icon: Compass,
                  color: "text-emerald-600",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="group rounded-2xl border border-slate-200/80 bg-white/85 px-3.5 py-3 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-[0_10px_24px_-10px_rgba(15,23,42,0.12)]"
                  >
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                      <Icon className={`h-3.5 w-3.5 ${item.color}`} />
                      {item.label}
                    </p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-slate-900">
                      {item.value}
                    </p>
                  </div>
                );
              })}
            </motion.div>
          </motion.div>

          {/* Right Interactive Telecom Visual */}
          <motion.div
            style={{ y: visualY }}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="lg:col-span-5"
          >
            <TelecomNetworkVisual
              totalCommunications={initialKpis.totalCommunications}
              distinctDestinations={initialKpis.distinctDestinations}
              distinctOrigins={initialKpis.distinctOrigins}
              totalValorAoa={initialKpis.totalValorAoa}
              origins={origins}
              selectedOriginKey={selectedOriginKey}
              onSelectOrigin={onSelectOrigin}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
