import React from 'react';
import { Send, Languages } from 'lucide-react';

export default function ChatInput({
  value,
  onChange,
  onSubmit,
  language,
  onLanguageChange,
  isLoading,
}) {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !isLoading) {
        onSubmit();
      }
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim() && !isLoading) {
          onSubmit();
        }
      }}
      className="border-t border-[#263449] bg-[#0F172A] p-3 sm:p-4"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-2.5 sm:flex-row sm:items-center">
        {/* Language selector */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="flex h-10 items-center gap-1.5 rounded-lg border border-[#263449] bg-[#151F32] px-2.5">
            <Languages className="h-4 w-4 text-[#94A3B8]" />
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value)}
              aria-label="Select response language"
              className="bg-transparent text-xs font-medium text-[#F1F5F9] focus:outline-none cursor-pointer"
            >
              <option value="English" className="bg-[#151F32] text-[#F1F5F9]">
                English
              </option>
              <option value="Hindi" className="bg-[#151F32] text-[#F1F5F9]">
                Hindi (हिन्दी)
              </option>
            </select>
          </div>
        </div>

        {/* Input + Send button */}
        <div className="flex flex-1 items-center gap-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            placeholder={
              language === 'Hindi'
                ? 'अपने दस्तावेज़ों के बारे में कुछ पूछें...'
                : 'Ask a question about your uploaded documents...'
            }
            className="h-10 flex-1 rounded-lg border border-[#263449] bg-[#151F32] px-3.5 text-sm text-[#F1F5F9] placeholder-[#94A3B8] focus:border-[#818CF8] focus:bg-[#1B2940] focus:outline-none disabled:opacity-60 transition-colors"
          />
          <button
            type="submit"
            disabled={!value.trim() || isLoading}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#818CF8] px-4 text-sm font-medium text-[#0B1120] hover:bg-[#939DFB] disabled:cursor-not-allowed disabled:opacity-45 transition-colors"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>
      </div>
    </form>
  );
}
