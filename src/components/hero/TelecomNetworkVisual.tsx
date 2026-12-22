"use client";

import React, { useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import { formatAoa, formatInteger, formatPercent } from "@/lib/formatters";
import { OriginActivityPoint } from "@/types/communications";

interface TelecomNetworkVisualProps {
  totalCommunications: number;
  distinctDestinations: number;
  distinctOrigins: number;
  totalValorAoa: number;
  origins: OriginActivityPoint[];
  selectedOriginKey: string;
  onSelectOrigin: (originKey: string) => void;
}

const OUTER_NODES = [
  { id: "n1", cx: 92, cy: 76, r: 4.5, delay: 0.2, hubIdx: 0 },
  { id: "n2", cx: 378, cy: 62, r: 5, delay: 0.5, hubIdx: 1 },
  { id: "n3", cx: 432, cy: 174, r: 4, delay: 0.8, hubIdx: 1 },
  { id: "n4", cx: 392, cy: 312, r: 5, delay: 1.1, hubIdx: 2 },
  { id: "n5", cx: 245, cy: 368, r: 4.5, delay: 0.4, hubIdx: 2 },
  { id: "n6", cx: 76, cy: 298, r: 4.5, delay: 0.9, hubIdx: 3 },
  { id: "n7", cx: 48, cy: 184, r: 3.5, delay: 1.3, hubIdx: 3 },
  { id: "n8", cx: 230, cy: 36, r: 4, delay: 0.6, hubIdx: 0 },
];

const HUB_COORDS = [
  { id: "h1", cx: 180, cy: 150, color: "#FF6B00" },
  { id: "h2", cx: 300, cy: 146, color: "#0284C7" },
  { id: "h3", cx: 296, cy: 252, color: "#6366F1" },
  { id: "h4", cx: 180, cy: 252, color: "#059669" },
];

const SIGNAL_PATHS = [
  { d: "M 240 200 Q 150 130 92 76", hubIdx: 0 },
  { d: "M 240 200 Q 320 110 378 62", hubIdx: 1 },
  { d: "M 240 200 Q 350 170 432 174", hubIdx: 1 },
  { d: "M 240 200 Q 335 270 392 312", hubIdx: 2 },
  { d: "M 240 200 Q 250 295 245 368", hubIdx: 2 },
  { d: "M 240 200 Q 145 270 76 298", hubIdx: 3 },
  { d: "M 240 200 Q 130 198 48 184", hubIdx: 3 },
  { d: "M 240 200 Q 225 110 230 36", hubIdx: 0 },
];

export function TelecomNetworkVisual({
  totalCommunications,
  distinctDestinations,
  distinctOrigins,
  totalValorAoa,
  origins,
  selectedOriginKey,
  onSelectOrigin,
}: TelecomNetworkVisualProps) {
  const [hoveredHubIdx, setHoveredHubIdx] = useState<number | null>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 150, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 150, damping: 20 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [7, -7]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const floatShiftX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const floatShiftY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setHoveredHubIdx(null);
  };

  const activeOrigin =
    hoveredHubIdx !== null
      ? origins[hoveredHubIdx] ?? null
      : origins.find((o) => o.origemKey === selectedOriginKey) ?? null;

  const activeHubIndex =
    hoveredHubIdx !== null
      ? hoveredHubIdx
      : origins.findIndex((o) => o.origemKey === selectedOriginKey);

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 1000 }}
      className="relative mx-auto flex h-[410px] w-full max-w-[520px] items-center justify-center sm:h-[450px]"
    >
      {/* Luminous daylight orbital halo */}
      <div className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(255,107,0,0.16)_0%,rgba(14,165,233,0.09)_46%,transparent_72%)] blur-2xl" />

      {/* Interactive 3D Stage Card */}
      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative flex h-full w-full items-center justify-center rounded-[2rem] border border-white/90 bg-white/65 shadow-[inset_0_1px_0_rgba(255,255,255,1),0_24px_60px_-24px_rgba(15,23,42,0.16),0_8px_24px_-12px_rgba(255,107,0,0.14)] backdrop-blur-xl"
      >
        {/* Subtle inner radar dot backdrop */}
        <div className="bg-telemetry-dots pointer-events-none absolute inset-3 rounded-[1.5rem] opacity-55" />

        {/* Main SVG Network Constellation */}
        <svg
          viewBox="0 0 480 410"
          className="relative z-10 h-full w-full overflow-visible p-2"
          aria-label="Visualização interactiva de fluxos de telecomunicações"
        >
          <defs>
            <radialGradient id="coreGlowLight" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FF6B00" stopOpacity="0.32" />
              <stop offset="55%" stopColor="#FF8A1F" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#FF6B00" stopOpacity="0" />
            </radialGradient>
            <linearGradient
              id="signalGradLight"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#FF6B00" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#0284C7" stopOpacity="0.45" />
            </linearGradient>
          </defs>

          {/* Orbital radar rings */}
          <motion.circle
            cx="240"
            cy="200"
            r="164"
            fill="none"
            stroke="rgba(15,23,42,0.09)"
            strokeWidth="1"
            strokeDasharray="4 6"
            animate={{ rotate: 360 }}
            transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "240px 200px" }}
          />
          <motion.circle
            cx="240"
            cy="200"
            r="116"
            fill="none"
            stroke="rgba(255,107,0,0.24)"
            strokeWidth="1.1"
            strokeDasharray="10 8"
            animate={{ rotate: -360 }}
            transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "240px 200px" }}
          />
          <circle
            cx="240"
            cy="200"
            r="64"
            fill="rgba(255,255,255,0.45)"
            stroke="rgba(15,23,42,0.08)"
            strokeWidth="1"
          />

          {/* Inter-hub geometric mesh */}
          <polygon
            points="180,150 300,146 296,252 180,252"
            fill="rgba(255,107,0,0.045)"
            stroke="rgba(255,107,0,0.3)"
            strokeWidth="1.1"
          />

          {/* Curved data flow paths */}
          {SIGNAL_PATHS.map((path, idx) => {
            const isEmphasized =
              activeHubIndex === -1 || activeHubIndex === path.hubIdx;
            return (
              <g key={path.d}>
                <path
                  d={path.d}
                  fill="none"
                  stroke="url(#signalGradLight)"
                  strokeWidth={isEmphasized ? 1.5 : 1}
                  strokeOpacity={isEmphasized ? 0.52 : 0.16}
                />
                <motion.path
                  d={path.d}
                  fill="none"
                  stroke={idx % 2 === 0 ? "#FF6B00" : "#0284C7"}
                  strokeWidth={isEmphasized ? 2.4 : 1.3}
                  strokeOpacity={isEmphasized ? 0.95 : 0.25}
                  strokeLinecap="round"
                  strokeDasharray="14 180"
                  initial={{ strokeDashoffset: 194 }}
                  animate={{ strokeDashoffset: 0 }}
                  transition={{
                    duration: 2.6 + (idx % 3) * 0.65,
                    repeat: Infinity,
                    ease: "linear",
                    delay: idx * 0.28,
                  }}
                />
              </g>
            );
          })}

          {/* Outer destination nodes */}
          {OUTER_NODES.map((node) => {
            const isEmphasized =
              activeHubIndex === -1 || activeHubIndex === node.hubIdx;
            return (
              <g key={node.id} opacity={isEmphasized ? 1 : 0.35}>
                <motion.circle
                  cx={node.cx}
                  cy={node.cy}
                  r={node.r * 2.4}
                  fill="rgba(255,107,0,0.14)"
                  animate={{ scale: [1, 1.5, 1], opacity: [0.42, 0.08, 0.42] }}
                  transition={{
                    duration: 3.2,
                    repeat: Infinity,
                    delay: node.delay,
                    ease: "easeInOut",
                  }}
                  style={{ transformOrigin: `${node.cx}px ${node.cy}px` }}
                />
                <circle
                  cx={node.cx}
                  cy={node.cy}
                  r={node.r}
                  fill="#FFFFFF"
                  stroke="#FF6B00"
                  strokeWidth="1.8"
                />
              </g>
            );
          })}

          {/* 4 Interactive Origin Hub Nodes */}
          {HUB_COORDS.map((hub, i) => {
            const origin = origins[i];
            const isActive =
              hoveredHubIdx === i ||
              (origin && selectedOriginKey === origin.origemKey);

            return (
              <g
                key={hub.id}
                onMouseEnter={() => setHoveredHubIdx(i)}
                onMouseLeave={() => setHoveredHubIdx(null)}
                onClick={() => {
                  if (!origin) return;
                  onSelectOrigin(
                    selectedOriginKey === origin.origemKey
                      ? "ALL"
                      : origin.origemKey
                  );
                }}
                className={origin ? "cursor-pointer" : undefined}
              >
                <motion.circle
                  cx={hub.cx}
                  cy={hub.cy}
                  r={isActive ? 17 : 12}
                  fill={isActive ? "rgba(255,107,0,0.16)" : "rgba(255,255,255,0.85)"}
                  stroke={hub.color}
                  strokeOpacity={isActive ? 0.95 : 0.45}
                  strokeWidth={isActive ? 1.8 : 1.2}
                  animate={{ scale: isActive ? [1, 1.14, 1] : [1, 1.06, 1] }}
                  transition={{
                    duration: 2.4,
                    repeat: Infinity,
                    delay: i * 0.4,
                    ease: "easeInOut",
                  }}
                  style={{ transformOrigin: `${hub.cx}px ${hub.cy}px` }}
                />
                <circle
                  cx={hub.cx}
                  cy={hub.cy}
                  r={isActive ? 6.5 : 5}
                  fill={hub.color}
                  stroke="#FFFFFF"
                  strokeWidth="1.8"
                />
              </g>
            );
          })}

          {/* Central Telecom Intelligence Core */}
          <circle cx="240" cy="200" r="42" fill="url(#coreGlowLight)" />
          <motion.circle
            cx="240"
            cy="200"
            r="22"
            fill="#FFFFFF"
            stroke="#FF6B00"
            strokeWidth="2.4"
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "240px 200px" }}
          />
          <circle cx="240" cy="200" r="7" fill="#FF6B00" />
        </svg>

        {/* Interactive hint pill at bottom-left */}
        <div className="pointer-events-none absolute bottom-3.5 left-4 z-20 hidden items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/85 px-2.5 py-1 text-[10px] font-medium text-slate-500 shadow-2xs backdrop-blur-md sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
          Clique num nó para filtrar origem
        </div>
      </motion.div>

      {/* Floating Frosted Glass Telemetry Callouts with subtle depth parallax */}
      <motion.div
        style={{ x: floatShiftX, y: floatShiftY }}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="glass-panel absolute -left-2 top-5 z-20 rounded-2xl px-3.5 py-2.5 sm:left-0"
      >
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
          Volume Total
        </p>
        <p className="mt-0.5 text-base font-bold tabular-nums text-slate-900">
          {formatInteger(totalCommunications)}{" "}
          <span className="text-[11px] font-semibold text-orange-600">
            eventos
          </span>
        </p>
      </motion.div>

      <motion.div
        style={{ x: floatShiftX, y: floatShiftY }}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.35 }}
        className="glass-panel absolute -right-2 top-12 z-20 rounded-2xl px-3.5 py-2.5 sm:right-0"
      >
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
          Topologia
        </p>
        <p className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900">
          {distinctOrigins} origens →{" "}
          <span className="text-sky-600">{distinctDestinations} destinos</span>
        </p>
      </motion.div>

      {/* Dynamic Bottom-Right Callout: switches seamlessly when hovering/selecting an origin node */}
      <motion.div
        style={{ x: floatShiftX, y: floatShiftY }}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.45 }}
        className="glass-panel absolute -bottom-2 right-0 z-20 min-w-[188px] rounded-2xl border-orange-200/80 px-4 py-2.5 sm:right-3"
      >
        <AnimatePresence mode="wait">
          {activeOrigin ? (
            <motion.div
              key={activeOrigin.origemKey}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
            >
              <p className="flex items-center justify-between gap-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-orange-600">
                <span>Linha {activeOrigin.origemMasked}</span>
                <span>{formatPercent(activeOrigin.percentage, 0)}</span>
              </p>
              <p className="mt-0.5 text-sm font-bold tabular-nums text-slate-900">
                {formatInteger(activeOrigin.count)} registos ·{" "}
                <span className="text-emerald-600">
                  {formatAoa(activeOrigin.valorAoa)}
                </span>
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="total-aoa"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
            >
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                Montante Registado
              </p>
              <p className="mt-0.5 text-base font-bold tabular-nums text-orange-600">
                {formatAoa(totalValorAoa)}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
