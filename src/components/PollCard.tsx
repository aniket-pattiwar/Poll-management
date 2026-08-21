import React, { useState } from 'react';
import { 
  BarChart2, 
  Vote, 
  Clock, 
  Users, 
  Eye, 
  MoreVertical, 
  Share2, 
  Trash2, 
  Copy, 
  Play, 
  Pause, 
  Archive, 
  CheckCircle, 
  TrendingUp, 
  Calendar,
  Layers,
  Sparkles
} from 'lucide-react';
import { Poll, PollStatus } from '../types';

interface PollCardProps {
  poll: Poll;
  onOpenAnalytics: (poll: Poll) => void;
  onOpenVoteModal: (poll: Poll) => void;
  onStatusChange: (pollId: string, newStatus: PollStatus) => void;
  onDeletePoll: (pollId: string) => void;
  onDuplicatePoll: (poll: Poll) => void;
  onSharePoll: (poll: Poll) => void;
}

export const PollCard: React.FC<PollCardProps> = ({
  poll,
  onOpenAnalytics,
  onOpenVoteModal,
  onStatusChange,
  onDeletePoll,
  onDuplicatePoll,
  onSharePoll,
}) => {
  const [showMenu, setShowMenu] = useState(false);

  // Calculate engagement rate
  const engagementRate = poll.views > 0 
    ? Math.min(100, Math.round((poll.totalVotes / poll.views) * 100)) 
    : 0;

  // Find top leading option
  const sortedOptions = [...poll.options].sort((a, b) => b.votes - a.votes);
  const leadingOption = sortedOptions[0];

  // Format relative deadline or expiration
  const getExpirationText = () => {
    if (!poll.expiresAt) return 'No expiration';
    const diff = poll.expiresAt - Date.now();
    if (diff <= 0) return 'Ended';
    const days = Math.floor(diff / (24 * 60 * 60 * 1000));
    const hours = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    if (days > 0) return `${days}d ${hours}h left`;
    const mins = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000));
    return `${hours}h ${mins}m left`;
  };

  const getStatusBadge = () => {
    switch (poll.status) {
      case 'active':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Active
          </span>
        );
      case 'closed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
            Closed
          </span>
        );
      case 'draft':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
            Draft
          </span>
        );
      case 'archived':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200">
            Archived
          </span>
        );
    }
  };

  return (
    <div 
      id={`poll-card-${poll.id}`}
      className="bg-white border border-slate-200/90 rounded-xl p-5 hover-lift relative flex flex-col justify-between transition-all"
    >
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {getStatusBadge()}
            <span className="text-xs font-medium text-slate-500 px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200/60">
              {poll.category}
            </span>
          </div>

          {/* Action Menu */}
          <div className="relative">
            <button
              id={`btn-menu-${poll.id}`}
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showMenu && (
              <>
                <div 
                  className="fixed inset-0 z-20" 
                  onClick={() => setShowMenu(false)} 
                />
                <div className="absolute right-0 mt-1 w-44 bg-white border border-slate-200 rounded-xl shadow-lg py-1 z-30 text-xs text-slate-700 font-medium">
                  {poll.status === 'active' && (
                    <button
                      onClick={() => {
                        onStatusChange(poll.id, 'closed');
                        setShowMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-amber-600"
                    >
                      <Pause className="w-3.5 h-3.5" />
                      <span>Close Poll</span>
                    </button>
                  )}

                  {poll.status !== 'active' && (
                    <button
                      onClick={() => {
                        onStatusChange(poll.id, 'active');
                        setShowMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-emerald-600"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Set Active</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      onDuplicatePoll(poll);
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2"
                  >
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    <span>Duplicate Poll</span>
                  </button>

                  <button
                    onClick={() => {
                      onSharePoll(poll);
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2"
                  >
                    <Share2 className="w-3.5 h-3.5 text-slate-500" />
                    <span>Share Link</span>
                  </button>

                  {poll.status !== 'archived' ? (
                    <button
                      onClick={() => {
                        onStatusChange(poll.id, 'archived');
                        setShowMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-600"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      <span>Archive</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        onStatusChange(poll.id, 'active');
                        setShowMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-blue-600"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Restore Poll</span>
                    </button>
                  )}

                  <div className="border-t border-slate-100 my-1"></div>

                  <button
                    onClick={() => {
                      onDeletePoll(poll.id);
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-rose-50 text-rose-600 flex items-center gap-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Poll</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Title and Description */}
        <h3 className="font-semibold text-slate-900 text-base leading-snug mb-1.5 line-clamp-2">
          {poll.title}
        </h3>
        <p className="text-slate-500 text-xs line-clamp-2 mb-4 leading-relaxed">
          {poll.description}
        </p>

        {/* Options Progress Bar Previews */}
        <div className="space-y-2 mb-4">
          {poll.options.slice(0, 3).map((opt) => {
            const pct = poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
            const isLeader = leadingOption && leadingOption.id === opt.id && opt.votes > 0;
            return (
              <div key={opt.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-700 truncate pr-2 font-medium flex items-center gap-1.5">
                    {isLeader && <span className="text-amber-500 text-[10px]">👑</span>}
                    <span className="truncate">{opt.text}</span>
                  </span>
                  <span className="text-slate-500 shrink-0 font-mono text-[11px]">
                    {pct}% ({opt.votes})
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: opt.color || (isLeader ? '#2563eb' : '#94a3b8'),
                    }}
                  />
                </div>
              </div>
            );
          })}
          {poll.options.length > 3 && (
            <p className="text-[11px] text-slate-400 font-medium text-right pt-0.5">
              +{poll.options.length - 3} more options
            </p>
          )}
        </div>
      </div>

      {/* Footer Metrics & CTAs */}
      <div>
        {/* Meta info row */}
        <div className="grid grid-cols-3 gap-2 py-2.5 border-t border-slate-100 text-slate-500 text-xs mb-3">
          <div className="flex items-center gap-1.5">
            <Vote className="w-3.5 h-3.5 text-blue-500" />
            <span className="font-semibold text-slate-800">{poll.totalVotes}</span>
            <span className="text-slate-400 text-[11px]">votes</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-semibold text-slate-800">{poll.views}</span>
            <span className="text-slate-400 text-[11px]">views</span>
          </div>

          <div className="flex items-center gap-1.5 justify-end">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-slate-600 text-[11px] font-medium truncate">
              {getExpirationText()}
            </span>
          </div>
        </div>

        {/* Buttons: Analytics & Vote */}
        <div className="grid grid-cols-2 gap-2">
          <button
            id={`btn-analytics-${poll.id}`}
            onClick={() => onOpenAnalytics(poll)}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium text-xs border border-blue-200/80 transition-colors"
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>Live Analytics</span>
          </button>

          <button
            id={`btn-vote-${poll.id}`}
            onClick={() => onOpenVoteModal(poll)}
            disabled={poll.status !== 'active'}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg font-medium text-xs transition-colors ${
              poll.status === 'active'
                ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-xs'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Vote className="w-3.5 h-3.5" />
            <span>{poll.status === 'active' ? 'Cast Vote' : 'View Only'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
