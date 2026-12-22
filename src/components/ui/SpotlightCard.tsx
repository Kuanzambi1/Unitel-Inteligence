"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  topAccentClassName?: string;
  hoverSheenClassName?: string;
  delay?: number;
  onClick?: () => void;
}

export function SpotlightCard({
  children,
  className,
  spotlightColor = "rgba(255, 107, 0, 0.08)",
  topAccentClassName,
  hoverSheenClassName,
  delay = 0,
  onClick,
}: SpotlightCardProps) {
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      className={cn(
        "surface-card group relative overflow-hidden rounded-2xl transition-all duration-300 hover:border-orange-300/60 hover:shadow-[inset_0_1px_0_rgba(255,255,255,1),0_20px_44px_-16px_rgba(15,23,42,0.14),0_8px_20px_-10px_rgba(255,107,0,0.12)]",
        onClick && "cursor-pointer",
        className
      )}
    >
      {/* Flush card-edge persistent top accent bar (if provided) */}
      {topAccentClassName && (
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 z-20 h-[3px] bg-gradient-to-r opacity-90",
            topAccentClassName
          )}
        />
      )}

      {/* Flush card-edge hover sheen (if provided) */}
      {hoverSheenClassName && (
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] bg-gradient-to-r from-transparent via-orange-400/0 to-transparent transition-all duration-300",
            hoverSheenClassName
          )}
        />
      )}

      {/* Dynamic cursor-tracking luminous spotlight */}
      <div
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
        style={{
          opacity: isHovered ? 1 : 0,
          background: `radial-gradient(380px circle at ${coords.x}px ${coords.y}px, ${spotlightColor}, transparent 72%)`,
        }}
      />

      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
