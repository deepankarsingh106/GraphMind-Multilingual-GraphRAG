import React, { useState } from 'react';
import { RefreshCw, Check } from 'lucide-react';
import { getApiBaseUrl, setApiBaseUrl } from '../services/api';

export default function SettingsPage({
  defaultLanguage,
  onDefaultLanguageChange,
  backendStatus,
  onRefreshConnection,
}) {
  const [apiEndpoint, setApiEndpoint] = useState(getApiBaseUrl());
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setApiBaseUrl(apiEndpoint);
    await onRefreshConnection();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-[#F1F5F9]">Settings</h2>
        <p className="mt-0.5 text-sm text-[#94A3B8]">
          Configure language preferences and FastAPI backend connection settings.
        </p>
      </div>

      {/* General preferences */}
      <form
        onSubmit={handleSave}
        className="rounded-xl border border-[#263449] bg-[#151F32] divide-y divide-[#263449]"
      >
        <div className="p-5 space-y-4">
          <h3 className="text-sm font-semibold text-[#F1F5F9]">
            Language &amp; Assistant Preferences
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="default-language"
                className="block text-xs font-medium text-[#94A3B8]"
              >
                Default Language
              </label>
              <select
                id="default-language"
                value={defaultLanguage}
                onChange={(e) => onDefaultLanguageChange(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#263449] bg-[#0F172A] px-3 text-sm text-[#F1F5F9] focus:border-[#818CF8] focus:bg-[#1B2940] focus:outline-none transition-colors"
              >
                <option value="English" className="bg-[#151F32]">
                  English
                </option>
                <option value="Hindi" className="bg-[#151F32]">
                  Hindi (हिन्दी)
                </option>
              </select>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#F1F5F9]">
              FastAPI Backend (Stage 1)
            </h3>
            <div className="flex items-center gap-2">
              {backendStatus?.connected ? (
                <span className="rounded-full border border-[#34D399]/25 bg-[#34D399]/10 px-2.5 py-0.5 text-xs font-medium text-[#34D399]">
                  Connected
                </span>
              ) : (
                <span className="rounded-full border border-[#FBBF24]/25 bg-[#FBBF24]/10 px-2.5 py-0.5 text-xs font-medium text-[#FBBF24]">
                  Offline
                </span>
              )}

              {backendStatus?.connected && (
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                    backendStatus.geminiConfigured
                      ? 'border-[#34D399]/25 bg-[#34D399]/10 text-[#34D399]'
                      : 'border-[#FBBF24]/25 bg-[#FBBF24]/10 text-[#FBBF24]'
                  }`}
                >
                  {backendStatus.geminiConfigured
                    ? 'Gemini Ready'
                    : 'Gemini Key Missing'}
                </span>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="api-endpoint"
              className="block text-xs font-medium text-[#94A3B8]"
            >
              API Base URL
            </label>
            <input
              id="api-endpoint"
              type="text"
              value={apiEndpoint}
              onChange={(e) => setApiEndpoint(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-[#263449] bg-[#0F172A] px-3 text-sm text-[#F1F5F9] focus:border-[#818CF8] focus:bg-[#1B2940] focus:outline-none transition-colors"
            />
            <p className="mt-1.5 text-xs text-[#94A3B8]">
              Set{' '}
              <code className="rounded bg-[#1B2940] border border-[#263449] px-1.5 py-0.5 text-[11px] text-[#38BDF8]">
                GEMINI_API_KEY
              </code>{' '}
              inside{' '}
              <code className="rounded bg-[#1B2940] border border-[#263449] px-1.5 py-0.5 text-[11px] text-[#38BDF8]">
                backend/.env
              </code>{' '}
              to enable Gemini answers.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between bg-[#0F172A]/70 px-5 py-3.5 rounded-b-xl">
          <div className="text-xs text-[#34D399]">
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Check className="h-3.5 w-3.5" />
                Settings saved and connection refreshed
              </span>
            )}
          </div>
          <button
            type="submit"
            className="rounded-lg bg-[#818CF8] px-4 py-2 text-sm font-medium text-[#0B1120] hover:bg-[#939DFB] transition-colors"
          >
            Save &amp; Reconnect
          </button>
        </div>
      </form>

      {/* Connection refresh card */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#263449] bg-[#151F32] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-[#F1F5F9]">
            Backend Health Check
          </h3>
          <p className="mt-0.5 text-xs text-[#94A3B8]">
            Verify FastAPI connectivity and FAISS vector count ({backendStatus?.indexedVectors || 0} indexed chunks).
          </p>
        </div>
        <button
          type="button"
          onClick={onRefreshConnection}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#263449] bg-[#1B2940] px-3.5 py-2 text-xs font-medium text-[#F1F5F9] hover:border-[#818CF8]/40 hover:bg-[#22324D] transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5 text-[#94A3B8]" />
          Check Status
        </button>
      </div>
    </div>
  );
}
