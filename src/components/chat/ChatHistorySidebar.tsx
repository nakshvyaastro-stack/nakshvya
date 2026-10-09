/**
 * ChatHistorySidebar.tsx
 *
 * ChatGPT-style sleek consultation history sidebar and mobile drawer for AstroGuru.
 * Features:
 *  - "+ New Consultation" button
 *  - Search bar to filter past consultations
 *  - Filter by "All" vs "This Astrologer"
 *  - Chronological groupings ("Today", "Yesterday", "Previous 7 Days", "Older")
 *  - Inline session title rename & one-click delete with confirmation
 *  - Responsive: Collapsible sidebar on desktop, slide-over drawer on mobile
 */

import React, { useState, useMemo } from "react";
import {
  MessageSquarePlus,
  Search,
  X,
  Trash2,
  Edit2,
  Check,
  Clock,
  Sparkles,
  ChevronLeft,
  Wallet,
  MessageSquare,
  Filter,
} from "lucide-react";
import type { ChatSessionSummary } from "../../lib/chatSessionStore";
import { ChatSessionStore } from "../../lib/chatSessionStore";

interface ChatHistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: ChatSessionSummary[];
  activeSessionId: string | null;
  currentCounsellorSlug: string;
  currentCounsellorName: string;
  onSelectSession: (sessionId: string) => void;
  onNewChat: () => void;
  onDeleteSession: (sessionId: string) => void;
  onRenameSession: (sessionId: string, newTitle: string) => void;
  freeCredits: number;
  paidCredits: number;
  onOpenWallet: () => void;
}

