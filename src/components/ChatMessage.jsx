import React from 'react';
import { Bot, User, FileText, Network, ArrowRight } from 'lucide-react';
import { ENTITY_CATEGORIES } from '../data/sampleData';

export default function ChatMessage({ message, onInspectGraphPath }) {
  const isUser = message.role === 'user';
  const graphCtx = message.graphContext;
  const hasGraphData =
    !isUser &&
    graphCtx &&
    ((graphCtx.connectedEntities && graphCtx.connectedEntities.length > 0) ||
      (graphCtx.triples && graphCtx.triples.length > 0));

  return (
    <div className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#263449] bg-[#151F32] text-[#818CF8]">
          <Bot className="h-4 w-4" />
        </div>
      )}

      <div
        className={`max-w-[84%] sm:max-w-[74%] space-y-1.5 ${
          isUser ? 'items-end text-right' : 'items-start text-left'
        }`}
      >
        <div
          className={`rounded-xl px-4 py-3 text-sm leading-relaxed ${
            isUser
              ? 'bg-[#1B2940] border border-[#818CF8]/35 text-[#F1F5F9]'
              : 'bg-[#151F32] border border-[#263449] text-[#F1F5F9]'
          }`}
        >
          <p className="whitespace-pre-wrap">{message.text}</p>

          {/* Graph-based reasoning: connected entities & relationship paths */}
          {hasGraphData && (
            <div className="mt-3.5 border-t border-[#263449] pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#94A3B8]">
                  <Network className="h-3.5 w-3.5 text-[#818CF8]" />
                  Graph Context &amp; Connected Entities
                </p>
                {onInspectGraphPath && (
                  <button
                    type="button"
                    onClick={() => onInspectGraphPath(graphCtx)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#818CF8]/30 bg-[#818CF8]/10 px-2 py-1 text-[11px] font-medium text-[#818CF8] hover:bg-[#818CF8]/20 transition-colors"
                  >
                    Highlight in Graph
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </div>

              {graphCtx.explanation && (
                <p className="mt-1.5 text-xs text-[#94A3B8]">
                  {graphCtx.explanation}
                </p>
              )}

              {graphCtx.connectedEntities?.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {graphCtx.connectedEntities.map((ent) => {
                    const palette =
                      ENTITY_CATEGORIES[ent.category] ||
                      ENTITY_CATEGORIES.Concept;
                    return (
                      <span
                        key={ent.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#263449] bg-[#0F172A] px-2.5 py-0.5 text-[11px] text-[#F1F5F9]"
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: palette.dot }}
                        />
                        {ent.name}
                      </span>
                    );
                  })}
                </div>
              )}

              {graphCtx.triples?.length > 0 && (
                <div className="mt-2 space-y-1">
                  {graphCtx.triples.slice(0, 4).map((triple, idx) => (
                    <div
                      key={`${triple.source}-${triple.relationship}-${triple.target}-${idx}`}
                      className="flex flex-wrap items-center gap-1.5 rounded-md border border-[#263449] bg-[#0F172A]/80 px-2.5 py-1.5 text-[11px]"
                    >
                      <span className="font-medium text-[#F1F5F9]">
                        {triple.source}
                      </span>
                      <span className="rounded bg-[#1B2940] px-1.5 py-0.5 text-[#38BDF8]">
                        {triple.relationship}
                      </span>
                      <span className="font-medium text-[#F1F5F9]">
                        {triple.target}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Source document references below AI answers */}
          {!isUser && message.sources && message.sources.length > 0 && (
            <div className="mt-3.5 border-t border-[#263449] pt-3">
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#94A3B8]">
                Source Documents
              </p>
              <div className="mt-2 space-y-1.5">
                {message.sources.map((src, idx) => (
                  <div
                    key={`${src.document}-${idx}`}
                    className="rounded-lg border border-[#263449] bg-[#0F172A] px-3 py-2 text-left"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#38BDF8]">
                      <FileText className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{src.document}</span>
                    </div>
                    {src.snippet && (
                      <p className="mt-1 text-xs text-[#94A3B8]">
                        {src.snippet}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div
          className={`flex items-center gap-2 px-1 text-[11px] text-[#94A3B8] ${
            isUser ? 'justify-end' : 'justify-start'
          }`}
        >
          <span>{isUser ? 'You' : 'GraphMind'}</span>
          {message.language && <span>• {message.language}</span>}
          {message.timestamp && <span>• {message.timestamp}</span>}
        </div>
      </div>

      {isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#818CF8]/15 border border-[#818CF8]/30 text-[#818CF8]">
          <User className="h-4 w-4" />
        </div>
      )}
    </div>
  );
}
