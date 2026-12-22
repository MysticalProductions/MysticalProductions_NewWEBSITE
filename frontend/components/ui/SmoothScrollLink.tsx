"use client";

import type { ReactNode } from "react";

export function SmoothScrollLink({
  targetId,
  durationMs = 950,
  offset = 88,
  className,
  children,
}: {
  targetId: string;
  durationMs?: number;
  offset?: number;
  className?: string;
  children: ReactNode;
}) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById(targetId);
    if (!el) return;
    e.preventDefault();

    const startY = window.scrollY;
    const targetY = el.getBoundingClientRect().top + window.scrollY - offset;
    const distance = targetY - startY;
    let startTime: number | null = null;

    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const step = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / durationMs, 1);
      window.scrollTo({
        top: startY + distance * easeOutCubic(progress),
        behavior: "instant",
      });
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };

  return (
    <a href={`#${targetId}`} onClick={handleClick} className={className}>
      {children}
    </a>
  );
}
