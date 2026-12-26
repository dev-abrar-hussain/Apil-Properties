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

const NODE_WIDTH = 164;
const NODE_MIN_HEIGHT = 64;
const HORIZONTAL_GAP = 72;
const VERTICAL_GAP = 120;
const PADDING = 48;
const DEFAULT_NODE_COLOR = "#c9a646";
const DEFAULT_BORDER_COLOR = "#c9a646";

interface NormalizedOrgNode {
  id: string;
  label: string;
  description?: string;
  color: string;
  borderColor: string;
  x: number;
  y: number;
}

interface NormalizedOrgEdge {
  id: string;
  source: string;
  target: string;
}

interface OrgBounds {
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

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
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
  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  return luminance > 0.62 ? "#0f172a" : "#ffffff";
}

function getNodeData(node: OrgChartNode): OrgChartNodeData {
  if (typeof node.data === "string") {
    return { name: node.data };
  }

  return isRecord(node.data) ? (node.data as OrgChartNodeData) : {};
}

function getNodeLabel(node: OrgChartNode): string {
  const data = getNodeData(node);

  return (
    asString(data.name) ||
    asString(data.label) ||
    asString(data.title) ||
    node.id
  );
}

function normalizeEdges(
  data: ChartData,
  nodeIds: Set<string>,
): NormalizedOrgEdge[] {
  return (data.edges || [])
    .map((edge: OrgChartEdge, index) => {
      const source = asString(edge.source);
      const target = asString(edge.target);

      if (!source || !target || !nodeIds.has(source) || !nodeIds.has(target)) {
        return null;
      }

      return {
        id: asString(edge.id) || `${source}-${target}-${index}`,
        source,
        target,
      };
    })
    .filter((edge): edge is NormalizedOrgEdge => Boolean(edge));
}

function getFallbackPositions(
  nodes: OrgChartNode[],
  edges: NormalizedOrgEdge[],
) {
  const nodeIds = new Set(nodes.map((node) => node.id));
  const targets = new Set(edges.map((edge) => edge.target));
  const childrenBySource = new Map<string, string[]>();
  const levelByNode = new Map<string, number>();

  edges.forEach((edge) => {
    if (!childrenBySource.has(edge.source)) {
      childrenBySource.set(edge.source, []);
    }

    childrenBySource.get(edge.source)?.push(edge.target);
  });

  const roots = nodes.map((node) => node.id).filter((id) => !targets.has(id));
  const queue = (roots.length ? roots : nodes.map((node) => node.id)).map(
    (id) => ({
      id,
      level: 0,
    }),
  );

  while (queue.length) {
    const current = queue.shift();
    if (!current || !nodeIds.has(current.id)) continue;

    const existingLevel = levelByNode.get(current.id);
    if (existingLevel !== undefined && existingLevel <= current.level) continue;

    levelByNode.set(current.id, current.level);
    (childrenBySource.get(current.id) || []).forEach((childId) => {
      queue.push({ id: childId, level: current.level + 1 });
    });
  }

  nodes.forEach((node) => {
    if (!levelByNode.has(node.id)) {
      levelByNode.set(node.id, 0);
    }
  });

  const levelIndexes = new Map<number, number>();

  return new Map(
    nodes.map((node) => {
      const level = levelByNode.get(node.id) || 0;
      const index = levelIndexes.get(level) || 0;
      levelIndexes.set(level, index + 1);

      return [
        node.id,
        {
          x: index * (NODE_WIDTH + HORIZONTAL_GAP),
          y: level * VERTICAL_GAP,
        },
      ];
    }),
  );
}

function normalizeNodes(
  data: ChartData,
  edges: NormalizedOrgEdge[],
): NormalizedOrgNode[] {
  const rawNodes = (data.nodes || []).filter((node) => asString(node.id));
  const fallbackPositions = getFallbackPositions(rawNodes, edges);

  return rawNodes.map((node) => {
    const data = getNodeData(node);
    const fallbackPosition = fallbackPositions.get(node.id) || { x: 0, y: 0 };
    const color = isValidHexColor(asString(data.color))
      ? normalizeHexColor(asString(data.color) as string)
      : DEFAULT_NODE_COLOR;
    const borderColor = isValidHexColor(asString(data.borderColor))
      ? normalizeHexColor(asString(data.borderColor) as string)
      : DEFAULT_BORDER_COLOR;

    return {
      id: node.id,
      label: getNodeLabel(node),
      description:
        asString(data.description) || asString(data.subtitle) || undefined,
      color,
      borderColor,
      x: asNumber(node.position?.x) ?? fallbackPosition.x,
      y: asNumber(node.position?.y) ?? fallbackPosition.y,
    };
  });
}

