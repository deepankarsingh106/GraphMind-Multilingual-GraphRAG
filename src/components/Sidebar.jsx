import React from 'react';
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  Network,
  Settings,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'assistant', label: 'AI Assistant', icon: MessageSquare },
  { id: 'graph', label: 'Knowledge Graph', icon: Network },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({
  activePage,
  onNavigate,
  isOpen,
  onClose,
  backendStatus,
}) {
  const handleSelect = (pageId) => {
    onNavigate(pageId);
    onClose();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0F172A] border-r border-[#263449]">
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-[#263449]">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#818CF8]/15 border border-[#818CF8]/30 text-[#818CF8]">
            <Network className="h-4 w-4" />
          </div>
          <div>
            <span className="block text-sm font-semibold tracking-tight text-[#F1F5F9]">
              GraphMind
            </span>
            <span className="block text-[11px] leading-tight text-[#94A3B8]">
              MultiLingual GraphRAG
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1.5 text-[#94A3B8] hover:bg-[#1B2940] hover:text-[#F1F5F9] lg:hidden transition-colors"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main navigation">
        <p className="px-3 pb-2 text-[11px] font-medium uppercase tracking-wider text-[#94A3B8]/70">
          Workspace
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                isActive
                  ? 'bg-[#818CF8]/15 text-[#818CF8] font-medium border border-[#818CF8]/25'
                  : 'text-[#94A3B8] border border-transparent hover:bg-[#151F32] hover:text-[#F1F5F9]'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? 'text-[#818CF8]' : 'text-[#94A3B8]'
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* System Status section at bottom */}
      <div className="border-t border-[#263449] p-3">
        <div className="rounded-lg border border-[#263449] bg-[#151F32] px-3.5 py-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#F1F5F9]">
              System Status
            </span>
            {backendStatus?.connected ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#34D399]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" />
                Connected
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#FBBF24]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FBBF24]" />
                Offline
              </span>
            )}
          </div>
          <p className="mt-1 text-[11px] text-[#94A3B8]">
            {backendStatus?.connected
              ? `FAISS: ${backendStatus.indexedVectors} chunks indexed`
              : 'Start FastAPI on port 8000'}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-60">
        {sidebarContent}
      </aside>

      {/* Mobile & tablet slide-over sidebar */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0B1120]/75 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[82vw]">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
