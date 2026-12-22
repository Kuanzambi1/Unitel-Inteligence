"use client";

import React from "react";

interface TooltipEntry {
  name?: string;
  value?: number | string;
  color?: string;
  formattedValue?: string;
}

interface ChartTooltipProps {
  title: string;
  subtitle?: string;
  entries: TooltipEntry[];
}

export function ChartTooltipCard({
  title,
  subtitle,
  entries,
}: ChartTooltipProps) {
  return (
    <div className="min-w-[185px] rounded-2xl border border-slate-200/90 bg-white/95 px-3.5 py-2.5 text-xs shadow-[0_18px_40px_-14px_rgba(15,23,42,0.22)] backdrop-blur-xl">
      <div className="border-b border-slate-100 pb-1.5">
        <p className="font-semibold text-slate-900">{title}</p>
        {subtitle && (
          <p className="mt-0.5 text-[10px] font-medium text-slate-500">
            {subtitle}
          </p>
        )}
      </div>
      <div className="mt-2 space-y-1.5">
        {entries.map((entry, idx) => (
          <div
            key={`${entry.name}-${idx}`}
            className="flex items-center justify-between gap-4"
          >
            <span className="flex items-center gap-1.5 text-slate-600">
              {entry.color && (
                <span
                  className="h-2 w-2 rounded-full ring-2 ring-white"
                  style={{ backgroundColor: entry.color }}
                />
              )}
              {entry.name}
            </span>
            <span className="font-semibold tabular-nums text-slate-900">
              {entry.formattedValue ?? entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