function getBounds(nodes: NormalizedOrgNode[]): OrgBounds {
  return nodes.reduce(
    (bounds, node) => ({
      minX: Math.min(bounds.minX, node.x),
      minY: Math.min(bounds.minY, node.y),
      maxX: Math.max(bounds.maxX, node.x + NODE_WIDTH),
      maxY: Math.max(bounds.maxY, node.y + NODE_MIN_HEIGHT),
    }),
    {
      minX: Number.POSITIVE_INFINITY,
      minY: Number.POSITIVE_INFINITY,
      maxX: Number.NEGATIVE_INFINITY,
      maxY: Number.NEGATIVE_INFINITY,
    },
  );
}

function getNodePosition(node: NormalizedOrgNode, bounds: OrgBounds) {
  return {
    left: node.x - bounds.minX + PADDING,
    top: node.y - bounds.minY + PADDING,
  };
}

function buildEdgePath(
  edge: NormalizedOrgEdge,
  nodesById: Map<string, NormalizedOrgNode>,
  bounds: OrgBounds,
): string | null {
  const source = nodesById.get(edge.source);
  const target = nodesById.get(edge.target);

  if (!source || !target) return null;

  const sourcePosition = getNodePosition(source, bounds);
  const targetPosition = getNodePosition(target, bounds);
  const sourceX = sourcePosition.left + NODE_WIDTH / 2;
  const sourceY = sourcePosition.top + NODE_MIN_HEIGHT;
  const targetX = targetPosition.left + NODE_WIDTH / 2;
  const targetY = targetPosition.top;
  const midY = sourceY + Math.max((targetY - sourceY) / 2, 24);

  return `M ${sourceX} ${sourceY} V ${midY} H ${targetX} V ${targetY}`;
}

export default function OrgChart({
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
  const edges = normalizeEdges(data, nodeIds);
  const nodes = normalizeNodes(data, edges).map((node) => ({
    ...node,
    label: localizeChartText(node.label, locale),
    description: node.description
      ? localizeChartText(node.description, locale)
      : undefined,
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
      left: position.left,
      top: position.top,
      width: NODE_WIDTH,
      minHeight: NODE_MIN_HEIGHT,
      backgroundColor: node.color,
      borderColor: node.borderColor,
      color: getReadableTextColor(node.color),
    };
  });
  const viewportEdges: OrgChartViewportEdge[] = edges.flatMap((edge) => {
    const path = buildEdgePath(edge, nodesById, bounds);

    return path ? [{ id: edge.id, path }] : [];
  });
  const tableRows = nodes.map((node) => {
    const parentEdges = edges.filter((edge) => edge.target === node.id);
    const childEdges = edges.filter((edge) => edge.source === node.id);

    return {
      id: node.id,
      label: node.label,
      reportsTo: parentEdges
        .map((edge) => nodesById.get(edge.source)?.label)
        .filter(Boolean)
        .join(", "),
      children: childEdges
        .map((edge) => nodesById.get(edge.target)?.label)
        .filter(Boolean)
        .join(", "),
    };
  });
  return (
    <figure
      id={chartId}
      aria-describedby={
        ariaDescriptionId ||
        (description && showHeader ? `${chartId}-description` : undefined)
      }
      className={cx(
        "my-8 min-w-0 w-full max-w-none rounded-2xl border border-[#e5e7eb] bg-white p-4 shadow-sm sm:p-6",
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
              className="rich-editor-content mt-3 text-base leading-7 text-[#4b5563]"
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
        className={showHeader ? undefined : "!mt-0"}
      />

      {showDataTable !== "none" ? (
        <div
          className={
            showDataTable === "sr-only" ? "sr-only" : "mt-6 overflow-x-auto"
          }
        >
          <table className="min-w-full border-collapse text-left text-sm">
            <caption className="sr-only">{chartTitle} data</caption>
            <thead>
              <tr>
                <th
                  className="border-b border-[#e5e7eb] px-3 py-2 font-semibold"
                  scope="col"
                >
                  Node
                </th>
                <th
                  className="border-b border-[#e5e7eb] px-3 py-2 font-semibold"
                  scope="col"
                >
                  Reports to
                </th>
                <th
                  className="border-b border-[#e5e7eb] px-3 py-2 font-semibold"
                  scope="col"
                >
                  Direct children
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
                    {row.reportsTo || "None"}
                  </td>
                  <td className="border-b border-[#e5e7eb] px-3 py-2">
                    {row.children || "None"}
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
          chartType="Organization"
          diagramValues={nodes.map((node) => ({
            name: node.label,
            value: node.description,
          }))}
        />
      ) : null}

      <figcaption className="sr-only">
        {chartTitle}. Interactive organization chart with a semantic table
        containing every node and its reporting relationships.
      </figcaption>
    </figure>
  );
}
