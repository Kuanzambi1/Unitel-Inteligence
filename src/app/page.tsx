import React from "react";
import { loadCommunicationsDataset } from "@/lib/data-loader";
import { UnitelIntelligenceApp } from "@/components/dashboard/UnitelIntelligenceApp";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const { records, metadata } = loadCommunicationsDataset();

  return <UnitelIntelligenceApp records={records} metadata={metadata} />;
}
