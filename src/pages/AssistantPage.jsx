import React, { useEffect, useRef } from 'react';
import { MessageSquare, Trash2, Loader2, AlertCircle } from 'lucide-react';
import ChatMessage from '../components/ChatMessage';
import ChatInput from '../components/ChatInput';
import { EXAMPLE_QUESTIONS } from '../data/sampleData';

export default function AssistantPage({
  messages,
  inputValue,
  onInputChange,
  language,
  onLanguageChange,
  isLoading,
  errorMessage,
  onSendMessage,
  onClearChat,
  onInspectGraphPath,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const examples = EXAMPLE_QUESTIONS[language] || EXAMPLE_QUESTIONS.English;

  return (
    <div className="flex h-[calc(100vh-8.5rem)] min-h-[500px] flex-col overflow-hidden rounded-xl border border-[#263449] bg-[#151F32]">
      {/* Top bar inside chat container */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263449] bg-[#0F172A]/60 px-4 py-3 sm:px-5">
        <div>
          <h2 className="text-sm font-semibold text-[#F1F5F9]">
            GraphMind AI Assistant
          </h2>
          <p className="text-xs text-[#94A3B8]">
            Multilingual GraphRAG — ask in English or Hindi across all documents.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick English / Hindi answer language toggle */}
          <div className="inline-flex rounded-lg border border-[#263449] bg-[#0B1120] p-0.5 text-xs">
            {['English', 'Hindi'].map((lang) => {
              const active = language === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onLanguageChange(lang)}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    active
                      ? 'bg-[#818CF8]/20 text-[#818CF8]'
                      : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                  }`}
                >
                  {lang === 'Hindi' ? 'हिन्दी' : 'English'}
                </button>
              );
            })}
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClearChat}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#263449] bg-[#151F32] px-3 py-1.5 text-xs font-medium text-[#94A3B8] hover:bg-[#1B2940] hover:text-[#F1F5F9] transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Conversation area */}
      <div className="flex-1 overflow-y-auto bg-[#0B1120] p-4 sm:p-6">
        {messages.length === 0 ? (
          <div className="mx-auto flex h-full max-w-xl flex-col items-center justify-center text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#263449] bg-[#151F32] text-[#818CF8]">
              <MessageSquare className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-[#F1F5F9]">
              {language === 'Hindi'
                ? 'GraphMind असिस्टेंट में आपका स्वागत है'
                : 'Welcome to GraphMind Assistant'}
            </h3>
            <p className="mt-1.5 text-sm text-[#94A3B8]">
              {language === 'Hindi'
                ? 'अंग्रेज़ी या हिन्दी दस्तावेज़ों से जुड़े प्रश्न पूछें और ग्राफ़ संदर्भ के साथ उत्तर प्राप्त करें।'
                : 'Ask questions in English or Hindi to combine Knowledge Graph paths with FAISS document retrieval.'}
            </p>

            {/* Three sample questions */}
            <div className="mt-6 w-full space-y-2.5">
              {examples.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => onSendMessage(question)}
                  className="block w-full rounded-lg border border-[#263449] bg-[#151F32] px-4 py-3 text-left text-sm text-[#F1F5F9] hover:border-[#818CF8]/45 hover:bg-[#1B2940] transition-colors"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-6">
            {messages.map((msg) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                onInspectGraphPath={onInspectGraphPath}
              />
            ))}

            {isLoading && (
              <div className="flex items-center gap-2.5 text-xs text-[#94A3B8]">
                <Loader2 className="h-4 w-4 animate-spin text-[#818CF8]" />
                <span>
                  {language === 'Hindi'
                    ? 'ग्राफ़ और दस्तावेज़ खोजे जा रहे हैं...'
                    : 'Searching graph paths and document vectors...'}
                </span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2 border-t border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Bottom input bar */}
      <ChatInput
        value={inputValue}
        onChange={onInputChange}
        onSubmit={() => onSendMessage(inputValue)}
        language={language}
        onLanguageChange={onLanguageChange}
        isLoading={isLoading}
      />
    </div>
  );
}
