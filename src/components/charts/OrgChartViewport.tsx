"use client";

import { Lock, Maximize2, Minus, Plus, Unlock } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from "react";

export type DiagramNodeShape =
  | "process"
  | "terminal"
  | "decision"
  | "input-output";

export interface OrgChartViewportNode {
  id: string;
  label: string;
  left: number;
  top: number;
  width: number;
  minHeight: number;
  backgroundColor: string;
  borderColor: string;
  color: string;
  shape?: DiagramNodeShape;
  category?: string;
  description?: string;
}

export interface OrgChartViewportEdge {
  id: string;
  path: string;
  directed?: boolean;
  label?: string;
  labelX?: number;
  labelY?: number;
  color?: string;
}

interface OrgChartViewportProps {
  width: number;
  height: number;
  nodes: OrgChartViewportNode[];
  edges: OrgChartViewportEdge[];
  label: string;
  className?: string;
  diagramType?: "organization" | "flow";
  locale?: string;
}

interface ViewState {
  x: number;
  y: number;
  scale: number;
}

interface PointerPosition {
  x: number;
  y: number;
}

interface PinchGesture {
  distance: number;
  scale: number;
  worldX: number;
  worldY: number;
}

const MIN_SCALE = 0.02;
const MAX_SCALE = 2.2;
const VIEWPORT_PADDING = 36;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export default function OrgChartViewport({
  width,
  height,
  nodes,
  edges,
  label,
  className,
  diagramType = "organization",
  locale = "en-US",
}: OrgChartViewportProps) {
  const markerId = `diagram-arrow-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ pointerId: number; x: number; y: number } | null>(
    null,
  );
  const touchPointersRef = useRef(new Map<number, PointerPosition>());
  const pinchRef = useRef<PinchGesture | null>(null);
  const [view, setView] = useState<ViewState>({ x: 0, y: 0, scale: 1 });
  const [viewportSize, setViewportSize] = useState({ width: 0, height: 0 });
  const [locked, setLocked] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const fitToView = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport || width <= 0 || height <= 0) return;

    const bounds = viewport.getBoundingClientRect();
    const availableWidth = Math.max(bounds.width - VIEWPORT_PADDING * 2, 1);
    const availableHeight = Math.max(bounds.height - VIEWPORT_PADDING * 2, 1);
    const scale = clamp(
      Math.min(availableWidth / width, availableHeight / height, 1.5),
      MIN_SCALE,
      MAX_SCALE,
    );

    setViewportSize({ width: bounds.width, height: bounds.height });
    setView({
      x: (bounds.width - width * scale) / 2,
      y: (bounds.height - height * scale) / 2,
      scale,
    });
  }, [height, width]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const observer = new ResizeObserver(() => fitToView());
    observer.observe(viewport);
    fitToView();

    return () => observer.disconnect();
  }, [fitToView]);

  const zoomAt = useCallback(
    (nextScale: number, clientX?: number, clientY?: number) => {
      const viewport = viewportRef.current;
      if (!viewport) return;

      const bounds = viewport.getBoundingClientRect();
      const pointX =
        clientX === undefined ? bounds.width / 2 : clientX - bounds.left;
      const pointY =
        clientY === undefined ? bounds.height / 2 : clientY - bounds.top;

      setView((current) => {
        const scale = clamp(nextScale, MIN_SCALE, MAX_SCALE);
        const worldX = (pointX - current.x) / current.scale;
        const worldY = (pointY - current.y) / current.scale;

        return {
          x: pointX - worldX * scale,
          y: pointY - worldY * scale,
          scale,
        };
      });
    },
    [],
  );

  const handleWheel = (event: ReactWheelEvent<HTMLDivElement>) => {
    if (locked) return;
    event.preventDefault();
    const factor = event.deltaY > 0 ? 0.9 : 1.1;
    zoomAt(view.scale * factor, event.clientX, event.clientY);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (locked || event.button !== 0) return;

    if (event.pointerType === "touch") {
      touchPointersRef.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });

      if (touchPointersRef.current.size >= 2) {
        const [first, second] = Array.from(touchPointersRef.current.values());
        const bounds = event.currentTarget.getBoundingClientRect();
        const centerX = (first.x + second.x) / 2 - bounds.left;
        const centerY = (first.y + second.y) / 2 - bounds.top;

        pinchRef.current = {
          distance: Math.hypot(second.x - first.x, second.y - first.y),
          scale: view.scale,
          worldX: (centerX - view.x) / view.scale,
          worldY: (centerY - view.y) / view.scale,
        };
        dragRef.current = null;
        setIsDragging(false);
        event.currentTarget.setPointerCapture(event.pointerId);
        return;
      }
    }

    dragRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (locked) return;

    if (
      event.pointerType === "touch" &&
      touchPointersRef.current.has(event.pointerId)
    ) {
      touchPointersRef.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });

      if (touchPointersRef.current.size >= 2 && pinchRef.current) {
        event.preventDefault();
        const [first, second] = Array.from(touchPointersRef.current.values());
        const distance = Math.hypot(second.x - first.x, second.y - first.y);

        if (pinchRef.current.distance > 0) {
          const bounds = event.currentTarget.getBoundingClientRect();
          const centerX = (first.x + second.x) / 2 - bounds.left;
          const centerY = (first.y + second.y) / 2 - bounds.top;
          const scale = clamp(
            pinchRef.current.scale * (distance / pinchRef.current.distance),
            MIN_SCALE,
            MAX_SCALE,
          );

          setView({
            x: centerX - pinchRef.current.worldX * scale,
            y: centerY - pinchRef.current.worldY * scale,
            scale,
          });
        }

        return;
      }
    }

    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - drag.x;
    const deltaY = event.clientY - drag.y;
    dragRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    setView((current) => ({
      ...current,
      x: current.x + deltaX,
      y: current.y + deltaY,
    }));
  };

  const endPointerInteraction = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") {
      touchPointersRef.current.delete(event.pointerId);

      if (pinchRef.current) {
        pinchRef.current = null;
        const remainingPointer = touchPointersRef.current
          .entries()
          .next().value;

        if (remainingPointer) {
          const [pointerId, position] = remainingPointer;
          dragRef.current = { pointerId, ...position };
          setIsDragging(true);
          return;
        }
      }
    }

    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
      setIsDragging(false);
    }
  };

  const minimap = useMemo(() => {
    const mapWidth = 210;
    const mapHeight = 120;
    const scale = Math.min(mapWidth / width, mapHeight / height);
    const contentWidth = width * scale;
    const contentHeight = height * scale;
    const offsetX = (mapWidth - contentWidth) / 2;
    const offsetY = (mapHeight - contentHeight) / 2;
    const visibleX = clamp(-view.x / view.scale, 0, width);
    const visibleY = clamp(-view.y / view.scale, 0, height);
    const visibleWidth = Math.min(width, viewportSize.width / view.scale);
    const visibleHeight = Math.min(height, viewportSize.height / view.scale);

    return {
      mapWidth,
      mapHeight,
      scale,
      offsetX,
      offsetY,
      visibleX,
      visibleY,
      visibleWidth,
      visibleHeight,
    };
  }, [height, view, viewportSize, width]);

  const controlClass =
    "flex h-9 w-9 items-center justify-center border-b border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#caa43b] last:border-b-0";

  return (
    <div
      ref={viewportRef}
      className={`relative mt-6 flex flex-col h-[460px] w-full overflow-hidden rounded-xl border border-slate-200 bg-[#fbfcfe] sm:h-[560px] lg:h-[680px] ${className || ""} ${
        locked
          ? "cursor-default"
          : isDragging
            ? "cursor-grabbing"
            : "cursor-grab"
      }`}
      style={{ touchAction: locked ? "auto" : "none" }}
      role="region"
      aria-label={`${label} interactive ${diagramType === "flow" ? "flow" : "organization"} chart`}
      onDoubleClick={fitToView}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endPointerInteraction}
      onPointerCancel={endPointerInteraction}
      onLostPointerCapture={endPointerInteraction}
      onWheel={handleWheel}
    >
      {diagramType === "flow" ? (
        <div className="flex flex-wrap items-center gap-2.5 px-4 py-3 bg-slate-50 border-b border-slate-200 z-20">
          <div className="inline-flex items-center gap-2 rounded-md bg-[#16a34a] px-3 py-1.5 text-xs font-semibold text-white shadow-sm">
            <span className="h-2 w-4 rounded-full bg-white/90" />
            Start/End
          </div>
          <div className="inline-flex items-center gap-2 rounded-md bg-[#2563eb] px-3 py-1.5 text-xs font-semibold text-white shadow-sm">
            <span className="h-2.5 w-3.5 rounded-[2px] bg-white/90" />
            Process
          </div>
          <div className="inline-flex items-center gap-2 rounded-md bg-[#7c3aed] px-3 py-1.5 text-xs font-semibold text-white shadow-sm">
            <span className="h-2.5 w-2.5 rotate-45 bg-white/90" />
            Decision
          </div>
          <div className="inline-flex items-center gap-2 rounded-md bg-[#0891b2] px-3 py-1.5 text-xs font-semibold text-white shadow-sm">
            <span className="h-2.5 w-3.5 -skew-x-12 bg-white/90" />
            Input/Output
          </div>
        </div>
      ) : null}
      <div
        aria-hidden="true"
        className="absolute left-0 top-0"
        style={{
          width,
          height,
          transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})`,
          transformOrigin: "0 0",
          backgroundImage:
            "radial-gradient(circle, #d7deea 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      >
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox={`0 0 ${width} ${height}`}
          aria-hidden="true"
        >
          <defs>
            <marker
              id={markerId}
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#7b8da8" />
            </marker>
          </defs>
          {edges.map((edge) => (
            <g key={edge.id}>
              <path
                d={edge.path}
                fill="none"
                stroke={edge.color || "#aeb9ca"}
                strokeWidth={diagramType === "flow" ? "2" : "1.5"}
                markerEnd={edge.directed ? `url(#${markerId})` : undefined}
                vectorEffect="non-scaling-stroke"
              />
              {edge.label &&
              edge.labelX !== undefined &&
              edge.labelY !== undefined ? (
                <g transform={`translate(${edge.labelX} ${edge.labelY})`}>
                  <rect
                    x={-Math.max(12, edge.label.length * 3.5 + 6)}
                    y="-10"
                    width={Math.max(24, edge.label.length * 7 + 12)}
                    height="20"
                    rx="4"
                    fill="#ffffff"
                    stroke="#cbd5e1"
                    strokeWidth="1"
                    className="drop-shadow-sm"
                  />
                  <text
                    y="3.5"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill="#475569"
                  >
                    {edge.label}
                  </text>
                </g>
              ) : null}
            </g>
          ))}
        </svg>

        {nodes.map((node) => {
          const isInputOutput = node.shape === "input-output";

          const content = (
            <div
              className={`flex h-full w-full items-center justify-center px-4 py-2 text-center ${
                isInputOutput ? "skew-x-12" : ""
              }`}
            >
              <span className="text-xs sm:text-[13px] font-semibold leading-snug tracking-tight text-white drop-shadow-sm">
                {node.label}
              </span>
            </div>
          );

          if (node.shape === "decision") {
            return (
              <div
                key={node.id}
                className="absolute drop-shadow-sm transition-transform duration-200 hover:scale-[1.02]"
                style={{
                  left: node.left,
                  top: node.top,
                  width: node.width,
                  height: node.minHeight,
                  backgroundColor: node.borderColor,
                  clipPath: "polygon(50% 0, 100% 50%, 50% 100%, 0 50%)",
                  color: node.color,
                }}
              >
                <div
                  className="absolute inset-[2px] flex items-center justify-center"
                  style={{
                    backgroundColor: node.backgroundColor,
                    clipPath: "polygon(50% 0, 100% 50%, 50% 100%, 0 50%)",
                  }}
                >
                  {content}
                </div>
              </div>
            );
          }

          return (
            <div
              key={node.id}
              className={`absolute flex items-center justify-center text-center shadow-sm transition-transform duration-200 hover:scale-[1.02] ${
                node.shape === "terminal"
                  ? "rounded-full"
                  : node.shape === "input-output"
                    ? "-skew-x-12 rounded-sm"
                    : "rounded-md"
              }`}
              style={{
                left: node.left,
                top: node.top,
                width: node.width,
                minHeight: node.minHeight,
                backgroundColor: node.backgroundColor,
                borderColor: node.borderColor,
                color: node.color,
              }}
            >
              {content}
            </div>
          );
        })}
      </div>

      <div
        className="absolute bottom-4 left-4 z-10 overflow-hidden rounded-lg border border-slate-200 shadow-sm"
        onPointerDown={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className={controlClass}
          aria-label="Zoom in"
          title="Zoom in"
          onClick={() => zoomAt(view.scale * 1.2)}
        >
          <Plus size={18} />
        </button>
        <button
          type="button"
          className={controlClass}
          aria-label="Zoom out"
          title="Zoom out"
          onClick={() => zoomAt(view.scale / 1.2)}
        >
          <Minus size={18} />
        </button>
        <button
          type="button"
          className={controlClass}
          aria-label="Fit chart to view"
          title="Fit chart to view"
          onClick={fitToView}
        >
          <Maximize2 size={17} />
        </button>
        <button
          type="button"
          className={controlClass}
          aria-label={locked ? "Unlock chart" : "Lock chart"}
          title={locked ? "Unlock chart" : "Lock chart"}
          onClick={() => {
            if (!locked) {
              dragRef.current = null;
              touchPointersRef.current.clear();
              pinchRef.current = null;
              setIsDragging(false);
            }
            setLocked((current) => !current);
          }}
        >
          {locked ? <Lock size={17} /> : <Unlock size={17} />}
        </button>
      </div>

      <output className="sr-only" aria-live="polite">
        Chart zoom{" "}
        {new Intl.NumberFormat(locale).format(Math.round(view.scale * 100))}{" "}
        percent
      </output>

      <div className="pointer-events-none absolute bottom-4 right-4 hidden rounded-lg border border-slate-200 bg-white/95 p-2 shadow-sm sm:block">
        <svg
          width={minimap.mapWidth}
          height={minimap.mapHeight}
          viewBox={`0 0 ${minimap.mapWidth} ${minimap.mapHeight}`}
          aria-hidden="true"
        >
          {edges.map((edge) => (
            <path
              key={edge.id}
              d={edge.path}
              fill="none"
              stroke="#c7cfdb"
              strokeWidth="1"
              transform={`translate(${minimap.offsetX} ${minimap.offsetY}) scale(${minimap.scale})`}
            />
          ))}
          {nodes.map((node) => (
            <rect
              key={node.id}
              x={minimap.offsetX + node.left * minimap.scale}
              y={minimap.offsetY + node.top * minimap.scale}
              width={Math.max(node.width * minimap.scale, 4)}
              height={Math.max(node.minHeight * minimap.scale, 3)}
              rx="1.5"
              fill={node.backgroundColor}
            />
          ))}
          <rect
            x={minimap.offsetX + minimap.visibleX * minimap.scale}
            y={minimap.offsetY + minimap.visibleY * minimap.scale}
            width={Math.max(minimap.visibleWidth * minimap.scale, 2)}
            height={Math.max(minimap.visibleHeight * minimap.scale, 2)}
            fill="rgba(15, 46, 89, 0.08)"
            stroke="#0f2e59"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    </div>
  );
}
