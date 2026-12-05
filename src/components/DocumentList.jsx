import React from 'react';
import { FileText, Trash2, CheckCircle2, Clock, FolderOpen } from 'lucide-react';

function StatusBadge({ status }) {
  if (status === 'Indexed') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#34D399]/10 px-2.5 py-0.5 text-xs font-medium text-[#34D399] border border-[#34D399]/25">
        <CheckCircle2 className="h-3 w-3" />
        Indexed
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBBF24]/10 px-2.5 py-0.5 text-xs font-medium text-[#FBBF24] border border-[#FBBF24]/25">
      <Clock className="h-3 w-3" />
      {status}
    </span>
  );
}

export default function DocumentList({ documents, onDelete, searchQuery = '' }) {
  const filteredDocs = documents.filter((doc) =>
    doc.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  if (documents.length === 0) {
    return (
      <div className="rounded-xl border border-[#263449] bg-[#151F32] px-6 py-12 text-center">
        <FolderOpen className="mx-auto h-8 w-8 text-[#94A3B8]" />
        <h3 className="mt-3 text-sm font-medium text-[#F1F5F9]">
          No documents uploaded yet
        </h3>
        <p className="mt-1 text-xs text-[#94A3B8]">
          Upload PDF or TXT files above to build your multilingual knowledge base.
        </p>
      </div>
    );
  }

  if (filteredDocs.length === 0) {
    return (
      <div className="rounded-xl border border-[#263449] bg-[#151F32] px-6 py-10 text-center">
        <p className="text-sm font-medium text-[#F1F5F9]">
          No matching documents found
        </p>
        <p className="mt-1 text-xs text-[#94A3B8]">
          Try clearing or changing your search query.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#263449] bg-[#151F32]">
      {/* Desktop table view */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#263449] bg-[#0F172A]/80 text-xs font-medium text-[#94A3B8]">
            <tr>
              <th className="px-5 py-3">File Name</th>
              <th className="px-5 py-3">File Size</th>
              <th className="px-5 py-3">Upload Date</th>
              <th className="px-5 py-3">Processing Status</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#263449]">
            {filteredDocs.map((doc) => (
              <tr
                key={doc.id}
                className="hover:bg-[#1B2940]/60 transition-colors"
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#1B2940] border border-[#263449] text-[#818CF8]">
                      <FileText className="h-3.5 w-3.5" />
                    </div>
                    <span className="font-medium text-[#F1F5F9]">{doc.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-[#94A3B8]">{doc.size}</td>
                <td className="px-5 py-3.5 text-[#94A3B8]">{doc.uploadDate}</td>
                <td className="px-5 py-3.5">
                  <StatusBadge status={doc.status} />
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => onDelete(doc.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#94A3B8] hover:bg-red-500/10 hover:text-red-400 transition-colors"
                    aria-label={`Delete ${doc.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card view */}
      <div className="divide-y divide-[#263449] md:hidden">
        {filteredDocs.map((doc) => (
          <div key={doc.id} className="p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="h-4 w-4 shrink-0 text-[#818CF8]" />
                <span className="truncate text-sm font-medium text-[#F1F5F9]">
                  {doc.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onDelete(doc.id)}
                className="rounded-md p-1.5 text-[#94A3B8] hover:bg-red-500/10 hover:text-red-400 transition-colors"
                aria-label={`Delete ${doc.name}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8]">
              <span>
                {doc.size} • {doc.uploadDate}
              </span>
              <StatusBadge status={doc.status} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
