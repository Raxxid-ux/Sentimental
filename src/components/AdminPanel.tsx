import React, { useState } from 'react';
import {
  Activity,
  FolderKanban,
  MessageSquareHeart,
  Trash2,
  Download,
  Eye,
  Edit3,
  ArrowLeft,
  Search,
  KeyRound,
} from 'lucide-react';
import { GIFT_THEMES, GiftPackage } from '../data/sentimentsData';
import {
  AuditLogEntry,
  ReceiverReplyEntry,
  clearAuditLogs,
  logAppEvent,
} from '../utils/storageAndLogs';

interface AdminPanelProps {
  logs: AuditLogEntry[];
  gifts: GiftPackage[];
  replies: ReceiverReplyEntry[];
  onRefreshLogs: (updated: AuditLogEntry[]) => void;
  onDeleteGift: (giftId: string) => void;
  onInspectGiftAsReceiver: (gift: GiftPackage) => void;
  onEditGiftAsSender: (gift: GiftPackage) => void;
  onCloseAdmin: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  logs,
  gifts,
  replies,
  onRefreshLogs,
  onDeleteGift,
  onInspectGiftAsReceiver,
  onEditGiftAsSender,
  onCloseAdmin,
}) => {
  const [activeTab, setActiveTab] = useState<'logs' | 'gifts' | 'replies'>(
    'logs'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const filteredLogs = logs.filter((entry) => {
    const matchesCat =
      categoryFilter === 'ALL' || entry.category === categoryFilter;
    const matchesQuery =
      !searchQuery.trim() ||
      entry.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.pageName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.actor.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const handleExportLogs = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      totalGifts: gifts.length,
      totalLogs: logs.length,
      totalReplies: replies.length,
      gifts,
      logs,
      replies,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sentiments_activity_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="rounded-2xl bg-[#1E0D14]/95 border border-[#C49A59]/45 p-6 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="font-editorial text-3xl font-semibold text-[#F6F0E8]">
              Management Console
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#EBCBC7]/80">
              Overview of activity, gift pages, and replies.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportLogs}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#14080D] border border-[#C49A59]/35 text-xs text-[#F6F0E8] hover:border-[#C49A59] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#C49A59]" />
              <span>Export Data</span>
            </button>

            <button
              type="button"
              onClick={onCloseAdmin}
              className="min-h-[42px] px-4 py-2 rounded-xl paper-surface text-[#4A1728] font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 border-t border-[#C49A59]/20">
          <div className="p-3.5 rounded-xl bg-[#13070C] border border-[#C49A59]/20">
            <span className="text-[11px] font-mono uppercase text-[#DDA6AE]/75">
              Events
            </span>
            <p className="mt-1 font-mono text-2xl font-semibold text-[#F6F0E8] tabular-nums">
              {logs.length}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#13070C] border border-[#C49A59]/20">
            <span className="text-[11px] font-mono uppercase text-[#DDA6AE]/75">
              Gift Pages
            </span>
            <p className="mt-1 font-mono text-2xl font-semibold text-[#C49A59] tabular-nums">
              {gifts.length}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#13070C] border border-[#C49A59]/20">
            <span className="text-[11px] font-mono uppercase text-[#DDA6AE]/75">
              Total Cards
            </span>
            <p className="mt-1 font-mono text-2xl font-semibold text-[#F6F0E8] tabular-nums">
              {gifts.reduce((acc, g) => acc + g.notes.length, 0)}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#13070C] border border-[#C49A59]/20">
            <span className="text-[11px] font-mono uppercase text-[#DDA6AE]/75">
              Replies
            </span>
            <p className="mt-1 font-mono text-2xl font-semibold text-[#DDA6AE] tabular-nums">
              {replies.length}
            </p>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('logs')}
            className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-2 cursor-pointer ${
              activeTab === 'logs'
                ? 'bg-[#C49A59] text-[#28141D] font-semibold'
                : 'bg-[#13070C] text-[#EBCBC7] border border-[#C49A59]/20'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Activity ({logs.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('gifts')}
            className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-2 cursor-pointer ${
              activeTab === 'gifts'
                ? 'bg-[#C49A59] text-[#28141D] font-semibold'
                : 'bg-[#13070C] text-[#EBCBC7] border border-[#C49A59]/20'
            }`}
          >
            <FolderKanban className="w-3.5 h-3.5" />
            <span>Gift Pages ({gifts.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('replies')}
            className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-2 cursor-pointer ${
              activeTab === 'replies'
                ? 'bg-[#C49A59] text-[#28141D] font-semibold'
                : 'bg-[#13070C] text-[#EBCBC7] border border-[#C49A59]/20'
            }`}
          >
            <MessageSquareHeart className="w-3.5 h-3.5" />
            <span>Replies ({replies.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: ACTIVITY */}
      {activeTab === 'logs' && (
        <div className="mt-6 rounded-2xl bg-[#1E0D14]/95 border border-[#C49A59]/35 p-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#DDA6AE]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search activity..."
                className="w-full min-h-[42px] pl-9 pr-3.5 rounded-xl bg-[#12070C] border border-[#C49A59]/30 text-xs text-[#F6F0E8]"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl bg-[#12070C] border border-[#C49A59]/30 text-xs text-[#F6F0E8]"
              >
                <option value="ALL">All Categories</option>
                <option value="AUTH_ACCESS">Access</option>
                <option value="GIFT_CREATED">Created</option>
                <option value="GIFT_UPDATED">Updated</option>
                <option value="GIFT_OPENED">Opened</option>
                <option value="CARD_VIEWED">Card Viewed</option>
                <option value="LETTER_UNFOLDED">Letter Opened</option>
                <option value="RECEIVER_REPLY">Replies</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  const cleared = clearAuditLogs();
                  const reseeded = logAppEvent(
                    'ADMIN_ACTION',
                    'Admin',
                    'admin',
                    'Cleared activity history'
                  );
                  onRefreshLogs(reseeded.length ? reseeded : cleared);
                }}
                className="min-h-[42px] px-3 rounded-xl bg-[#3A1220] border border-[#C49A59]/30 text-xs text-[#DDA6AE] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#C49A59]/25 text-[11px] font-mono uppercase text-[#C49A59]">
                  <th className="py-3 px-3">Time</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Role</th>
                  <th className="py-3 px-3">Page</th>
                  <th className="py-3 px-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C49A59]/15 text-xs">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/5">
                    <td className="py-3 px-3 font-mono text-[11px] text-[#DDA6AE]/80 whitespace-nowrap tabular-nums">
                      {new Date(log.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-[#C49A59] whitespace-nowrap">
                      {log.category}
                    </td>
                    <td className="py-3 px-3 text-[#F6F0E8] whitespace-nowrap">
                      {log.actor}
                    </td>
                    <td className="py-3 px-3 font-mono text-[#DDA6AE] whitespace-nowrap">
                      {log.pageName}
                    </td>
                    <td className="py-3 px-3">
                      <p className="text-[#F6F0E8] font-medium">
                        {log.summary}
                      </p>
                      {log.details && (
                        <p className="text-[11px] text-[#EBCBC7]/70 mt-0.5 font-mono">
                          {log.details}
                        </p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: GIFT PAGES */}
      {activeTab === 'gifts' && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {gifts.map((g) => {
            const themeInfo =
              GIFT_THEMES[g.themeId] || GIFT_THEMES.eve_midnight;
            return (
              <div
                key={g.id}
                className="rounded-2xl bg-[#1E0D14]/95 border border-[#C49A59]/40 p-6 flex flex-col justify-between shadow-xl"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#C49A59]/20">
                    <div>
                      <span className="font-mono text-xs text-[#C49A59]">
                        Page: <strong>{g.pageName}</strong>
                      </span>
                      <h3 className="font-editorial text-2xl font-semibold text-[#F6F0E8]">
                        {g.greetingTitle} ({g.recipientName})
                      </h3>
                    </div>

                    <div className="px-3 py-1.5 rounded-xl bg-[#12070C] border border-[#C49A59]/40 flex items-center gap-1.5 font-mono text-xs text-[#C49A59]">
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Encrypted ({g.passcodeHash})</span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 text-xs text-[#EBCBC7]/85">
                    <p>
                      <strong className="text-[#F6F0E8]">Theme:</strong>{' '}
                      {themeInfo.name}
                    </p>
                    <p>
                      <strong className="text-[#F6F0E8]">Cards:</strong>{' '}
                      {g.notes.length} cards
                    </p>
                    <p>
                      <strong className="text-[#F6F0E8]">
                        Fading Quotes ({g.receiverQuotes?.length || 0}):
                      </strong>{' '}
                      {g.showBackgroundQuotes ? 'Active' : 'Hidden'}
                    </p>
                    <p>
                      <strong className="text-[#F6F0E8]">Letter:</strong> “
                      {g.letter.salutation}” by{' '}
                      <strong>{g.letter.senderName}</strong>
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#C49A59]/20 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onInspectGiftAsReceiver(g)}
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#C49A59] text-[#28141D] font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Open Gift</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onEditGiftAsSender(g)}
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#4A1728] border border-[#C49A59]/40 text-[#F6F0E8] text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#C49A59]" />
                      <span>Edit</span>
                    </button>
                  </div>

                  {gifts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteGift(g.id)}
                      className="min-h-[38px] px-3 rounded-xl bg-[#12070C] border border-red-400/30 text-red-300 text-xs inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: REPLIES */}
      {activeTab === 'replies' && (
        <div className="mt-6 rounded-2xl bg-[#1E0D14]/95 border border-[#C49A59]/35 p-6 shadow-xl">
          {replies.length === 0 ? (
            <p className="text-sm text-[#DDA6AE]/80 py-8 text-center">
              No replies yet.
            </p>
          ) : (
            <div className="space-y-3">
              {replies.map((r) => (
                <div
                  key={r.id}
                  className="p-4 rounded-xl bg-[#12070C] border border-[#C49A59]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-mono text-[11px] text-[#C49A59]">
                      Page: {r.pageName} · From {r.recipientName} to{' '}
                      {r.senderName}
                    </span>
                    <p className="mt-1 font-editorial italic text-lg text-[#F6F0E8]">
                      “{r.message}”
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-[#DDA6AE]/70">
                    {new Date(r.timestamp).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
