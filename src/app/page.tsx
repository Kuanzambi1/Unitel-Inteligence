import React from "react";
import { loadCommunicationsDataset } from "@/lib/data-loader";
import { UnitelIntelligenceApp } from "@/components/dashboard/UnitelIntelligenceApp";

export const dynamic = "force-static";

export default function HomePage() {
  const { records, metadata } = loadCommunicationsDataset();

  return <UnitelIntelligenceApp records={records} metadata={metadata} />;
}
