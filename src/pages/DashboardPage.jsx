import React, { useState } from 'react';
import {
  FileText,
  Boxes,
  GitFork,
  MessageSquare,
  ArrowRight,
  Send,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import GraphCanvas from '../components/GraphCanvas';

export default function DashboardPage({
  documents,
  stats,
  graphNodes,
  graphEdges,
  onNavigate,
  onAskFromDashboard,
}) {
  const [quickQuestion, setQuickQuestion] = useState('');

  const totalDocuments = stats?.total_documents ?? documents.length;
  const totalChunks = stats?.total_chunks ?? 0;
  const totalEntities = stats?.total_entities ?? 0;
  const totalRelationships = stats?.total_relationships ?? 0;
  const questionsAsked = stats?.questions_asked ?? 0;
  const recentQuestions = stats?.recent_questions ?? [];

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    if (!quickQuestion.trim()) return;
    onAskFromDashboard(quickQuestion.trim());
    setQuickQuestion('');
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#F1F5F9]">
          Welcome to GraphMind
        </h2>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Explore information and discover connections across your documents.
        </p>
      </div>

      {/* Four statistic cards using actual backend data */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Documents"
          value={totalDocuments}
          hint={`${totalChunks} text chunks indexed`}
          icon={FileText}
          accent="indigo"
        />
        <StatCard
          label="Total Entities"
          value={totalEntities}
          icon={Boxes}
          accent="sky"
        />
        <StatCard
          label="Total Relationships"
          value={totalRelationships}
          icon={GitFork}
          accent="emerald"
        />
        <StatCard
          label="Questions Asked"
          value={questionsAsked}
          icon={MessageSquare}
          accent="amber"
        />
      </div>

      {/* Quick AI Question input */}
      <form
        onSubmit={handleQuickSubmit}
        className="flex flex-col gap-2.5 rounded-xl border border-[#263449] bg-[#151F32] p-3.5 sm:flex-row sm:items-center"
      >
        <input
          type="text"
          value={quickQuestion}
          onChange={(e) => setQuickQuestion(e.target.value)}
          placeholder="Ask something about your documents..."
          className="h-10 flex-1 rounded-lg border border-[#263449] bg-[#0F172A] px-3.5 text-sm text-[#F1F5F9] placeholder-[#94A3B8] focus:border-[#818CF8] focus:bg-[#1B2940] focus:outline-none transition-colors"
        />
        <button
          type="submit"
          disabled={!quickQuestion.trim()}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#818CF8] px-4 text-sm font-medium text-[#0B1120] hover:bg-[#939DFB] disabled:cursor-not-allowed disabled:opacity-45 transition-colors"
        >
          <Send className="h-4 w-4" />
          Ask AI Assistant
        </button>
      </form>

      {/* Balanced grid below statistics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left column: Recently Uploaded Documents + Recent Questions */}
        <div className="space-y-6 lg:col-span-7">
          {/* Recently Uploaded Documents */}
          <section className="rounded-xl border border-[#263449] bg-[#151F32] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#263449] px-5 py-3.5">
              <h3 className="text-sm font-semibold text-[#F1F5F9]">
                Recently Uploaded Documents
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('documents')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#818CF8] hover:text-[#A5B4FC] transition-colors"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {documents.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-[#94A3B8]">
                No documents uploaded yet. Go to Documents to add PDF or TXT files.
              </div>
            ) : (
              <ul className="divide-y divide-[#263449]">
                {documents.slice(0, 4).map((doc) => (
                  <li
                    key={doc.id}
                    className="flex items-center justify-between gap-4 px-5 py-3 text-sm hover:bg-[#1B2940]/50 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="h-4 w-4 shrink-0 text-[#818CF8]" />
                      <span className="truncate font-medium text-[#F1F5F9]">
                        {doc.name}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 text-xs text-[#94A3B8]">
                      <span className="hidden sm:inline">{doc.size}</span>
                      <span>{doc.uploadDate}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Recent Questions */}
          <section className="rounded-xl border border-[#263449] bg-[#151F32] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#263449] px-5 py-3.5">
              <h3 className="text-sm font-semibold text-[#F1F5F9]">
                Recent Questions
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('assistant')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#818CF8] hover:text-[#A5B4FC] transition-colors"
              >
                Open Assistant
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {recentQuestions.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-[#94A3B8]">
                No questions asked yet. Use the input above or open AI Assistant.
              </div>
            ) : (
              <ul className="divide-y divide-[#263449]">
                {recentQuestions.slice(0, 3).map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onAskFromDashboard(item.question, item.language)}
                      className="flex w-full items-start justify-between gap-4 px-5 py-3 text-left hover:bg-[#1B2940]/55 transition-colors"
                    >
                      <span className="text-sm text-[#F1F5F9] line-clamp-1">
                        {item.question}
                      </span>
                      <span className="shrink-0 text-xs text-[#94A3B8]">
                        {item.timestamp}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Right column: Knowledge Graph Preview */}
        <section className="flex flex-col rounded-xl border border-[#263449] bg-[#151F32] overflow-hidden lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#263449] px-5 py-3.5">
            <h3 className="text-sm font-semibold text-[#F1F5F9]">
              Knowledge Graph Preview
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('graph')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#38BDF8] hover:text-[#7DD3FC] transition-colors"
            >
              Explore Graph
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="h-80 flex-1 min-h-[300px]">
            {graphNodes.length === 0 ? (
              <div className="flex h-full items-center justify-center bg-[#0B1120] px-6 text-center text-xs text-[#94A3B8]">
                Upload a PDF or TXT document to generate the Knowledge Graph preview.
              </div>
            ) : (
              <GraphCanvas
                nodesData={graphNodes}
                edgesData={graphEdges}
                selectedNodeId={null}
                searchQuery=""
                compact
              />
            )}
          </div>

          <div className="border-t border-[#263449] bg-[#0F172A]/80 px-4 py-2.5 text-xs text-[#94A3B8]">
            {graphNodes.length} entities • {graphEdges.length} relationships indexed
          </div>
        </section>
      </div>
    </div>
  );
}
