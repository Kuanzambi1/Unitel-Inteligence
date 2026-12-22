import React from "react";
import { Radio, ShieldCheck } from "lucide-react";
import { formatInteger } from "@/lib/formatters";

interface FooterProps {
  sourceFile: string;
  totalRows: number;
}

export function Footer({ sourceFile, totalRows }: FooterProps) {
  return (
    <footer className="relative z-10 mt-20 border-t border-slate-200/80 bg-white/75 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-orange-200 bg-orange-50 shadow-xs">
              <Radio className="h-4 w-4 text-[#FF6B00]" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-[0.14em] text-slate-900">
                UNITEL{" "}
                <span className="text-[#EA580C]">INTELLIGENCE</span>
              </p>
              <p className="text-xs text-slate-500">
                Telecom Data Analytics Experience
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start gap-2 md:items-end">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-slate-50/90 px-3.5 py-1.5 text-[11px] text-slate-700 shadow-2xs">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>
                Fonte:{" "}
                <code className="font-mono font-semibold text-orange-600">
                  {sourceFile}
                </code>{" "}
                · {formatInteger(totalRows)} registos preservados
              </span>
            </div>
            <p className="max-w-lg text-[11px] leading-relaxed text-slate-500 md:text-right">
              Experiência analítica demonstrativa. Todos os indicadores são
              calculados dinamicamente a partir dos dados reais da planilha, com
              mascaramento parcial de contactos telefónicos.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
