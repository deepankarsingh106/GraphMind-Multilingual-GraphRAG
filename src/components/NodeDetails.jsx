import React from 'react';
import { FileText, GitFork, X, MousePointerClick } from 'lucide-react';
import { ENTITY_CATEGORIES } from '../data/sampleData';

export default function NodeDetails({
  node,
  connectedItems = [],
  onSelectConnected,
  onClose,
}) {
  if (!node) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-xl border border-[#263449] bg-[#151F32] p-6 text-center">
        <MousePointerClick className="h-7 w-7 text-[#94A3B8]" />
        <h3 className="mt-3 text-sm font-medium text-[#F1F5F9]">
          No Entity Selected
        </h3>
        <p className="mt-1 text-xs text-[#94A3B8] max-w-[220px]">
          Click any node in the knowledge graph to inspect its category,
          description, connected entities, and source documents.
        </p>
      </div>
    );
  }

  const palette =
    ENTITY_CATEGORIES[node.data.category] || ENTITY_CATEGORIES.Concept;

  const sourceDocs =
    node.data.sourceDocuments && node.data.sourceDocuments.length > 0
      ? node.data.sourceDocuments
      : node.data.sourceDocument
        ? [node.data.sourceDocument]
        : [];

  return (
    <div className="flex h-full flex-col rounded-xl border border-[#263449] bg-[#151F32]">
      {/* Panel header */}
      <div className="flex items-start justify-between gap-2 border-b border-[#263449] px-4 py-3.5">
        <div>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
            style={{
              backgroundColor: palette.badgeBg,
              color: palette.badgeText,
            }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: palette.dot }}
            />
            {node.data.category}
          </span>
          <h3 className="mt-2 text-base font-semibold text-[#F1F5F9]">
            {node.data.label}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1 text-[#94A3B8] hover:bg-[#1B2940] hover:text-[#F1F5F9] transition-colors"
          aria-label="Close entity details"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Panel body */}
      <div className="flex-1 space-y-5 overflow-y-auto p-4 text-sm">
        <div>
          <h4 className="text-[11px] font-medium uppercase tracking-wider text-[#94A3B8]">
            Description
          </h4>
          <p className="mt-1.5 text-sm leading-relaxed text-[#F1F5F9]">
            {node.data.description}
          </p>
        </div>

        <div>
          <h4 className="text-[11px] font-medium uppercase tracking-wider text-[#94A3B8]">
            Source Documents ({sourceDocs.length})
          </h4>
          {sourceDocs.length === 0 ? (
            <p className="mt-1.5 text-xs text-[#94A3B8]">No source linked.</p>
          ) : (
            <div className="mt-1.5 space-y-1.5">
              {sourceDocs.map((docName) => (
                <div
                  key={docName}
                  className="flex items-center gap-2 rounded-lg border border-[#263449] bg-[#1B2940] px-3 py-2 text-xs font-medium text-[#38BDF8]"
                >
                  <FileText className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{docName}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h4 className="text-[11px] font-medium uppercase tracking-wider text-[#94A3B8]">
            Connected Entities ({connectedItems.length})
          </h4>
          {connectedItems.length === 0 ? (
            <p className="mt-1.5 text-xs text-[#94A3B8]">
              No connected entities found.
            </p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {connectedItems.map((item) => (
                <li key={`${item.node.id}-${item.relationship}`}>
                  <button
                    type="button"
                    onClick={() => onSelectConnected(item.node.id)}
                    className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#263449] bg-[#1B2940]/75 px-3 py-2 text-left text-xs hover:border-[#38BDF8]/55 hover:bg-[#1B2940] transition-colors"
                  >
                    <span className="flex items-center gap-2 font-medium text-[#F1F5F9] truncate">
                      <GitFork className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                      <span className="truncate">{item.node.data.label}</span>
                    </span>
                    <span className="shrink-0 rounded border border-[#263449] bg-[#0F172A] px-1.5 py-0.5 text-[11px] text-[#94A3B8]">
                      {item.relationship}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