export function ChatHistorySidebar({
  isOpen,
  onClose,
  sessions,
  activeSessionId,
  currentCounsellorSlug,
  currentCounsellorName,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onRenameSession,
  freeCredits,
  paidCredits,
  onOpenWallet,
}: ChatHistorySidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "current">("all");
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(null);

  // Filter sessions based on search query and astrologer filter
  const filteredSessions = useMemo(() => {
    let result = sessions;

    if (filterMode === "current") {
      result = result.filter((s) => s.counsellorSlug === currentCounsellorSlug);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.counsellorName.toLowerCase().includes(q) ||
          s.preview.toLowerCase().includes(q)
      );
    }

    return result;
  }, [sessions, filterMode, currentCounsellorSlug, searchQuery]);

  // Group chronologically (ChatGPT style)
  const groupedSessions = useMemo(() => {
    return ChatSessionStore.groupByDate(filteredSessions);
  }, [filteredSessions]);

  const handleStartRename = (e: React.MouseEvent, session: ChatSessionSummary) => {
    e.stopPropagation();
    setEditingSessionId(session.id);
    setEditingTitle(session.title);
  };

  const handleSaveRename = (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    if (editingTitle.trim()) {
      onRenameSession(sessionId, editingTitle.trim());
    }
    setEditingSessionId(null);
  };

  const handleCancelRename = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSessionId(null);
  };

  const handleConfirmDelete = (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    onDeleteSession(sessionId);
    setDeletingSessionId(null);
  };

  const formatSessionTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const isToday =
      date.getDate() === now.getDate() &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();

    if (isToday) {
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-xs z-40 md:hidden transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar Container */}
      <aside
        id="chat-history-sidebar"
        className={`fixed md:relative top-0 bottom-0 left-0 z-40 flex flex-col w-80 max-w-[85vw] h-full bg-[#070b18] border-r border-amber-500/20 text-slate-100 shadow-2xl transition-transform duration-300 ease-in-out shrink-0 select-none ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Top Header */}
        <div className="shrink-0 p-3.5 border-b border-amber-500/20 flex items-center justify-between bg-[#060913]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
              <Sparkles size={14} className="text-amber-400" />
            </div>
            <div>
              <h2 className="font-display font-bold text-xs uppercase tracking-wider text-slate-200">
                Consultation History
              </h2>
              <p className="text-[10px] text-amber-400/80">Vedic Chat Threads</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 transition-colors cursor-pointer"
            title="Close sidebar"
            aria-label="Close sidebar"
          >
            <ChevronLeft size={18} className="hidden md:block" />
            <X size={18} className="md:hidden" />
          </button>
        </div>

        {/* "+ New Consultation" Action Button (ChatGPT Style) */}
        <div className="p-3 shrink-0">
          <button
            id="btn-new-chat"
            type="button"
            onClick={() => {
              onNewChat();
              // On mobile, auto-close after starting new chat
              if (window.innerWidth < 768) onClose();
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3.5 rounded-xl bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-amber-500/15 border border-amber-500/40 hover:border-amber-400 hover:from-amber-500/25 hover:to-orange-500/25 text-amber-200 font-semibold text-xs transition-all shadow-xs hover:shadow-amber-500/10 active:scale-[0.98] cursor-pointer"
          >
            <MessageSquarePlus size={16} className="text-amber-400 shrink-0" />
            <span>+ New Consultation</span>
          </button>
        </div>

        {/* Search Bar & Filter Tabs */}
        <div className="px-3 pb-2.5 shrink-0 space-y-2">
          {/* Search Input */}
          <div className="relative">
            <Search
              size={13}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-8 pr-7 py-1.5 bg-slate-900/90 border border-slate-700/80 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-hidden focus:border-amber-500/50 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                <X size={12} />
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 p-0.5 bg-slate-900/80 rounded-lg border border-slate-800 text-[11px]">
            <button
              type="button"
              onClick={() => setFilterMode("all")}
              className={`flex-1 py-1 px-2 rounded-md font-medium transition-all text-center cursor-pointer ${
                filterMode === "all"
                  ? "bg-amber-500/20 text-amber-300 font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              All ({sessions.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("current")}
              className={`flex-1 py-1 px-2 rounded-md font-medium transition-all text-center truncate cursor-pointer ${
                filterMode === "current"
                  ? "bg-amber-500/20 text-amber-300 font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              title={currentCounsellorName}
            >
              {currentCounsellorName.split(" ")[0]} (
              {sessions.filter((s) => s.counsellorSlug === currentCounsellorSlug).length})
            </button>
          </div>
        </div>

        {/* Sessions Scroll List */}
        <div className="flex-1 overflow-y-auto px-2 py-1 space-y-4 text-xs no-scrollbar">
          {groupedSessions.length === 0 ? (
            <div className="py-12 px-4 text-center space-y-2.5">
              <div className="w-10 h-10 mx-auto rounded-full bg-slate-800/80 border border-slate-700/60 flex items-center justify-center text-slate-400">
                <MessageSquare size={18} />
              </div>
              <p className="text-xs text-slate-400 font-medium">
                {searchQuery
                  ? "No matching consultations found."
                  : "No past consultations yet."}
              </p>
              <p className="text-[11px] text-slate-500">
                {searchQuery
                  ? "Try different keywords or clear search."
                  : "Ask any question about your Kundli to start your reading."}
              </p>
            </div>
          ) : (
            groupedSessions.map((group) => (
              <div key={group.label} className="space-y-1">
                {/* Time Group Label */}
                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Clock size={11} className="text-amber-400" />
                  <span>{group.label}</span>
                </div>

                {/* Conversation Items */}
                <div className="space-y-1">
                  {group.sessions.map((session) => {
                    const isActive = session.id === activeSessionId;
                    const isEditing = editingSessionId === session.id;
                    const isConfirmingDelete = deletingSessionId === session.id;

                    return (
                      <div
                        key={session.id}
                        onClick={() => {
                          if (!isEditing && !isConfirmingDelete) {
                            onSelectSession(session.id);
                            if (window.innerWidth < 768) onClose();
                          }
                        }}
                        className={`group relative rounded-xl p-2.5 transition-all cursor-pointer border ${
                          isActive
                            ? "bg-amber-500/15 border-amber-500/40 text-amber-200 shadow-xs"
                            : "bg-slate-900/50 hover:bg-slate-800/70 border-slate-800/80 hover:border-slate-700 text-slate-300"
                        }`}
                      >
                        {/* Inline Delete Confirmation Overlay */}
                        {isConfirmingDelete ? (
                          <div
                            className="flex items-center justify-between gap-2 py-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="text-[11px] text-rose-300 font-medium">
                              Delete this chat?
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => handleConfirmDelete(e, session.id)}
                                className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold text-[10px]"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeletingSessionId(null);
                                }}
                                className="px-2 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 text-[10px]"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : isEditing ? (
                          /* Inline Edit Title */
                          <div
                            className="flex items-center gap-1.5"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              type="text"
                              value={editingTitle}
                              onChange={(e) => setEditingTitle(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleSaveRename(e as any, session.id);
                                if (e.key === "Escape") handleCancelRename(e as any);
                              }}
                              autoFocus
                              className="flex-1 px-2 py-1 bg-slate-950 border border-amber-500/50 rounded text-xs text-white focus:outline-hidden"
                            />
                            <button
                              type="button"
                              onClick={(e) => handleSaveRename(e, session.id)}
                              className="p-1 rounded bg-emerald-600/80 hover:bg-emerald-500 text-white"
                              title="Save title"
                            >
                              <Check size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={handleCancelRename}
                              className="p-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-300"
                              title="Cancel"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ) : (
                          /* Normal Conversation Row */
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <img
                                  src={session.counsellorPortrait}
                                  alt={session.counsellorName}
                                  className="w-5 h-5 rounded-full object-cover border border-amber-500/30 shrink-0"
                                  onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                      session.counsellorName
                                    )}&background=1e293b&color=cbd5e1`;
                                  }}
                                />
                                <span
                                  className={`font-medium text-xs truncate ${
                                    isActive ? "text-amber-300 font-semibold" : "text-slate-200"
                                  }`}
                                >
                                  {session.title}
                                </span>
                              </div>

                              <span className="text-[10px] text-slate-300 shrink-0">
                                {formatSessionTime(session.updatedAt || session.createdAt)}
                              </span>
                            </div>

                            {/* Preview text */}
                            <p className="mt-1 text-[11px] text-slate-300 line-clamp-1 pl-7">
                              {session.preview || "Vedic astrology discussion"}
                            </p>

                            {/* Hover Actions (Rename / Delete) */}
                            <div className="mt-1 pl-7 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                              <span className="text-[9px] text-slate-400">
                                {session.counsellorName}
                              </span>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={(e) => handleStartRename(e, session)}
                                  className="p-1 text-slate-400 hover:text-amber-300 transition-colors"
                                  title="Rename consultation"
                                >
                                  <Edit2 size={11} />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDeletingSessionId(session.id);
                                  }}
                                  className="p-1 text-slate-400 hover:text-rose-400 transition-colors"
                                  title="Delete consultation"
                                >
                                  <Trash2 size={11} />
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 shrink-0 border-t border-amber-500/20 bg-[#060913] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
              <Wallet size={12} className="text-amber-400" />
            </div>
            <div>
              <div className="text-[11px] font-semibold text-slate-200">
                {freeCredits} Free <span className="text-slate-400">|</span> {paidCredits} Paid
              </div>
              <div className="text-[9px] text-slate-400">Consultation Credits</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenWallet}
            className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-[10px] font-bold transition-colors cursor-pointer"
          >
            Recharge
          </button>
        </div>
      </aside>
    </>
  );
}
