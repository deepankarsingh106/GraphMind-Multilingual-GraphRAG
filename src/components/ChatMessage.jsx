import React from 'react';
import { Bot, User, FileText } from 'lucide-react';

export default function ChatMessage({ message }) {
  const isUser = message.role === 'user';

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
          {message.isSample && (
            <span className="rounded bg-[#1B2940] border border-[#263449] px-1.5 py-0.5 text-[10px] text-[#94A3B8]">
              Sample Preview
            </span>
          )}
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
