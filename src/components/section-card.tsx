"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SectionCardProps {
  title?: string;
  eyebrow?: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}

export function SectionCard({ title, eyebrow, subtitle, children, className }: SectionCardProps) {
  return (
    <section
      className={cn(
        "rounded-[28px] border border-white/10 bg-white/8 p-6 shadow-[0_20px_80px_-40px_rgba(12,18,31,0.85)] backdrop-blur-xl",
        className,
      )}
    >
      {(title || eyebrow || subtitle) && (
        <div className="mb-5">
          {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-200/75">{eyebrow}</p>}
          {title && <h3 className="mt-2 text-xl font-semibold text-white">{title}</h3>}
          {subtitle && <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">{subtitle}</p>}
        </div>
      )}
      {children}
    </section>
  );
}
