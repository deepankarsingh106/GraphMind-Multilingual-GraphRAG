import React, { useMemo, useState, useEffect } from 'react';
import { RefreshCw, Network, Sparkles, X } from 'lucide-react';
import GraphCanvas from '../components/GraphCanvas';
import NodeDetails from '../components/NodeDetails';
import { ENTITY_CATEGORIES } from '../data/sampleData';

export default function KnowledgeGraphPage({
  nodes,
  edges,
  searchQuery,
  onSearchChange,
  onRebuildGraph,
  isRebuilding,
  hasDocuments,
  highlightedPath,
  onClearHighlightedPath,
}) {
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    if (selectedNodeId && !nodes.some((n) => n.id === selectedNodeId)) {
      setSelectedNodeId(null);
    }
  }, [nodes, selectedNodeId]);

  const activeCategories = useMemo(() => {
    const present = new Set(nodes.map((n) => n.data.category));
    return Object.entries(ENTITY_CATEGORIES).filter(
      ([cat]) => present.size === 0 || present.has(cat)
    );
  }, [nodes]);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) || null,
    [nodes, selectedNodeId]
  );

  const connectedItems = useMemo(() => {
    if (!selectedNode) return [];
    const items = [];

    edges.forEach((edge) => {
      if (edge.source === selectedNode.id) {
        const targetNode = nodes.find((n) => n.id === edge.target);
        if (targetNode) {
          items.push({ node: targetNode, relationship: edge.label });
        }
      } else if (edge.target === selectedNode.id) {
        const sourceNode = nodes.find((n) => n.id === edge.source);
        if (sourceNode) {
          items.push({ node: sourceNode, relationship: `${edge.label} (in)` });
        }
      }
    });

    return items;
  }, [selectedNode, nodes, edges]);

  const hasHighlightedPath = Boolean(
    highlightedPath &&
      highlightedPath.highlightedNodeIds &&
      highlightedPath.highlightedNodeIds.length > 0
  );

  return (
    <div className="space-y-4">
      {/* Header + category filter pills */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#F1F5F9]">
            Knowledge Graph Explorer
          </h2>
          <p className="mt-0.5 text-sm text-[#94A3B8]">
            Explore extracted entities and relationships. Click any node to highlight connections.
          </p>
        </div>

        {/* Category filter pills + Rebuild button */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
              selectedCategory === 'All'
                ? 'border-[#818CF8]/45 bg-[#818CF8]/15 text-[#818CF8]'
                : 'border-[#263449] bg-[#151F32] text-[#94A3B8] hover:text-[#F1F5F9]'
            }`}
          >
            All ({nodes.length})
          </button>

          {activeCategories.map(([category, palette]) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() =>
                  setSelectedCategory(isActive ? 'All' : category)
                }
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors ${
                  isActive
                    ? 'border-[#818CF8]/50 bg-[#1B2940] text-[#F1F5F9]'
                    : 'border-[#263449] bg-[#151F32] text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: palette.dot }}
                />
                {category}
              </button>
            );
          })}

          {hasDocuments && onRebuildGraph && (
            <button
              type="button"
              onClick={onRebuildGraph}
              disabled={isRebuilding}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#263449] bg-[#151F32] px-2.5 py-1 text-xs font-medium text-[#F1F5F9] hover:bg-[#1B2940] disabled:opacity-50 transition-colors"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[#94A3B8] ${
                  isRebuilding ? 'animate-spin' : ''
                }`}
              />
              {isRebuilding ? 'Extracting...' : 'Rebuild'}
            </button>
          )}
        </div>
      </div>

      {/* Main split view: React Flow canvas + right explanation & details column */}
      {nodes.length === 0 ? (
        <div className="rounded-xl border border-[#263449] bg-[#151F32] px-6 py-16 text-center">
          <Network className="mx-auto h-8 w-8 text-[#94A3B8]" />
          <p className="mt-3 text-sm font-medium text-[#F1F5F9]">
            No knowledge graph entities extracted yet
          </p>
          <p className="mt-1 text-xs text-[#94A3B8]">
            {hasDocuments
              ? 'Click Rebuild above to extract entities and relationships from your uploaded documents.'
              : 'Upload PDF or TXT documents to automatically extract entities and relationships.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="h-[440px] sm:h-[500px] lg:h-[calc(100vh-13rem)] lg:col-span-8 xl:col-span-9 overflow-hidden rounded-xl border border-[#263449] bg-[#0B1120]">
            <GraphCanvas
              nodesData={nodes}
              edgesData={edges}
              selectedNodeId={selectedNodeId}
              onSelectNode={setSelectedNodeId}
              searchQuery={searchQuery}
              onSearchChange={onSearchChange}
              selectedCategory={selectedCategory}
              highlightedPath={highlightedPath}
            />
          </div>

          <div className="flex flex-col gap-4 lg:h-[calc(100vh-13rem)] lg:col-span-4 xl:col-span-3">
            {/* Graph Explanation Panel when an answer path is highlighted */}
            {hasHighlightedPath && (
              <div className="rounded-xl border border-[#818CF8]/35 bg-[#151F32] p-4 space-y-3 shrink-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#818CF8]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Graph Explanation</span>
                  </div>
                  {onClearHighlightedPath && (
                    <button
                      type="button"
                      onClick={onClearHighlightedPath}
                      className="rounded p-0.5 text-[#94A3B8] hover:bg-[#1B2940] hover:text-[#F1F5F9]"
                      aria-label="Clear highlighted answer path"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {highlightedPath.explanation && (
                  <p className="text-xs leading-relaxed text-[#94A3B8]">
                    {highlightedPath.explanation}
                  </p>
                )}

                {highlightedPath.triples?.length > 0 && (
                  <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                    {highlightedPath.triples.map((triple, idx) => (
                      <div
                        key={`${triple.sourceId}-${triple.targetId}-${idx}`}
                        className="flex flex-wrap items-center gap-1 rounded-md border border-[#263449] bg-[#0F172A] px-2 py-1 text-[11px]"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedNodeId(triple.sourceId)}
                          className="font-medium text-[#F1F5F9] hover:text-[#818CF8]"
                        >
                          {triple.source}
                        </button>
                        <span className="text-[#38BDF8]">
                          → {triple.relationship} →
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedNodeId(triple.targetId)}
                          className="font-medium text-[#F1F5F9] hover:text-[#818CF8]"
                        >
                          {triple.target}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="min-h-0 flex-1">
              <NodeDetails
                node={selectedNode}
                connectedItems={connectedItems}
                onSelectConnected={(id) => setSelectedNodeId(id)}
                onClose={() => setSelectedNodeId(null)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
