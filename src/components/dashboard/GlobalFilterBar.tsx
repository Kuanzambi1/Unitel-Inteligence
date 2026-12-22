"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Filter,
  RotateCcw,
  Calendar,
  Phone,
  Layers,
  CheckCircle2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatasetMetadata, GlobalFilters } from "@/types/communications";
import { formatDatePt, formatInteger } from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface GlobalFilterBarProps {
  filters: GlobalFilters;
  metadata: DatasetMetadata;
  filteredCount: number;
  totalCount: number;
  onChange: (next: GlobalFilters) => void;
  onReset: () => void;
}

export function GlobalFilterBar({
  filters,
  metadata,
  filteredCount,
  totalCount,
  onChange,
  onReset,
}: GlobalFilterBarProps) {
  const isDateFiltered =
    filters.startDate !== metadata.minDate ||
    filters.endDate !== metadata.maxDate;
  const isOriginFiltered = filters.origemKey !== "ALL";
  const isRubricaFiltered = filters.rubrica !== "ALL";

  const activeFilterCount =
    (isDateFiltered ? 1 : 0) +
    (isOriginFiltered ? 1 : 0) +
    (isRubricaFiltered ? 1 : 0);

  const selectedOriginLabel = metadata.availableOrigins.find(
    (o) => o.key === filters.origemKey
  )?.masked;

  const applyPreset = (preset: "all" | "oct" | "nov" | "last7") => {
    if (preset === "all") {
      onChange({
        ...filters,
        startDate: metadata.minDate,
        endDate: metadata.maxDate,
      });
    } else if (preset === "oct") {
      onChange({
        ...filters,
        startDate: metadata.minDate,
        endDate: "2026-10-31",
      });
    } else if (preset === "nov") {
      onChange({
        ...filters,
        startDate: "2026-11-01",
        endDate: metadata.maxDate,
      });
    } else if (preset === "last7") {
      onChange({
        ...filters,
        startDate: "2026-11-24",
        endDate: metadata.maxDate,
      });
    }
  };

  return (
    <div className="sticky top-[68px] z-30 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="glass-panel rounded-2xl p-4">
        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
          {/* Header + active status */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-orange-200 bg-orange-50">
                <Filter className="h-3.5 w-3.5 text-[#FF6B00]" />
              </span>
              <span>Filtros Globais</span>
            </div>

            <Badge
              variant={activeFilterCount > 0 ? "default" : "secondary"}
              className="tabular-nums"
            >
              <CheckCircle2 className="h-3 w-3" />
              {formatInteger(filteredCount)} de {formatInteger(totalCount)}{" "}
              registos
            </Badge>

            {/* Quick period presets with animated spring indicator */}
            <div className="hidden items-center gap-1 rounded-lg border border-slate-200/80 bg-slate-100/75 p-0.5 xl:flex">
              {[
                { key: "all", label: "Tudo" },
                { key: "oct", label: "Out" },
                { key: "nov", label: "Nov" },
                { key: "last7", label: "7d" },
              ].map((p) => {
                const isActive =
                  (p.key === "all" && !isDateFiltered) ||
                  (p.key === "oct" &&
                    filters.startDate === metadata.minDate &&
                    filters.endDate === "2026-10-31") ||
                  (p.key === "nov" &&
                    filters.startDate === "2026-11-01" &&
                    filters.endDate === metadata.maxDate) ||
                  (p.key === "last7" &&
                    filters.startDate === "2026-11-24" &&
                    filters.endDate === metadata.maxDate);

                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() =>
                      applyPreset(p.key as "all" | "oct" | "nov" | "last7")
                    }
                    className={cn(
                      "relative rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer",
                      isActive
                        ? "text-orange-700"
                        : "text-slate-500 hover:text-slate-800"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="active-period-preset"
                        transition={{
                          type: "spring",
                          stiffness: 450,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-md bg-white shadow-2xs ring-1 ring-slate-200/80"
                      />
                    )}
                    <span className="relative z-10">{p.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filter controls */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
            {/* Period start / end */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white/95 px-2.5 py-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <input
                type="date"
                aria-label="Data inicial"
                value={filters.startDate}
                min={metadata.minDate}
                max={filters.endDate || metadata.maxDate}
                onChange={(e) =>
                  onChange({
                    ...filters,
                    startDate: e.target.value || metadata.minDate,
                  })
                }
                className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none tabular-nums"
              />
              <span className="text-xs text-slate-400">→</span>
              <input
                type="date"
                aria-label="Data final"
                value={filters.endDate}
                min={filters.startDate || metadata.minDate}
                max={metadata.maxDate}
                onChange={(e) =>
                  onChange({
                    ...filters,
                    endDate: e.target.value || metadata.maxDate,
                  })
                }
                className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none tabular-nums"
              />
            </div>

            {/* Origin Select */}
            <div className="min-w-[175px]">
              <Select
                value={filters.origemKey}
                onValueChange={(val) =>
                  onChange({ ...filters, origemKey: val })
                }
              >
                <SelectTrigger aria-label="Filtrar por origem">
                  <div className="flex items-center gap-1.5 truncate">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-orange-500" />
                    <SelectValue placeholder="Todas as origens" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">
                    Todas as origens ({metadata.availableOrigins.length})
                  </SelectItem>
                  {metadata.availableOrigins.map((origin) => (
                    <SelectItem key={origin.key} value={origin.key}>
                      {origin.masked}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Rubrica Select */}
            <div className="min-w-[165px]">
              <Select
                value={filters.rubrica}
                onValueChange={(val) => onChange({ ...filters, rubrica: val })}
              >
                <SelectTrigger aria-label="Filtrar por rubrica">
                  <div className="flex items-center gap-1.5 truncate">
                    <Layers className="h-3.5 w-3.5 shrink-0 text-sky-500" />
                    <SelectValue placeholder="Todas as rubricas" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">
                    Todas as rubricas ({metadata.availableRubricas.length})
                  </SelectItem>
                  {metadata.availableRubricas.map((rubrica) => (
                    <SelectItem key={rubrica} value={rubrica}>
                      Rubrica {rubrica}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Reset button */}
            <Button
              variant="outline"
              size="sm"
              onClick={onReset}
              disabled={activeFilterCount === 0}
              className="h-9 gap-1.5 px-3 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Limpar
            </Button>
          </div>
        </div>

        {/* Dismissible Active Filter Chips */}
        <AnimatePresence>
          {activeFilterCount > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200/75 pt-3 text-[11px]">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Recorte activo:
                </span>

                {isDateFiltered && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...filters,
                        startDate: metadata.minDate,
                        endDate: metadata.maxDate,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 font-medium text-orange-700 transition-colors hover:bg-orange-100 cursor-pointer"
                  >
                    Período: {formatDatePt(filters.startDate)} –{" "}
                    {formatDatePt(filters.endDate)}
                    <X className="h-3 w-3" />
                  </button>
                )}

                {isOriginFiltered && selectedOriginLabel && (
                  <button
                    type="button"
                    onClick={() => onChange({ ...filters, origemKey: "ALL" })}
                    className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 font-mono font-medium text-violet-700 transition-colors hover:bg-violet-100 cursor-pointer"
                  >
                    Origem: {selectedOriginLabel}
                    <X className="h-3 w-3" />
                  </button>
                )}

                {isRubricaFiltered && (
                  <button
                    type="button"
                    onClick={() => onChange({ ...filters, rubrica: "ALL" })}
                    className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 font-mono font-medium text-sky-700 transition-colors hover:bg-sky-100 cursor-pointer"
                  >
                    Rubrica: {filters.rubrica}
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
