import React, { useState } from 'react';
import {
  Users,
  Activity,
  MessageSquareHeart,
  Trash2,
  Download,
  Eye,
  EyeOff,
  Edit3,
  ArrowLeft,
  Search,
  KeyRound,
  Copy,
  Check,
  Music,
  Palette,
  FileText,
  Layers,
  Sparkle,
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
  const [activeTab, setActiveTab] = useState<'profiles' | 'activity' | 'replies'>(
    'profiles'
  );
  const [profileSearch, setProfileSearch] = useState('');
  const [activitySearch, setActivitySearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [revealedPasswords, setRevealedPasswords] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const togglePasswordVisibility = (giftId: string) => {
    setRevealedPasswords((prev) => ({
      ...prev,
      [giftId]: !prev[giftId],
    }));
  };

  const handleCopyText = (text: string, id: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const filteredProfiles = gifts.filter((g) => {
    if (!profileSearch.trim()) return true;
    const q = profileSearch.toLowerCase();
    const passcode = (g.passcode || '1225').toLowerCase();
    return (
      g.pageName.toLowerCase().includes(q) ||
      g.recipientName.toLowerCase().includes(q) ||
      g.greetingTitle.toLowerCase().includes(q) ||
      g.letter.senderName.toLowerCase().includes(q) ||
      passcode.includes(q)
    );
  });

  const filteredLogs = logs.filter((entry) => {
    const matchesCat =
      categoryFilter === 'ALL' || entry.category === categoryFilter;
    const matchesQuery =
      !activitySearch.trim() ||
      entry.summary.toLowerCase().includes(activitySearch.toLowerCase()) ||
      entry.details.toLowerCase().includes(activitySearch.toLowerCase()) ||
      entry.pageName.toLowerCase().includes(activitySearch.toLowerCase()) ||
      entry.actor.toLowerCase().includes(activitySearch.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const handleExportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      totalProfiles: gifts.length,
      totalActivityRecords: logs.length,
      totalReplies: replies.length,
      createdProfiles: gifts.map((g) => ({
        id: g.id,
        userName: g.pageName,
        recipientName: g.recipientName,
        password: g.passcode || '1225',
        passcodeHash: g.passcodeHash,
        senderName: g.letter.senderName,
        theme: g.themeId,
        cardCount: g.notes.length,
        music: g.preferredMusicTitle,
        createdAt: g.createdAt,
      })),
      activityRecords: logs,
      replies,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sentiments_admin_records_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Bar */}
      <div className="rounded-2xl bg-[#1E0D14]/95 border border-[#C49A59]/45 p-6 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="font-editorial text-3xl font-semibold text-[#F6F0E8]">
              Management Console
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#EBCBC7]/80">
              Overview of created user profiles, access passwords, activity records, and replies.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportData}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#14080D] border border-[#C49A59]/35 text-xs text-[#F6F0E8] hover:border-[#C49A59] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#C49A59]" />
              <span>Export All Records</span>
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

        {/* Summary Metric Strip */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 border-t border-[#C49A59]/20">
          <div className="p-3.5 rounded-xl bg-[#13070C] border border-[#C49A59]/20">
            <span className="text-[11px] font-mono uppercase text-[#DDA6AE]/75">
              Created Profiles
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
              Activity Records
            </span>
            <p className="mt-1 font-mono text-2xl font-semibold text-[#F6F0E8] tabular-nums">
              {logs.length}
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

        {/* Navigation Tabs */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('profiles')}
            className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-2 cursor-pointer transition-all ${
              activeTab === 'profiles'
                ? 'bg-[#C49A59] text-[#28141D] font-semibold shadow-md'
                : 'bg-[#13070C] text-[#EBCBC7] border border-[#C49A59]/20 hover:border-[#C49A59]/40'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Created Profiles ({gifts.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('activity')}
            className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-2 cursor-pointer transition-all ${
              activeTab === 'activity'
                ? 'bg-[#C49A59] text-[#28141D] font-semibold shadow-md'
                : 'bg-[#13070C] text-[#EBCBC7] border border-[#C49A59]/20 hover:border-[#C49A59]/40'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Activity Records ({logs.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('replies')}
            className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-2 cursor-pointer transition-all ${
              activeTab === 'replies'
                ? 'bg-[#C49A59] text-[#28141D] font-semibold shadow-md'
                : 'bg-[#13070C] text-[#EBCBC7] border border-[#C49A59]/20 hover:border-[#C49A59]/40'
            }`}
          >
            <MessageSquareHeart className="w-3.5 h-3.5" />
            <span>Replies ({replies.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: CREATED PROFILES (USER NAME, PASSWORD & DETAILS) */}
      {activeTab === 'profiles' && (
        <div className="mt-6 space-y-4">
          {/* Profile Filter Search */}
          <div className="rounded-2xl bg-[#1E0D14]/95 border border-[#C49A59]/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xl">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#DDA6AE]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={profileSearch}
                onChange={(e) => setProfileSearch(e.target.value)}
                placeholder="Search profiles by user name, password, or recipient..."
                className="w-full min-h-[42px] pl-9 pr-3.5 rounded-xl bg-[#12070C] border border-[#C49A59]/30 text-xs text-[#F6F0E8] placeholder:text-[#DDA6AE]/50"
              />
            </div>
            <span className="text-xs text-[#DDA6AE]/75 font-mono">
              Showing {filteredProfiles.length} of {gifts.length} profiles
            </span>
          </div>

          {/* Profiles Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredProfiles.map((g) => {
              const themeInfo =
                GIFT_THEMES[g.themeId] || GIFT_THEMES.eve_midnight;
              const displayPass = g.passcode || '1225';
              const isPasswordVisible = revealedPasswords[g.id] ?? true; // Visible by default for admin convenience
              const photoCardsCount = g.notes.filter(
                (n) => n.type === 'image'
              ).length;
              const textCardsCount = g.notes.length - photoCardsCount;

              return (
                <div
                  key={g.id}
                  className="rounded-2xl bg-[#1E0D14]/95 border border-[#C49A59]/40 p-6 flex flex-col justify-between shadow-xl relative overflow-hidden"
                >
                  <div>
                    {/* Top Identity & Access Strip */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#C49A59]/25">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs uppercase tracking-wider text-[#C49A59]">
                            User Name:
                          </span>
                          <span className="font-mono text-sm font-semibold text-[#F6F0E8] bg-[#12070C] px-2.5 py-0.5 rounded-lg border border-[#C49A59]/30">
                            {g.pageName}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText(g.pageName, `user_${g.id}`)
                            }
                            className="p-1 text-[#DDA6AE]/70 hover:text-[#F6F0E8] cursor-pointer"
                            title="Copy user name"
                          >
                            {copiedId === `user_${g.id}` ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                        <h2 className="mt-1.5 font-editorial text-2xl font-semibold text-[#F6F0E8]">
                          {g.greetingTitle}
                        </h2>
                        <p className="text-xs text-[#EBCBC7]/75">
                          Recipient Display Name: <strong className="text-[#F6F0E8]">{g.recipientName}</strong>
                        </p>
                      </div>

                      {/* Prominent Password Access Block */}
                      <div className="p-3 rounded-xl bg-[#12070C] border border-[#C49A59]/45 flex flex-col gap-1 min-w-[190px]">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#C49A59] flex items-center gap-1">
                          <KeyRound className="w-3 h-3" />
                          <span>Access Password</span>
                        </span>

                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-sm font-bold text-[#F6F0E8] tracking-wider">
                            {isPasswordVisible ? displayPass : '••••••••'}
                          </span>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => togglePasswordVisibility(g.id)}
                              className="p-1 rounded text-[#DDA6AE] hover:text-white cursor-pointer"
                              title={
                                isPasswordVisible
                                  ? 'Mask password'
                                  : 'Reveal password'
                              }
                            >
                              {isPasswordVisible ? (
                                <EyeOff className="w-3.5 h-3.5" />
                              ) : (
                                <Eye className="w-3.5 h-3.5" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleCopyText(displayPass, `pass_${g.id}`)
                              }
                              className="p-1 rounded text-[#DDA6AE] hover:text-white cursor-pointer"
                              title="Copy password"
                            >
                              {copiedId === `pass_${g.id}` ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>

                        <span className="text-[10px] font-mono text-[#DDA6AE]/60 truncate">
                          Hash: {g.passcodeHash}
                        </span>
                      </div>
                    </div>

                    {/* Detailed Profile Specifications */}
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#EBCBC7]/85">
                      <div className="p-3 rounded-xl bg-[#14080E] border border-[#C49A59]/15 flex items-start gap-2.5">
                        <Palette className="w-4 h-4 text-[#C49A59] shrink-0 mt-0.5" />
                        <div>
                          <span className="font-mono text-[10px] uppercase text-[#DDA6AE]/75">
                            Theme
                          </span>
                          <p className="font-medium text-[#F6F0E8]">
                            {themeInfo.name}
                          </p>
                          <p className="text-[11px] text-[#EBCBC7]/70">
                            {themeInfo.tagline}
                          </p>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-[#14080E] border border-[#C49A59]/15 flex items-start gap-2.5">
                        <Layers className="w-4 h-4 text-[#C49A59] shrink-0 mt-0.5" />
                        <div>
                          <span className="font-mono text-[10px] uppercase text-[#DDA6AE]/75">
                            Card Deck
                          </span>
                          <p className="font-medium text-[#F6F0E8]">
                            {g.notes.length} Total Cards
                          </p>
                          <p className="text-[11px] text-[#EBCBC7]/70">
                            {photoCardsCount} with photo, {textCardsCount} text only
                          </p>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-[#14080E] border border-[#C49A59]/15 flex items-start gap-2.5">
                        <Music className="w-4 h-4 text-[#C49A59] shrink-0 mt-0.5" />
                        <div>
                          <span className="font-mono text-[10px] uppercase text-[#DDA6AE]/75">
                            Opening Music
                          </span>
                          <p className="font-medium text-[#F6F0E8] truncate max-w-[200px]">
                            {g.preferredMusicTitle || 'The Last of Her Kind'}
                          </p>
                          <p className="text-[11px] text-[#EBCBC7]/70 font-mono">
                            ID: {g.preferredYoutubeId || 'jdqcB_lKS1A'}
                          </p>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-[#14080E] border border-[#C49A59]/15 flex items-start gap-2.5">
                        <FileText className="w-4 h-4 text-[#C49A59] shrink-0 mt-0.5" />
                        <div>
                          <span className="font-mono text-[10px] uppercase text-[#DDA6AE]/75">
                            Letter & Sender
                          </span>
                          <p className="font-medium text-[#F6F0E8]">
                            By {g.letter.senderName}
                          </p>
                          <p className="text-[11px] text-[#EBCBC7]/70 italic truncate max-w-[200px]">
                            “{g.letter.salutation}”
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Fading Quotes & Creation Info */}
                    <div className="mt-3 p-3 rounded-xl bg-[#14080E] border border-[#C49A59]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="font-mono text-[10px] uppercase text-[#DDA6AE]/75">
                          Fading Quotes Behind Cards:
                        </span>{' '}
                        <span className="text-[#F6F0E8] font-medium">
                          {g.receiverQuotes?.length || 0} quotes ({g.showBackgroundQuotes ? 'Enabled' : 'Disabled'})
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-[#DDA6AE]/70">
                        Created {new Date(g.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-6 pt-4 border-t border-[#C49A59]/20 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onInspectGiftAsReceiver(g)}
                        className="min-h-[38px] px-3.5 rounded-xl bg-[#C49A59] text-[#28141D] font-semibold text-xs inline-flex items-center gap-1.5 shadow-md hover:bg-[#d5ab69] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Open Gift</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onEditGiftAsSender(g)}
                        className="min-h-[38px] px-3.5 rounded-xl bg-[#4A1728] border border-[#C49A59]/40 text-[#F6F0E8] text-xs inline-flex items-center gap-1.5 shadow-md hover:bg-[#5a1c31] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-[#C49A59]" />
                        <span>Edit Profile</span>
                      </button>
                    </div>

                    {gifts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteGift(g.id)}
                        className="min-h-[38px] px-3 rounded-xl bg-[#12070C] border border-red-400/30 text-red-300 text-xs inline-flex items-center gap-1 cursor-pointer hover:bg-red-950/40"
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
        </div>
      )}

      {/* TAB 2: ACTIVITY RECORDS (ALL OTHER DETAILS & LOGS) */}
      {activeTab === 'activity' && (
        <div className="mt-6 rounded-2xl bg-[#1E0D14]/95 border border-[#C49A59]/35 p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#DDA6AE]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={activitySearch}
                onChange={(e) => setActivitySearch(e.target.value)}
                placeholder="Search activity records by action, actor, or user name..."
                className="w-full min-h-[42px] pl-9 pr-3.5 rounded-xl bg-[#12070C] border border-[#C49A59]/30 text-xs text-[#F6F0E8] placeholder:text-[#DDA6AE]/50"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl bg-[#12070C] border border-[#C49A59]/30 text-xs text-[#F6F0E8]"
              >
                <option value="ALL">All Categories</option>
                <option value="AUTH_ACCESS">Access and Login</option>
                <option value="GIFT_CREATED">Profiles Created</option>
                <option value="GIFT_UPDATED">Profiles Updated</option>
                <option value="GIFT_OPENED">Gifts Opened</option>
                <option value="CARD_VIEWED">Cards Viewed</option>
                <option value="LETTER_UNFOLDED">Letters Read</option>
                <option value="RECEIVER_REPLY">Receiver Replies</option>
                <option value="ADMIN_ACTION">Admin Actions</option>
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
                className="min-h-[42px] px-3.5 rounded-xl bg-[#3A1220] border border-[#C49A59]/30 text-xs text-[#DDA6AE] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Activity</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#C49A59]/25 text-[11px] font-mono uppercase text-[#C49A59]">
                  <th className="py-3 px-3">Time</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Actor</th>
                  <th className="py-3 px-3">User / Page</th>
                  <th className="py-3 px-3">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C49A59]/15 text-xs">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/5 transition-colors">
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
                    <td className="py-3 px-3 text-[#F6F0E8] whitespace-nowrap font-medium">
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

      {/* TAB 3: RECEIVER REPLIES */}
      {activeTab === 'replies' && (
        <div className="mt-6 rounded-2xl bg-[#1E0D14]/95 border border-[#C49A59]/35 p-6 shadow-xl">
          {replies.length === 0 ? (
            <p className="text-sm text-[#DDA6AE]/80 py-10 text-center">
              No receiver replies recorded yet.
            </p>
          ) : (
            <div className="space-y-3">
              {replies.map((r) => (
                <div
                  key={r.id}
                  className="p-4 rounded-xl bg-[#12070C] border border-[#C49A59]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <span className="font-mono text-[11px] text-[#C49A59]">
                      User Name: {r.pageName} · From {r.recipientName} to {r.senderName}
                    </span>
                    <p className="mt-1 font-editorial italic text-lg text-[#F6F0E8]">
                      “{r.message}”
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-[#DDA6AE]/70 whitespace-nowrap">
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
