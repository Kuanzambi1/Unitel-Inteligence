"use client";

import React, { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Download,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Database,
  Clock,
  HardDrive,
  MessageSquare,
  MinusCircle,
  Table2,
  X,
  Phone,
  Radio,
  ArrowRight,
  Layers,
  Filter,
  Calendar,
  Banknote,
  Eye,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CommunicationRecord,
  DatasetMetadata,
  GlobalFilters,
} from "@/types/communications";
import {
  formatAoa,
  formatDataVolume,
  formatDatePt,
  formatInteger,
  formatUtt,
} from "@/lib/formatters";
import { cn } from "@/lib/utils";

type SortField =
  | "data"
  | "origemMasked"
  | "destinoMasked"
  | "duracaoRaw"
  | "valorUtt"
  | "valorAoa"
  | "rubrica";

type SortDirection = "asc" | "desc";

interface RecordsTableProps {
  records: CommunicationRecord[];
  metadata: DatasetMetadata;
  globalFilters: GlobalFilters;
  onUpdateGlobalFilters: (next: GlobalFilters) => void;
}

function DurationCell({ record }: { record: CommunicationRecord }) {
  if (record.duracaoKind === "time") {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-slate-700">
        <Clock className="h-3 w-3 text-sky-600" />
        {record.duracaoRaw}
      </span>
    );
  }
  if (record.duracaoKind === "data_kb") {
    return (
      <span
        className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200/90 bg-sky-50 px-2 py-0.5 font-mono text-[11px] tabular-nums text-sky-800"
        title={`Original: ${record.duracaoRaw}`}
      >
        <HardDrive className="h-3 w-3 text-sky-600" />
        {record.duracaoRaw}
        {record.duracaoKb !== null && record.duracaoKb >= 1024 && (
          <span className="text-[10px] text-sky-600">
            ({formatDataVolume(record.duracaoKb)})
          </span>
        )}
      </span>
    );
  }
  if (record.duracaoKind === "message") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200/90 bg-violet-50 px-2 py-0.5 font-mono text-[11px] text-violet-800">
        <MessageSquare className="h-3 w-3 text-violet-600" />
        {record.duracaoRaw}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100/80 px-2 py-0.5 font-mono text-[11px] text-slate-500">
      <MinusCircle className="h-3 w-3 text-slate-400" />
      {record.duracaoRaw}
    </span>
  );
}

