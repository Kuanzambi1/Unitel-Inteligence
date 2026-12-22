"use client";

import React from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export function AmbientBackdrop() {
  const { scrollYProgress } = useScroll();
  const warmOrbY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const skyOrbY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const violetOrbY = useTransform(scrollYProgress, [0, 1], [0, 90]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle architectural dot canvas */}
      <div className="bg-telemetry-dots absolute inset-0 opacity-55" />

      {/* Warm Unitel sunlight glow */}
      <motion.div
        style={{ y: warmOrbY }}
        className="absolute -top-48 left-[12%] h-[620px] w-[760px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,107,0,0.11)_0%,rgba(255,148,51,0.04)_44%,transparent_72%)] blur-3xl"
      />

      {/* Cool daylight sky glow */}
      <motion.div
        style={{ y: skyOrbY }}
        className="absolute top-[28%] -right-32 h-[540px] w-[620px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(14,165,233,0.085)_0%,rgba(56,189,248,0.03)_45%,transparent_70%)] blur-3xl"
      />

      {/* Soft rose/indigo atmospheric wash lower down */}
      <motion.div
        style={{ y: violetOrbY }}
        className="absolute bottom-[-12%] left-[18%] h-[460px] w-[660px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.065)_0%,rgba(255,107,0,0.035)_45%,transparent_72%)] blur-3xl"
      />
    </div>
  );
}
