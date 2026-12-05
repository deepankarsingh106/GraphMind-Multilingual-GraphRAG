import React, { useState, useRef, useEffect } from 'react';
import { Menu, Search, Bell, X } from 'lucide-react';

export default function Navbar({
  title,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onOpenSidebar,
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearchSubmit) {
      onSearchSubmit(searchQuery);
    }
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#263449] bg-[#0F172A]/95 px-4 sm:px-6 backdrop-blur-sm">
      {/* Left: mobile menu button + current page title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-lg p-2 text-[#94A3B8] hover:bg-[#1B2940] hover:text-[#F1F5F9] lg:hidden transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="truncate text-base sm:text-lg font-semibold tracking-tight text-[#F1F5F9]">
          {title}
        </h1>
      </div>

      {/* Right: search + notification + profile avatar */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        <form onSubmit={handleSubmit} className="relative hidden sm:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search documents and entities..."
            className="h-9 w-56 md:w-72 rounded-lg border border-[#263449] bg-[#151F32] pl-9 pr-8 text-sm text-[#F1F5F9] placeholder-[#94A3B8] focus:border-[#818CF8] focus:bg-[#1B2940] focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#F1F5F9]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </form>

        {/* Notification icon */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#263449] bg-[#151F32] text-[#94A3B8] hover:bg-[#1B2940] hover:text-[#F1F5F9] focus:outline-none transition-colors"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-lg border border-[#263449] bg-[#151F32] p-3 shadow-lg">
              <div className="flex items-center justify-between border-b border-[#263449] pb-2">
                <p className="text-xs font-semibold text-[#F1F5F9]">Activity</p>
                <span className="text-[11px] text-[#38BDF8]">Preview</span>
              </div>
              <div className="mt-2.5 space-y-2 text-xs">
                <div className="rounded-md bg-[#1B2940] px-2.5 py-2">
                  <p className="text-[#F1F5F9]">Sample knowledge graph loaded</p>
                  <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                    8 entities and 10 relationships indexed
                  </p>
                </div>
                <div className="rounded-md bg-[#1B2940]/60 px-2.5 py-2">
                  <p className="text-[#F1F5F9]">Backend API pending</p>
                  <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                    Configure endpoint in Settings when ready
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User profile avatar */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#818CF8]/35 bg-[#1B2940] text-xs font-semibold text-[#818CF8] hover:border-[#818CF8]/60 hover:bg-[#22324D] focus:outline-none transition-colors"
            aria-label="User profile"
          >
            GM
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-lg border border-[#263449] bg-[#151F32] p-3.5 shadow-lg">
              <p className="text-sm font-medium text-[#F1F5F9]">
                GraphMind Workspace
              </p>
              <p className="mt-0.5 text-xs text-[#94A3B8]">
                MultiLingual GraphRAG Project
              </p>
              <div className="mt-3 border-t border-[#263449] pt-2.5 flex items-center justify-between text-xs text-[#94A3B8]">
                <span>Languages</span>
                <span className="text-[#F1F5F9] font-medium">EN / HI</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
