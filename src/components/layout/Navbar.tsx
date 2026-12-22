"use client";

import React, { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Menu, X, Radio } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "analytics", label: "Analytics" },
  { id: "insights", label: "Insights" },
  { id: "registos", label: "Registos" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    NAV_ITEMS.forEach((item) => {
      const el = document.getElementById(item.id);
      if (!el) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(item.id);
            }
          });
        },
        { rootMargin: "-25% 0px -60% 0px", threshold: 0.05 }
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const scrollTo = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-slate-200/80 bg-white/82 backdrop-blur-2xl shadow-[0_8px_30px_-14px_rgba(15,23,42,0.12)]"
          : "bg-white/35 backdrop-blur-md"
      )}
    >
      {/* Top immersive reading progress ribbon */}
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-[#FF6B00] via-[#FF8A1F] to-sky-500"
      />

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="group flex items-center gap-3 focus:outline-none"
        >
         
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-[0.14em] text-slate-900">
              UNITEL{" "}
              <span className="bg-gradient-to-r from-[#EA580C] to-[#FF8A1F] bg-clip-text text-transparent">
                INTELLIGENCE
              </span>
            </span>
            <span className="text-[10px] font-medium tracking-[0.2em] text-slate-500 uppercase">
              Telecom Analytics
            </span>
          </div>
        </a>

        {/* Desktop Nav with spring sliding pill */}
        <nav className="hidden items-center gap-1 rounded-full border border-slate-200/85 bg-slate-100/75 p-1 backdrop-blur-md md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className={cn(
                  "relative rounded-full px-4 py-1.5 text-xs font-medium transition-colors duration-200 cursor-pointer",
                  isActive
                    ? "text-orange-700"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-nav-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full border border-orange-200/80 bg-white shadow-[0_2px_8px_-2px_rgba(15,23,42,0.08)]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>
        
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-slate-200/90 bg-white/95 px-4 pb-4 pt-2 backdrop-blur-2xl shadow-lg md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors",
                  activeSection === item.id
                    ? "bg-orange-50 text-orange-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2 border-t border-slate-200/70 pt-3">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-emerald-700">
              DATA ANALYSIS ACTIVE
            </span>
          </div>
        </div>
      )}
    </header>
  );
}
