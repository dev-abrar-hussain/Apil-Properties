import type {
  BaseChartProps,
  ChartData,
  OrgChartEdge,
  OrgChartNode,
  OrgChartNodeData,
} from "./types";
import { decodeHtmlContentEntities } from "@/utils/htmlEntities";
import ChartDatasetJsonLd from "./ChartDatasetJsonLd";
import OrgChartViewport, {
  type DiagramNodeShape,
  type OrgChartViewportEdge,
  type OrgChartViewportNode,
} from "./OrgChartViewport";
import {
  cx,
  localizeChartText,
  resolveChartData,
  resolveChartId,
  resolveChartTitle,
} from "./utils";

const PROCESS_WIDTH = 320;
const PROCESS_HEIGHT = 48;
const DECISION_HEIGHT = 80;
const TERMINAL_HEIGHT = 48;
const PADDING = 80;

const ROW_STEP = 110;
const COL_STEP = 440;

interface NormalizedFlowNode {
  id: string;
  label: string;
  description?: string;
  category: string;
  shape: DiagramNodeShape;
  color: string;
  borderColor: string;
  textColor: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface NormalizedFlowEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
}

interface FlowBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function isValidHexColor(value?: string | null): value is string {
  return Boolean(value && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value));
}

function normalizeHexColor(value: string): string {
  if (value.length === 4) {
    return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
  }

  return value;
}

function getReadableTextColor(backgroundColor: string): string {
  const normalized = normalizeHexColor(backgroundColor).replace("#", "");
  const red = parseInt(normalized.slice(0, 2), 16);
  const green = parseInt(normalized.slice(2, 4), 16);
  const blue = parseInt(normalized.slice(4, 6), 16);
  const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;

  return luminance > 0.62 ? "#0f2e59" : "#ffffff";
}

function getNodeData(node: OrgChartNode): OrgChartNodeData {
  if (typeof node.data === "string") return { name: node.data };
  return isRecord(node.data) ? (node.data as OrgChartNodeData) : {};
}

function getNodeShape(node: OrgChartNode): DiagramNodeShape {
  const data = getNodeData(node);
  const rawType = [data.shape, data.nodeType, data.kind, data.type, node.type]
    .map(asString)
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (/decision|condition|gateway|diamond/.test(rawType)) return "decision";
  if (/input|output|data|parallelogram/.test(rawType)) return "input-output";
  if (/start|end|terminal|terminator/.test(rawType)) return "terminal";

  return "process";
}

function getShapeDefaults(shape: DiagramNodeShape) {
  switch (shape) {
    case "terminal":
      return {
        category: "Start / End",
        backgroundColor: "#16a34a",
        borderColor: "#15803d",
        textColor: "#ffffff",
        width: PROCESS_WIDTH,
        height: TERMINAL_HEIGHT,
      };
    case "decision":
      return {
        category: "Decision",
        backgroundColor: "#7c3aed",
        borderColor: "#6d28d9",
        textColor: "#ffffff",
        width: PROCESS_WIDTH,
        height: DECISION_HEIGHT,
      };
    case "input-output":
      return {
        category: "Input / Output",
        backgroundColor: "#0891b2",
        borderColor: "#0e7490",
        textColor: "#ffffff",
        width: PROCESS_WIDTH,
        height: PROCESS_HEIGHT,
      };
    default:
      return {
        category: "Process",
        backgroundColor: "#2563eb",
        borderColor: "#1d4ed8",
        textColor: "#ffffff",
        width: PROCESS_WIDTH,
        height: PROCESS_HEIGHT,
      };
  }
}

function normalizeEdges(
  data: ChartData,
  nodeIds: Set<string>,
): NormalizedFlowEdge[] {
  const validEdges = (data.edges || []).filter((edge: OrgChartEdge) => {
    const source = asString(edge.source);
    const target = asString(edge.target);
    return source && target && nodeIds.has(source) && nodeIds.has(target);
  });

  const seenLabels = new Set<string>();

  return validEdges.map((edge: OrgChartEdge, index) => {
    const source = asString(edge.source)!;
    const target = asString(edge.target)!;
    const edgeData = isRecord(edge.data) ? edge.data : {};
    let label = asString(edge.label) || asString(edgeData.label);

    if (!label || seenLabels.has(label) || /^\d+$/.test(label)) {
      label = String(index + 2);
    }
    seenLabels.add(label);

    return {
      id: asString(edge.id) || `${source}-${target}-${index}`,
      source,
      target,
      label,
    };
  });
}