export function RecordsTable({
  records,
  metadata,
  globalFilters,
  onUpdateGlobalFilters,
}: RecordsTableProps) {
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<SortField>("data");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [inspectedRecord, setInspectedRecord] =
    useState<CommunicationRecord | null>(null);

  // Reset pagination whenever filters or search change
  useEffect(() => {
    setPage(1);
  }, [search, records.length, sortField, sortDirection, pageSize]);

  // Close drawer on Escape
  useEffect(() => {
    if (!inspectedRecord) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInspectedRecord(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inspectedRecord]);

  const searchedRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.origemMasked.toLowerCase().includes(q) ||
        r.destinoMasked.toLowerCase().includes(q) ||
        r.rubrica.toLowerCase().includes(q) ||
        r.data.includes(q) ||
        formatDatePt(r.data).includes(q) ||
        r.inicio.includes(q) ||
        r.duracaoRaw.toLowerCase().includes(q) ||
        String(r.valorAoa).includes(q)
    );
  }, [records, search]);

  const sortedRecords = useMemo(() => {
    const copy = [...searchedRecords];
    const dir = sortDirection === "asc" ? 1 : -1;

    copy.sort((a, b) => {
      switch (sortField) {
        case "data": {
          const cmpDate = a.data.localeCompare(b.data);
          if (cmpDate !== 0) return cmpDate * dir;
          return a.inicio.localeCompare(b.inicio) * dir;
        }
        case "origemMasked":
          return a.origemMasked.localeCompare(b.origemMasked) * dir;
        case "destinoMasked":
          return a.destinoMasked.localeCompare(b.destinoMasked) * dir;
        case "duracaoRaw": {
          if (a.duracaoKind === b.duracaoKind) {
            if (a.duracaoSeconds !== null && b.duracaoSeconds !== null) {
              return (a.duracaoSeconds - b.duracaoSeconds) * dir;
            }
            if (a.duracaoKb !== null && b.duracaoKb !== null) {
              return (a.duracaoKb - b.duracaoKb) * dir;
            }
          }
          return a.duracaoRaw.localeCompare(b.duracaoRaw) * dir;
        }
        case "valorUtt":
          return (a.valorUtt - b.valorUtt) * dir;
        case "valorAoa":
          return (a.valorAoa - b.valorAoa) * dir;
        case "rubrica":
          return a.rubrica.localeCompare(b.rubrica) * dir;
        default:
          return 0;
      }
    });

    return copy;
  }, [searchedRecords, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedRecords.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * pageSize;
  const paginatedRecords = sortedRecords.slice(pageStart, pageStart + pageSize);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection(field === "valorAoa" || field === "data" ? "desc" : "asc");
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3 w-3 opacity-45" />;
    }
    return sortDirection === "asc" ? (
      <ArrowUp className="h-3 w-3 text-[#EA580C]" />
    ) : (
      <ArrowDown className="h-3 w-3 text-[#EA580C]" />
    );
  };

  const handleExportCsv = () => {
    const headers = [
      "Origem (Mascarada)",
      "Destino (Mascarado)",
      "Data",
      "Hora",
      "Duracao",
      "Valor em UTT",
      "Valor em AOA",
      "Rubrica",
    ];

    const escapeCsv = (val: string | number) => {
      const s = String(val);
      if (s.includes(",") || s.includes('"') || s.includes("\n")) {
        return `"${s.replace(/"/g, '""')}"`;
      }
      return s;
    };

    const lines = [
      headers.join(","),
      ...sortedRecords.map((r) =>
        [
          escapeCsv(r.origemMasked),
          escapeCsv(r.destinoMasked),
          escapeCsv(r.data),
          escapeCsv(r.inicio),
          escapeCsv(r.duracaoRaw),
          r.valorUtt.toFixed(2),
          r.valorAoa.toFixed(2),
          escapeCsv(r.rubrica),
        ].join(",")
      ),
    ];

    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `unitel-intelligence-registos-${globalFilters.startDate}-a-${globalFilters.endDate}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="registos"
      className="scroll-mt-36 mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8"
    >
      <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-600">
            <Table2 className="h-3.5 w-3.5" />
            Communication Records
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Explorador de Registos
          </h2>
        </div>
        <p className="max-w-lg text-xs leading-relaxed text-slate-500 sm:text-right">
          Consulte, pesquise, ordene, inspeccione em detalhe clicando numa linha
          e exporte os registos com preservação integral dos formatos.
        </p>
      </div>

      <Card>
        <CardHeader className="border-b border-slate-200/80 pb-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <CardTitle className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-orange-200/80 bg-orange-50 text-orange-600">
                  <Database className="h-3.5 w-3.5" />
                </span>
                Detalhe de Comunicações
              </CardTitle>
              <Badge variant="secondary" className="tabular-nums">
                {formatInteger(sortedRecords.length)} registos encontrados
              </Badge>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Search input */}
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Pesquisar destino, rubrica, data..."
                  aria-label="Pesquisa global nos registos"
                  className="pl-8 pr-8 text-xs"
                />
                {search && (
                  <button
                    type="button"
                    aria-label="Limpar pesquisa"
                    onClick={() => setSearch("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Quick table-level synced filters */}
              <div className="w-[150px]">
                <Select
                  value={globalFilters.origemKey}
                  onValueChange={(val) =>
                    onUpdateGlobalFilters({ ...globalFilters, origemKey: val })
                  }
                >
                  <SelectTrigger aria-label="Origem na tabela">
                    <SelectValue placeholder="Origem" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todas origens</SelectItem>
                    {metadata.availableOrigins.map((o) => (
                      <SelectItem key={o.key} value={o.key}>
                        {o.masked}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="w-[135px]">
                <Select
                  value={globalFilters.rubrica}
                  onValueChange={(val) =>
                    onUpdateGlobalFilters({ ...globalFilters, rubrica: val })
                  }
                >
                  <SelectTrigger aria-label="Rubrica na tabela">
                    <SelectValue placeholder="Rubrica" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todas rubricas</SelectItem>
                    {metadata.availableRubricas.map((rub) => (
                      <SelectItem key={rub} value={rub}>
                        {rub}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={handleExportCsv}
                disabled={sortedRecords.length === 0}
                className="h-9 gap-1.5"
              >
                <Download className="h-3.5 w-3.5 text-[#EA580C]" />
                Exportar CSV
              </Button>
            </div>
          </div>
          <CardDescription className="mt-2">
            Clique em qualquer linha para abrir o painel de telemetria
            detalhada. Valores em KB correspondem a volume de tráfego; registos
            &ldquo;1 msg&rdquo; e &ldquo;No amount&rdquo; são preservados na sua
            forma original.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("origemMasked")}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer"
                  >
                    Origem {renderSortIcon("origemMasked")}
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("destinoMasked")}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer"
                  >
                    Destino {renderSortIcon("destinoMasked")}
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("data")}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer"
                  >
                    Data {renderSortIcon("data")}
                  </button>
                </TableHead>
                <TableHead>Hora</TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("duracaoRaw")}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer"
                  >
                    Duração / Volume {renderSortIcon("duracaoRaw")}
                  </button>
                </TableHead>
                <TableHead className="text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("valorUtt")}
                    className="ml-auto inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer"
                  >
                    Valor UTT {renderSortIcon("valorUtt")}
                  </button>
                </TableHead>
                <TableHead className="text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("valorAoa")}
                    className="ml-auto inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer"
                  >
                    Valor AOA {renderSortIcon("valorAoa")}
                  </button>
                </TableHead>
                <TableHead className="text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("rubrica")}
                    className="ml-auto inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer"
                  >
                    Rubrica {renderSortIcon("rubrica")}
                  </button>
                </TableHead>
                <TableHead className="w-10 text-right">
                  <span className="sr-only">Inspeccionar</span>
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {paginatedRecords.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={9}
                    className="h-36 text-center text-xs text-slate-500"
                  >
                    Nenhum registo corresponde aos critérios de pesquisa e
                    filtro actuais.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedRecords.map((rec) => {
                  const isInspected = inspectedRecord?.id === rec.id;
                  return (
                    <TableRow
                      key={rec.id}
                      onClick={() => setInspectedRecord(rec)}
                      className={cn(
                        "group cursor-pointer",
                        isInspected && "bg-orange-50/80"
                      )}
                    >
                      <TableCell className="font-mono text-xs font-semibold text-slate-800 whitespace-nowrap">
                        {rec.origemMasked}
                      </TableCell>
                      <TableCell className="font-mono text-xs whitespace-nowrap">
                        {rec.destinoIsService ? (
                          <span className="inline-flex items-center rounded-lg border border-sky-200/90 bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700">
                            {rec.destinoMasked}
                          </span>
                        ) : (
                          <span className="text-slate-600">
                            {rec.destinoMasked}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                        {formatDatePt(rec.data)}
                      </TableCell>
                      <TableCell className="font-mono text-xs tabular-nums text-slate-500 whitespace-nowrap">
                        {rec.inicio}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <DurationCell record={rec} />
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                        {formatUtt(rec.valorUtt)}
                      </TableCell>
                      <TableCell
                        className={cn(
                          "text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap",
                          rec.valorAoa > 0
                            ? "text-emerald-700"
                            : "text-slate-400"
                        )}
                      >
                        {formatAoa(rec.valorAoa)}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        <Badge
                          variant={rec.valorAoa > 0 ? "default" : "secondary"}
                          className="font-mono text-[10px]"
                        >
                          {rec.rubrica}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors group-hover:bg-orange-100/80 group-hover:text-orange-600">
                          <Eye className="h-3.5 w-3.5" />
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>

          {/* Pagination Bar */}
          <div className="flex flex-col gap-3 border-t border-slate-200/80 bg-slate-50/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="tabular-nums">
                A mostrar{" "}
                <strong className="text-slate-900">
                  {sortedRecords.length === 0 ? 0 : pageStart + 1}–
                  {Math.min(pageStart + pageSize, sortedRecords.length)}
                </strong>{" "}
                de{" "}
                <strong className="text-slate-900">
                  {formatInteger(sortedRecords.length)}
                </strong>
              </span>

              <div className="w-[95px]">
                <Select
                  value={String(pageSize)}
                  onValueChange={(v) => setPageSize(Number(v))}
                >
                  <SelectTrigger className="h-8 text-[11px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 / pág.</SelectItem>
                    <SelectItem value="30">30 / pág.</SelectItem>
                    <SelectItem value="50">50 / pág.</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setPage(1)}
                disabled={safePage <= 1}
                aria-label="Primeira página"
              >
                <ChevronsLeft className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                aria-label="Página anterior"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </Button>

              <span className="px-3 font-mono text-xs font-medium tabular-nums text-slate-700">
                Pág. {safePage} / {totalPages}
              </span>

              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
                aria-label="Próxima página"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setPage(totalPages)}
                disabled={safePage >= totalPages}
                aria-label="Última página"
              >
                <ChevronsRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Immersive Slide-Over Record Telemetry Inspector */}
      <AnimatePresence>
        {inspectedRecord && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setInspectedRecord(null)}
              className="fixed inset-0 z-50 bg-slate-900/25 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: "100%", opacity: 0.6 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0.6 }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              aria-label="Inspector de registo de comunicação"
              className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-slate-200/90 bg-white/95 shadow-[-24px_0_60px_-20px_rgba(15,23,42,0.22)] backdrop-blur-2xl"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-orange-200 bg-orange-50 text-orange-600">
                    <Radio className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-orange-600">
                      Telemetria do Registo
                    </p>
                    <h3 className="text-sm font-bold text-slate-900">
                      Evento #{inspectedRecord.id}
                    </h3>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setInspectedRecord(null)}
                  aria-label="Fechar inspector"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
                {/* Visual Route Card */}
                <div className="relative overflow-hidden rounded-2xl border border-orange-200/75 bg-gradient-to-br from-orange-50/80 via-white to-sky-50/70 p-4">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                    Fluxo de Comunicação
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-500">
                        <Phone className="h-3 w-3 text-orange-600" />
                        Origem
                      </span>
                      <p className="mt-0.5 truncate font-mono text-sm font-bold text-slate-900">
                        {inspectedRecord.origemMasked}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1 text-orange-500">
                      <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
                      <span className="h-px w-8 bg-gradient-to-r from-orange-400 to-sky-500" />
                      <ArrowRight className="h-4 w-4 text-sky-600" />
                    </div>

                    <div className="min-w-0 text-right">
                      <span className="inline-flex items-center justify-end gap-1 text-[10px] font-medium text-slate-500">
                        Destino
                      </span>
                      <p className="mt-0.5 truncate font-mono text-sm font-bold text-slate-900">
                        {inspectedRecord.destinoMasked}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Key Metadata Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/75 p-3.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                      <Calendar className="h-3.5 w-3.5 text-sky-600" />
                      Data &amp; Hora
                    </p>
                    <p className="mt-1 font-mono text-sm font-bold tabular-nums text-slate-900">
                      {formatDatePt(inspectedRecord.data)}
                    </p>
                    <p className="font-mono text-xs tabular-nums text-slate-500">
                      {inspectedRecord.inicio}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/75 p-3.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                      <Layers className="h-3.5 w-3.5 text-violet-600" />
                      Rubrica
                    </p>
                    <div className="mt-1.5">
                      <Badge
                        variant={
                          inspectedRecord.valorAoa > 0 ? "default" : "secondary"
                        }
                        className="font-mono text-xs"
                      >
                        {inspectedRecord.rubrica}
                      </Badge>
                    </div>
                  </div>

                  <div className="col-span-2 rounded-xl border border-slate-200/80 bg-slate-50/75 p-3.5">
                    <p className="text-[11px] font-medium text-slate-500">
                      Duração / Volume Original
                    </p>
                    <div className="mt-1.5">
                      <DurationCell record={inspectedRecord} />
                    </div>
                  </div>

                  <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/65 p-3.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                      <Banknote className="h-3.5 w-3.5" />
                      Valor em AOA
                    </p>
                    <p className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900">
                      {formatAoa(inspectedRecord.valorAoa)}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/75 p-3.5">
                    <p className="text-[11px] font-medium text-slate-500">
                      Valor em UTT
                    </p>
                    <p className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900">
                      {formatUtt(inspectedRecord.valorUtt)}
                    </p>
                  </div>
                </div>

                {/* Contextual Quick-Filter Actions */}
                <div className="space-y-2.5 border-t border-slate-200/80 pt-4">
                  <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                    <Filter className="h-3 w-3" />
                    Exploração Rápida
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="justify-start"
                      onClick={() => {
                        onUpdateGlobalFilters({
                          ...globalFilters,
                          origemKey: inspectedRecord.origemKey,
                        });
                        setInspectedRecord(null);
                      }}
                    >
                      <Phone className="h-3.5 w-3.5 text-orange-600" />
                      Filtrar dashboard pela origem{" "}
                      <span className="font-mono font-semibold">
                        {inspectedRecord.origemMasked}
                      </span>
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="justify-start"
                      onClick={() => {
                        onUpdateGlobalFilters({
                          ...globalFilters,
                          rubrica: inspectedRecord.rubrica,
                        });
                        setInspectedRecord(null);
                      }}
                    >
                      <Layers className="h-3.5 w-3.5 text-sky-600" />
                      Filtrar dashboard pela rubrica{" "}
                      <span className="font-mono font-semibold">
                        {inspectedRecord.rubrica}
                      </span>
                    </Button>
                  </div>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}
