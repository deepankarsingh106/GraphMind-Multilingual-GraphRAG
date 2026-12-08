import React, { useMemo, useCallback, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  Position,
  MarkerType,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Search, Maximize2, X } from 'lucide-react';
import { ENTITY_CATEGORIES } from '../data/sampleData';

function EntityNode({ data, selected }) {
  const palette = ENTITY_CATEGORIES[data.category] || ENTITY_CATEGORIES.Concept;
  const isDimmed = data.isDimmed;
  const isConnectedNeighbor = data.isConnectedNeighbor;
  const isPathMatched = data.isPathMatched;

  let borderColor = palette.border;
  let ringClass = '';
  if (selected || isPathMatched) {
    borderColor = '#818CF8';
    ringClass = 'ring-2 ring-[#818CF8]/40';
  } else if (isConnectedNeighbor) {
    borderColor = '#38BDF8';
    ringClass = 'ring-1 ring-[#38BDF8]/35';
  }

  return (
    <div
      style={{
        backgroundColor: palette.bg,
        borderColor,
      }}
      className={`min-w-[170px] max-w-[220px] rounded-lg border px-3 py-2.5 shadow-sm transition-opacity ${ringClass} ${
        isDimmed ? 'opacity-25' : 'opacity-100'
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2 !w-2 !border-[#0B1120] !bg-[#94A3B8]"
      />

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: palette.dot }}
          />
          <span
            className="truncate text-[10px] font-medium uppercase tracking-wider"
            style={{ color: palette.badgeText }}
          >
            {data.category}
          </span>
        </div>
        {isConnectedNeighbor && !selected && !isPathMatched && (
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#38BDF8]" />
        )}
      </div>
      <p className="mt-1 text-xs font-semibold text-[#F1F5F9] leading-snug">
        {data.label}
      </p>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2 !w-2 !border-[#0B1120] !bg-[#94A3B8]"
      />
    </div>
  );
}

const nodeTypes = { entityNode: EntityNode };

function GraphCanvasInner({
  nodesData,
  edgesData,
  selectedNodeId,
  onSelectNode,
  searchQuery = '',
  onSearchChange,
  selectedCategory = 'All',
  highlightedPath = null,
  compact = false,
}) {
  const { fitView } = useReactFlow();

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const pathMatchedSet = useMemo(
    () => new Set(highlightedPath?.matchedNodeIds || []),
    [highlightedPath]
  );
  const pathNodeSet = useMemo(
    () => new Set(highlightedPath?.highlightedNodeIds || []),
    [highlightedPath]
  );
  const pathEdgeSet = useMemo(
    () => new Set(highlightedPath?.highlightedEdgeIds || []),
    [highlightedPath]
  );
  const hasActivePath = pathNodeSet.size > 0;

  const connectedNodeIds = useMemo(() => {
    const set = new Set();
    if (!selectedNodeId) return set;

    edgesData.forEach((edge) => {
      if (edge.source === selectedNodeId) {
        set.add(edge.target);
      } else if (edge.target === selectedNodeId) {
        set.add(edge.source);
      }
    });
    return set;
  }, [edgesData, selectedNodeId]);

  const flowNodes = useMemo(() => {
    return nodesData.map((node) => {
      const matchesSearch =
        !normalizedQuery ||
        node.data.label.toLowerCase().includes(normalizedQuery) ||
        node.data.category.toLowerCase().includes(normalizedQuery) ||
        (node.data.description || '').toLowerCase().includes(normalizedQuery);

      const matchesCategory =
        selectedCategory === 'All' || node.data.category === selectedCategory;

      const isSelected = node.id === selectedNodeId;
      const isConnectedNeighbor =
        connectedNodeIds.has(node.id) ||
        (hasActivePath && pathNodeSet.has(node.id));
      const isPathMatched = hasActivePath && pathMatchedSet.has(node.id);

      const dimmedByFilter = !matchesSearch || !matchesCategory;
      const dimmedBySelection = selectedNodeId
        ? !isSelected && !connectedNodeIds.has(node.id)
        : hasActivePath && !pathNodeSet.has(node.id);

      return {
        ...node,
        type: 'entityNode',
        selected: isSelected,
        data: {
          ...node.data,
          isConnectedNeighbor,
          isPathMatched,
          isDimmed: dimmedByFilter || dimmedBySelection,
        },
      };
    });
  }, [
    nodesData,
    selectedNodeId,
    connectedNodeIds,
    normalizedQuery,
    selectedCategory,
    hasActivePath,
    pathNodeSet,
    pathMatchedSet,
  ]);

  const flowEdges = useMemo(() => {
    return edgesData.map((edge) => {
      const isSelectedEdge =
        selectedNodeId &&
        (edge.source === selectedNodeId || edge.target === selectedNodeId);
      const isPathEdge = hasActivePath && pathEdgeSet.has(edge.id);
      const isHighlighted = Boolean(isSelectedEdge || isPathEdge);

      const dimEdge = selectedNodeId
        ? !isSelectedEdge
        : hasActivePath && !isPathEdge;

      return {
        ...edge,
        type: 'smoothstep',
        animated: isPathEdge,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isPathEdge
            ? '#38BDF8'
            : isSelectedEdge
              ? '#818CF8'
              : '#64748B',
          width: 15,
          height: 15,
        },
        style: {
          stroke: isPathEdge
            ? '#38BDF8'
            : isSelectedEdge
              ? '#818CF8'
              : '#334663',
          strokeWidth: isHighlighted ? 2.25 : 1.5,
          opacity: dimEdge ? 0.2 : 1,
        },
        labelStyle: {
          fill: isHighlighted ? '#F1F5F9' : '#94A3B8',
          fontSize: 11,
          fontWeight: 500,
          opacity: dimEdge ? 0.25 : 1,
        },
        labelBgStyle: {
          fill: '#151F32',
          fillOpacity: dimEdge ? 0.45 : 0.95,
          stroke: isPathEdge
            ? '#38BDF8'
            : isSelectedEdge
              ? '#818CF8'
              : '#263449',
          strokeWidth: 1,
        },
        labelBgPadding: [6, 3],
        labelBgBorderRadius: 4,
      };
    });
  }, [edgesData, selectedNodeId, hasActivePath, pathEdgeSet]);

  const handleNodeClick = useCallback(
    (_, node) => {
      if (onSelectNode) {
        onSelectNode(node.id);
      }
    },
    [onSelectNode]
  );

  const handleFitView = useCallback(() => {
    fitView({ padding: 0.2, duration: 250 });
  }, [fitView]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fitView({ padding: compact ? 0.16 : 0.2 });
    }, 60);
    return () => clearTimeout(timer);
  }, [fitView, compact, nodesData.length]);

  return (
    <div className="relative h-full w-full bg-[#0B1120]">
      {/* Top controls bar inside graph */}
      {!compact && (
        <div className="absolute left-3 right-3 top-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="relative pointer-events-auto">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
              placeholder="Search entities..."
              className="h-9 w-56 sm:w-64 rounded-lg border border-[#263449] bg-[#151F32]/95 pl-8 pr-7 text-xs text-[#F1F5F9] placeholder-[#94A3B8] shadow-sm focus:border-[#818CF8] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange && onSearchChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#F1F5F9]"
                aria-label="Clear entity search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleFitView}
            className="pointer-events-auto inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#263449] bg-[#151F32]/95 px-3 text-xs font-medium text-[#F1F5F9] shadow-sm hover:bg-[#1B2940] transition-colors"
          >
            <Maximize2 className="h-3.5 w-3.5 text-[#94A3B8]" />
            Fit View
          </button>
        </div>
      )}

      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        onNodeClick={handleNodeClick}
        onPaneClick={() => onSelectNode && onSelectNode(null)}
        fitView
        minZoom={0.3}
        maxZoom={1.8}
        nodesDraggable={!compact}
        nodesConnectable={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Lines}
          color="#162235"
          gap={28}
          lineWidth={1}
        />
        {!compact && <Controls showInteractive={false} />}
      </ReactFlow>
    </div>
  );
}

export default function GraphCanvas(props) {
  return (
    <ReactFlowProvider>
      <GraphCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