function getOrderedNodes(nodes: OrgChartNode[], edges: NormalizedFlowEdge[]) {
  if (!edges.length || !nodes.length) return nodes;

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const edgeMap = new Map(edges.map((e) => [e.source, e.target]));
  const targets = new Set(edges.map((e) => e.target));

  const rootNode = nodes.find((n) => !targets.has(n.id)) || nodes[0];
  const ordered: OrgChartNode[] = [];
  const visited = new Set<string>();
  let currentId: string | undefined = rootNode.id;

  while (currentId && !visited.has(currentId) && nodeMap.has(currentId)) {
    visited.add(currentId);
    ordered.push(nodeMap.get(currentId)!);
    currentId = edgeMap.get(currentId);
  }

  nodes.forEach((n) => {
    if (!visited.has(n.id)) {
      ordered.push(n);
    }
  });

  return ordered;
}

function getFallbackPositions(
  nodes: OrgChartNode[],
  edges: NormalizedFlowEdge[],
) {
  const positions = new Map<string, { x: number; y: number }>();
  const orderedNodes = getOrderedNodes(nodes, edges);
  const nodesPerColumn = 4;

  orderedNodes.forEach((node, index) => {
    const col = Math.floor(index / nodesPerColumn);
    let row = index % nodesPerColumn;

    if (col === 2 && orderedNodes.length > 8) {
      row = (index % nodesPerColumn) + 1;
    }

    positions.set(node.id, {
      x: col * COL_STEP,
      y: row * ROW_STEP,
    });
  });

  return positions;
}

function normalizeNodes(
  data: ChartData,
  edges: NormalizedFlowEdge[],
): NormalizedFlowNode[] {
  const rawNodes = (data.nodes || []).filter((node) => asString(node.id));
  const positions = getFallbackPositions(rawNodes, edges);

  return rawNodes.map((node) => {
    const nodeData = getNodeData(node);
    const shape = getNodeShape(node);
    const defaults = getShapeDefaults(shape);
    const pos = positions.get(node.id) || { x: 0, y: 0 };
    const customColor = asString(nodeData.color);
    const customBorderColor = asString(nodeData.borderColor);
    const backgroundColor = isValidHexColor(customColor)
      ? normalizeHexColor(customColor)
      : defaults.backgroundColor;
    const borderColor = isValidHexColor(customBorderColor)
      ? normalizeHexColor(customBorderColor)
      : defaults.borderColor;

    return {
      id: node.id,
      label:
        asString(nodeData.name) ||
        asString(nodeData.label) ||
        asString(nodeData.title) ||
        node.id,
      description:
        asString(nodeData.description) ||
        asString(nodeData.subtitle) ||
        undefined,
      category: asString(nodeData.category) || defaults.category,
      shape,
      color: backgroundColor,
      borderColor,
      textColor: getReadableTextColor(backgroundColor),
      x: pos.x,
      y: pos.y,
      width: defaults.width,
      height: defaults.height,
    };
  });
}

function getBounds(nodes: NormalizedFlowNode[]): FlowBounds {
  return nodes.reduce(
    (bounds, node) => ({
      minX: Math.min(bounds.minX, node.x),
      minY: Math.min(bounds.minY, node.y),
      maxX: Math.max(bounds.maxX, node.x + node.width),
      maxY: Math.max(bounds.maxY, node.y + node.height),
    }),
    {
      minX: Number.POSITIVE_INFINITY,
      minY: Number.POSITIVE_INFINITY,
      maxX: Number.NEGATIVE_INFINITY,
      maxY: Number.NEGATIVE_INFINITY,
    },
  );
}

function getNodePosition(node: NormalizedFlowNode, bounds: FlowBounds) {
  return {
    left: node.x - bounds.minX + PADDING,
    top: node.y - bounds.minY + PADDING,
  };
}

