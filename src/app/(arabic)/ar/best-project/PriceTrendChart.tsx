"use client";

import { useState, useRef, useCallback, useMemo } from "react";
import type { PriceTrendPoint } from "./BestProjectContent";
import { formatArabicNumber, toArabicDigits } from "@/utils/arabicFormat";

interface PriceTrendChartProps {
  data: PriceTrendPoint[];
  unit: string;
}

function formatNumber(n: number): string {
  return formatArabicNumber(Math.round(n));
}

function formatPercentage(value: number): string {
  return `${value >= 0 ? "+" : ""}${formatArabicNumber(value, 1)}٪`;
}

function formatMonth(dateStr: string): string {
  const [year, month] = dateStr.split("-");
  const months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  return `${months[parseInt(month, 10) - 1]} ${toArabicDigits(year.slice(2))}`;
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function niceStep(raw: number) {
  // 1,2,5 * 10^k step (clean axis)
  const pow = Math.pow(10, Math.floor(Math.log10(raw || 1)));
  const x = raw / pow;
  const m = x <= 1 ? 1 : x <= 2 ? 2 : x <= 5 ? 5 : 10;
  return m * pow;
}

export default function PriceTrendChart({ data, unit }: PriceTrendChartProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (!svgRef.current || data.length < 2) return;
      const rect = svgRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const ratio = mouseX / rect.width;
      const idx = Math.round(ratio * (data.length - 1));
      setHoverIndex(clamp(idx, 0, data.length - 1));
    },
    [data.length]
  );

  const series = useMemo(() => {
    if (!data || data.length === 0) return [];
    return data.map((d, i) => {
      const prev = i === 0 ? d.price : data[i - 1].price;
      const curr = d.price;
      const delta = i === 0 ? 0 : curr - prev;
      const pct = i === 0 ? null : (delta / (prev || 1)) * 100;
      return {
        i,
        curr,
        prev,
        delta,
        pct,
        up: i === 0 ? true : delta >= 0,
        tx_count: d.tx_count,
        date: d.date,
      };
    });
  }, [data]);

  if (!data || data.length < 2) {
    return (
      <div className="flex h-[120px] items-center justify-center text-[12px] text-[#999]">
        لا توجد بيانات كافية للاتجاه
      </div>
    );
  }

  const n = data.length;
  const activeIdx = hoverIndex ?? n - 1;
  const activeData = data[activeIdx];

  // Top pill = active vs previous
  const activePrev = activeIdx === 0 ? data[0].price : data[activeIdx - 1].price;
  const activeDelta = activeIdx === 0 ? 0 : activeData.price - activePrev;
  const activePct = activeIdx === 0 ? 0 : (activeDelta / (activePrev || 1)) * 100;
  const activeUp = activeIdx === 0 ? true : activeDelta >= 0;

  // ---- PRICE-based scaling (min/max) + axis ticks ----
  const prices = data.map((d) => d.price);
  const minP = Math.min(...prices);
  const maxP = Math.max(...prices);
  const rawRange = Math.max(1, maxP - minP);

  // add padding so bars don't stick to edges
  const pad = rawRange * 0.12;
  let minV = minP - pad;
  let maxV = maxP + pad;

  // clean tick step
  const TICKS = 4; // 4 segments -> 5 labels looks nice
  const step = niceStep((maxV - minV) / TICKS);
  minV = Math.floor(minV / step) * step;
  maxV = Math.ceil(maxV / step) * step;

  // SVG sizing
  const W = 340;
  const H = 130;

  const axisW = 44; // left y-axis labels space
  const padRight = 10;

  const padTop = 22;
  const padBottom = 26;

  const chartW = W - axisW - padRight;
  const chartH = H - padTop - padBottom;

  const baseY = padTop + chartH;

  const yOf = (val: number) => {
    const t = (val - minV) / Math.max(1, maxV - minV);
    return padTop + (1 - t) * chartH;
  };

  const slotW = chartW / n;
  const barW = Math.max(10, slotW * 0.58);

  // ensure first bar doesn't look "toy"
  const MIN_BAR_H = 10;

  return (
    <div className="w-full">
      {/* Top info bar */}
      <div className="mb-[6px] flex items-center justify-between gap-[8px] px-[2px]">
        <div className="flex items-center gap-[6px]">
          <span className="text-[13px] font-bold leading-[18px] text-[#000]">
            {formatNumber(activeData.price)} د.إ/{toArabicDigits(unit)}
          </span>

          <span
            className={`rounded-[4px] px-[6px] py-[1px] text-[10px] font-semibold leading-[16px] ${
              activeUp ? "bg-[#ECFDF5] text-[#16A34A]" : "bg-[#FEF2F2] text-[#DC2626]"
            }`}
          >
            {activeIdx === 0 ? "الأساس" : formatPercentage(activePct)}
          </span>
        </div>

        <span className="text-[11px] font-medium leading-[16px] text-[#999]">
          {formatMonth(activeData.date)} &middot; {formatNumber(activeData.tx_count)} معاملة
        </span>
      </div>

      <svg
        ref={svgRef}
        className="w-full cursor-crosshair"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverIndex(null)}
        style={{ height: 120 }}
      >
        {/* Y axis grid + labels */}
        {Array.from({ length: TICKS + 1 }).map((_, k) => {
          const v = minV + k * step;
          const y = yOf(v);
          return (
            <g key={k}>
              {/* grid line */}
              <line
                x1={axisW}
                y1={y}
                x2={W - padRight}
                y2={y}
                stroke="#F0F0F0"
                strokeWidth={1}
              />
              {/* label */}
              <text
                x={axisW - 6}
                y={y + 3}
                textAnchor="end"
                className="text-[9px] font-medium"
                fill="#A3A3A3"
              >
                {formatNumber(v)}
              </text>
            </g>
          );
        })}

        {/* Y-axis line */}
        <line x1={axisW} y1={padTop} x2={axisW} y2={baseY} stroke="#EAEAEA" strokeWidth={1.2} />

        {/* baseline */}
        <line x1={axisW} y1={baseY} x2={W - padRight} y2={baseY} stroke="#EFEFEF" strokeWidth={1.2} />

        {/* Bars: height by PRICE level, color by direction */}
        {series.map((b) => {
          const xCenter = axisW + b.i * slotW + slotW / 2;
          const x = xCenter - barW / 2;

          const isActive = b.i === activeIdx;

          const topY = yOf(b.curr);
          const h = Math.max(MIN_BAR_H, baseY - topY);

          const fill = b.up ? "#22C55E" : "#EF4444";

          const hitW = Math.max(barW, slotW * 0.9);

          return (
            <g key={b.i}>
              {/* hit area */}
              <rect x={xCenter - hitW / 2} y={padTop} width={hitW} height={chartH} fill="transparent" />

              {/* bar */}
              <rect
                x={x}
                y={baseY - h}
                width={barW}
                height={h}
                rx={6}
                fill={fill}
                opacity={isActive ? 0.95 : 0.72}
              />

              {/* % label above bar (direction info) */}
              {b.i !== 0 && (
                <text
                  x={xCenter}
                  y={baseY - h - 4}
                  textAnchor="middle"
                  className="text-[9px] font-semibold"
                  fill="#666"
                >
                  {formatPercentage(b.pct!)}
                </text>
              )}

              {/* Month label */}
              {(n <= 4 || b.i === 0 || b.i === n - 1 || b.i === Math.floor(n / 2)) && (
                <text
                  x={xCenter}
                  y={H - 5}
                  textAnchor="middle"
                  className="text-[9px] font-medium"
                  fill="#AAAAAA"
                >
                  {formatMonth(b.date)}
                </text>
              )}
            </g>
          );
        })}

        {/* Hover guide */}
        {hoverIndex !== null && (
          <line
            x1={axisW + activeIdx * slotW + slotW / 2}
            y1={padTop - 2}
            x2={axisW + activeIdx * slotW + slotW / 2}
            y2={baseY + 2}
            stroke="#000"
            strokeWidth={1}
            strokeDasharray="3 3"
            opacity={0.12}
          />
        )}

        {/* Tooltip chip */}
        {hoverIndex !== null && (
          <g>
            {(() => {
              const xCenter = axisW + activeIdx * slotW + slotW / 2;
              const chipW = 165;
              const chipH = 22;
              const cx = clamp(xCenter - chipW / 2, axisW, W - padRight - chipW);
              const cy = padTop + 4;

              const prev = activeIdx === 0 ? data[0].price : data[activeIdx - 1].price;
              const curr = data[activeIdx].price;
              const delta = activeIdx === 0 ? 0 : curr - prev;
              const pct = activeIdx === 0 ? null : (delta / (prev || 1)) * 100;

              const up = activeIdx === 0 ? true : delta >= 0;
              const bg = up ? "#ECFDF5" : "#FEF2F2";
              const fg = up ? "#16A34A" : "#DC2626";

              return (
                <>
                  <rect x={cx} y={cy} width={chipW} height={chipH} rx={6} fill={bg} stroke="#000" opacity={0.08} />
                  <text x={cx + 8} y={cy + 14} className="text-[9px] font-semibold" fill="#444">
                    {formatMonth(data[activeIdx].date)} • {formatNumber(data[activeIdx].tx_count)} معاملة
                  </text>
                  <text x={cx + chipW - 8} y={cy + 14} textAnchor="end" className="text-[9px] font-bold" fill={fg}>
                    {activeIdx === 0 ? "الأساس" : formatPercentage(pct!)}
                  </text>
                </>
              );
            })()}
          </g>
        )}
      </svg>
    </div>
  );
}
