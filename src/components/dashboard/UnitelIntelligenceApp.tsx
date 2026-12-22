"use client";

import React, { useMemo, useState } from "react";
import { MotionConfig } from "framer-motion";
import {
  CommunicationRecord,
  DatasetMetadata,
  GlobalFilters,
} from "@/types/communications";
import {
  computeDailyActivity,
  computeHourlyActivity,
  computeInsights,
  computeOriginActivity,
  computeOverviewKPIs,
  computeRubricaDistribution,
  filterRecords,
} from "@/lib/analytics";
import { AmbientBackdrop } from "@/components/layout/AmbientBackdrop";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/hero/HeroSection";
import { GlobalFilterBar } from "@/components/dashboard/GlobalFilterBar";
import { ExecutiveOverview } from "@/components/dashboard/ExecutiveOverview";
import { CommunicationAnalytics } from "@/components/analytics/CommunicationAnalytics";
import { InsightsSection } from "@/components/insights/InsightsSection";
import { RecordsTable } from "@/components/records/RecordsTable";

interface UnitelIntelligenceAppProps {
  records: CommunicationRecord[];
  metadata: DatasetMetadata;
}

export function UnitelIntelligenceApp({
  records,
  metadata,
}: UnitelIntelligenceAppProps) {
  const defaultFilters: GlobalFilters = useMemo(
    () => ({
      startDate: metadata.minDate,
      endDate: metadata.maxDate,
      origemKey: "ALL",
      rubrica: "ALL",
    }),
    [metadata.minDate, metadata.maxDate]
  );

  const [filters, setFilters] = useState<GlobalFilters>(defaultFilters);

  const initialKpis = useMemo(() => computeOverviewKPIs(records), [records]);
  const initialOrigins = useMemo(
    () => computeOriginActivity(records),
    [records]
  );

  const filteredRecords = useMemo(
    () => filterRecords(records, filters),
    [records, filters]
  );

  const kpis = useMemo(
    () => computeOverviewKPIs(filteredRecords),
    [filteredRecords]
  );

  const dailyActivity = useMemo(
    () => computeDailyActivity(filteredRecords),
    [filteredRecords]
  );

  const rubricaDistribution = useMemo(
    () => computeRubricaDistribution(filteredRecords),
    [filteredRecords]
  );

  const hourlyActivity = useMemo(
    () => computeHourlyActivity(filteredRecords),
    [filteredRecords]
  );

  const originActivity = useMemo(
    () => computeOriginActivity(filteredRecords),
    [filteredRecords]
  );

  const insights = useMemo(
    () => computeInsights(filteredRecords),
    [filteredRecords]
  );

  const handleResetFilters = () => {
    setFilters(defaultFilters);
  };

  const handleSelectOriginFromHero = (origemKey: string) => {
    setFilters((prev) => ({ ...prev, origemKey }));
    if (origemKey !== "ALL") {
      const el = document.getElementById("overview");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#F7F8FC] text-slate-900">
        <AmbientBackdrop />
        <Navbar />

        <main className="relative z-10">
          <HeroSection
            initialKpis={initialKpis}
            rubricaCount={metadata.availableRubricas.length}
            origins={initialOrigins}
            selectedOriginKey={filters.origemKey}
            onSelectOrigin={handleSelectOriginFromHero}
          />

          {/* Sticky Interactive Filter Bar */}
          <div className="-mt-8 relative z-30">
            <GlobalFilterBar
              filters={filters}
              metadata={metadata}
              filteredCount={filteredRecords.length}
              totalCount={records.length}
              onChange={setFilters}
              onReset={handleResetFilters}
            />
          </div>

          <ExecutiveOverview
            kpis={kpis}
            totalDatasetRows={records.length}
          />

          <CommunicationAnalytics
            daily={dailyActivity}
            rubricas={rubricaDistribution}
            hourly={hourlyActivity}
            origins={originActivity}
            kpis={kpis}
            selectedRubrica={filters.rubrica}
            selectedOriginKey={filters.origemKey}
            onSelectRubrica={(rubrica) =>
              setFilters((prev) => ({ ...prev, rubrica }))
            }
            onSelectOrigin={(origemKey) =>
              setFilters((prev) => ({ ...prev, origemKey }))
            }
          />

          <InsightsSection insights={insights} />

          <RecordsTable
            records={filteredRecords}
            metadata={metadata}
            globalFilters={filters}
            onUpdateGlobalFilters={setFilters}
          />
        </main>

        <Footer
          sourceFile={metadata.sourceFile}
          totalRows={metadata.totalRawRows}
        />
      </div>
    </MotionConfig>
  );
}