function buildEdgePath(
  edge: NormalizedFlowEdge,
  nodesById: Map<string, NormalizedFlowNode>,
  bounds: FlowBounds,
) {
  const source = nodesById.get(edge.source);
  const target = nodesById.get(edge.target);
  if (!source || !target) return null;

  const sourcePosition = getNodePosition(source, bounds);
  const targetPosition = getNodePosition(target, bounds);
  const sourceCenterX = sourcePosition.left + source.width / 2;
  const sourceCenterY = sourcePosition.top + source.height / 2;
  const targetCenterX = targetPosition.left + target.width / 2;
  const targetCenterY = targetPosition.top + target.height / 2;

  const isDifferentColumn =
    Math.abs(targetCenterX - sourceCenterX) > source.width * 0.5;

  if (isDifferentColumn) {
    const movingRight = targetCenterX >= sourceCenterX;
    const sourceX = movingRight
      ? sourcePosition.left + source.width
      : sourcePosition.left;
    const targetX = movingRight
      ? targetPosition.left
      : targetPosition.left + target.width;

    const deltaX = Math.max(60, Math.abs(targetX - sourceX) * 0.45);
    const controlX1 = movingRight ? sourceX + deltaX : sourceX - deltaX;
    const controlX2 = movingRight ? targetX - deltaX : targetX + deltaX;

    return {
      path: `M ${sourceX} ${sourceCenterY} C ${controlX1} ${sourceCenterY}, ${controlX2} ${targetCenterY}, ${targetX} ${targetCenterY}`,
      labelX: (sourceX + targetX) / 2,
      labelY: (sourceCenterY + targetCenterY) / 2,
    };
  }

  const movingDown = targetCenterY >= sourceCenterY;
  const sourceY = movingDown
    ? sourcePosition.top + source.height
    : sourcePosition.top;
  const targetY = movingDown
    ? targetPosition.top
    : targetPosition.top + target.height;

  return {
    path: `M ${sourceCenterX} ${sourceY} L ${targetCenterX} ${targetY}`,
    labelX: sourceCenterX,
    labelY: (sourceY + targetY) / 2,
  };
}

export default function FlowChart({
  chart,
  data: dataProp,
  id,
  title,
  description,
  ariaDescriptionId,
  locale = "en-US",
  className,
  showDataTable = "sr-only",
  includeStructuredData = true,
  showHeader = true,
}: BaseChartProps) {
  const data = resolveChartData(chart, dataProp);
  const nodeIds = new Set(
    (data.nodes || [])
      .map((node) => asString(node.id))
      .filter((nodeId): nodeId is string => Boolean(nodeId)),
  );
  const normalizedEdges = normalizeEdges(data, nodeIds);
  const normalizedNodes = normalizeNodes(data, normalizedEdges);
  const edges = normalizedEdges.map((edge) => ({
    ...edge,
    label: edge.label ? localizeChartText(edge.label, locale) : undefined,
  }));
  const nodes = normalizedNodes.map((node) => ({
    ...node,
    label: localizeChartText(node.label, locale),
    description: node.description
      ? localizeChartText(node.description, locale)
      : undefined,
    category: localizeChartText(node.category, locale),
  }));
  if (!nodes.length) return null;

  const chartTitle = localizeChartText(resolveChartTitle(chart, title), locale);
  const chartId = resolveChartId(chart, chartTitle, id);
  const bounds = getBounds(nodes);
  const width = bounds.maxX - bounds.minX + PADDING * 2;
  const height = bounds.maxY - bounds.minY + PADDING * 2;
  const nodesById = new Map(nodes.map((node) => [node.id, node]));
  const viewportNodes: OrgChartViewportNode[] = nodes.map((node) => {
    const position = getNodePosition(node, bounds);

    return {
      id: node.id,
      label: node.label,
      description: node.description,
      category: node.category,
      shape: node.shape,
      left: position.left,
      top: position.top,
      width: node.width,
      minHeight: node.height,
      backgroundColor: node.color,
      borderColor: node.borderColor,
      color: node.textColor,
    };
  });
  const viewportEdges: OrgChartViewportEdge[] = edges.flatMap((edge) => {
    const route = buildEdgePath(edge, nodesById, bounds);
    if (!route) return [];

    return [
      {
        id: edge.id,
        path: route.path,
        directed: true,
        label: edge.label,
        labelX: route.labelX,
        labelY: route.labelY,
        color: "#7b8da8",
      },
    ];
  });
  const tableRows = nodes.map((node) => ({
    id: node.id,
    label: node.label,
    category: node.category,
    previous: edges
      .filter((edge) => edge.target === node.id)
      .map((edge) => nodesById.get(edge.source)?.label)
      .filter(Boolean)
      .join(", "),
    next: edges
      .filter((edge) => edge.source === node.id)
      .map((edge) => nodesById.get(edge.target)?.label)
      .filter(Boolean)
      .join(", "),
  }));
  return (
    <figure
      id={chartId}
      aria-describedby={
        ariaDescriptionId ||
        (description && showHeader ? `${chartId}-description` : undefined)
      }
      className={cx(
        "my-8 min-w-0 w-full max-w-none rounded-lg border border-[#e5e7eb] bg-white p-4 shadow-sm sm:p-6",
        className,
      )}
    >
      {showHeader ? (
        <div className="w-full max-w-none">
          <h2 className="text-2xl font-bold leading-tight text-black sm:text-3xl">
            {chartTitle}
          </h2>
          {description && !ariaDescriptionId ? (
            <div
              id={`${chartId}-description`}
              className="rich-editor-content mt-1 text-sm text-[#4b5563]"
              dangerouslySetInnerHTML={{
                __html: decodeHtmlContentEntities(description),
              }}
            />
          ) : null}
        </div>
      ) : null}

      <OrgChartViewport
        width={width}
        height={height}
        nodes={viewportNodes}
        edges={viewportEdges}
        label={chartTitle}
        locale={locale}
        className={`!h-[520px] sm:!h-[560px] lg:!h-[600px] ${showHeader ? "" : "!mt-0"}`}
        diagramType="flow"
      />

      {showDataTable !== "none" ? (
        <div
          className={
            showDataTable === "sr-only" ? "sr-only" : "mt-6 overflow-x-auto"
          }
        >
          <table className="min-w-full border-collapse text-left text-sm">
            <caption className="sr-only">{chartTitle} process steps</caption>
            <thead>
              <tr>
                <th
                  className="border-b border-[#e5e7eb] px-3 py-2 font-semibold"
                  scope="col"
                >
                  Step
                </th>
                <th
                  className="border-b border-[#e5e7eb] px-3 py-2 font-semibold"
                  scope="col"
                >
                  Type
                </th>
                <th
                  className="border-b border-[#e5e7eb] px-3 py-2 font-semibold"
                  scope="col"
                >
                  Previous
                </th>
                <th
                  className="border-b border-[#e5e7eb] px-3 py-2 font-semibold"
                  scope="col"
                >
                  Next
                </th>
              </tr>
            </thead>
            <tbody>
              {tableRows.map((row) => (
                <tr key={row.id}>
                  <th
                    className="border-b border-[#e5e7eb] px-3 py-2 font-normal"
                    scope="row"
                  >
                    {row.label}
                  </th>
                  <td className="border-b border-[#e5e7eb] px-3 py-2">
                    {row.category}
                  </td>
                  <td className="border-b border-[#e5e7eb] px-3 py-2">
                    {row.previous || "None"}
                  </td>
                  <td className="border-b border-[#e5e7eb] px-3 py-2">
                    {row.next || "None"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {includeStructuredData ? (
        <ChartDatasetJsonLd
          id={`${chartId}-dataset-jsonld`}
          chart={chart}
          title={chartTitle}
          description={description}
          chartType="Flow"
          diagramValues={nodes.map((node) => ({
            name: node.label,
            value: node.description,
          }))}
        />
      ) : null}

      <figcaption className="sr-only">
        {chartTitle}. Interactive flow chart with a semantic table containing
        every process step and directed connection.
      </figcaption>
    </figure>
  );
}
