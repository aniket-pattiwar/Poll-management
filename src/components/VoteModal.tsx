import React, { useState, useEffect } from 'react';
import { 
  X, 
  CheckCircle2, 
  Vote, 
  Share2, 
  Check, 
  Copy, 
  Sparkles, 
  Clock, 
  Users, 
  ShieldCheck, 
  Lock,
  ExternalLink
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Poll } from '../types';

interface VoteModalProps {
  poll: Poll | null;
  isOpen: boolean;
  onClose: () => void;
  onCastVote: (pollId: string, selectedOptionIds: string[]) => void;
  onSharePoll: (poll: Poll) => void;
}

export const VoteModal: React.FC<VoteModalProps> = ({
  poll,
  isOpen,
  onClose,
  onCastVote,
  onSharePoll,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [hasVoted, setHasVoted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (poll) {
      // Check if user already voted in this session
      const votedKey = `voted_poll_${poll.id}`;
      const savedVote = localStorage.getItem(votedKey);
      if (savedVote) {
        try {
          const parsed = JSON.parse(savedVote);
          setSelectedIds(parsed);
          setHasVoted(true);
        } catch {
          setHasVoted(false);
        }
      } else {
        setSelectedIds([]);
        setHasVoted(false);
      }
    }
  }, [poll]);

  if (!isOpen || !poll) return null;

  const handleOptionToggle = (optId: string) => {
    if (hasVoted) return;

    if (poll.allowMultiple) {
      const maxChoices = poll.maxChoices || poll.options.length;
      if (selectedIds.includes(optId)) {
        setSelectedIds(selectedIds.filter(id => id !== optId));
      } else if (selectedIds.length < maxChoices) {
        setSelectedIds([...selectedIds, optId]);
      }
    } else {
      setSelectedIds([optId]);
    }
  };

  const handleSubmitVote = () => {
    if (selectedIds.length === 0) return;

    setIsSubmitting(true);
    setTimeout(() => {
      onCastVote(poll.id, selectedIds);
      localStorage.setItem(`voted_poll_${poll.id}`, JSON.stringify(selectedIds));
      setHasVoted(true);
      setIsSubmitting(false);

      // Trigger celebratory confetti
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
        });
      } catch (e) {
        // ignore if not supported
      }
    }, 400);
  };

  const handleRetakeVote = () => {
    localStorage.removeItem(`voted_poll_${poll.id}`);
    setHasVoted(false);
    setSelectedIds([]);
  };

  const handleCopyLink = () => {
    const shareUrl = `${window.location.origin}?pollId=${poll.id}`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const totalVotes = poll.totalVotes;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        id="vote-participation-modal"
        className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 bg-slate-50/60 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
                {poll.category}
              </span>
              {poll.allowMultiple && (
                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                  Multiple Choice (up to {poll.maxChoices || poll.options.length})
                </span>
              )}
              {poll.requireVerification && (
                <span className="text-xs font-medium text-emerald-700 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
              {poll.title}
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {poll.description}
            </p>
          </div>

          <button
            id="btn-close-vote-modal"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Voting Options Section */}
        <div className="p-6 space-y-3 max-h-[60vh] overflow-y-auto">
          {poll.options.map((opt) => {
            const isSelected = selectedIds.includes(opt.id);
            const percentage = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;

            return (
              <button
                key={opt.id}
                type="button"
                id={`option-btn-${opt.id}`}
                onClick={() => handleOptionToggle(opt.id)}
                disabled={hasVoted || poll.status !== 'active'}
                className={`w-full text-left p-3.5 rounded-xl border transition-all relative overflow-hidden flex flex-col gap-2 ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/50 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50/70'
                } ${hasVoted ? 'cursor-default' : 'cursor-pointer'}`}
              >
                {/* Result progress fill background when voted */}
                {hasVoted && (
                  <div
                    className="absolute inset-y-0 left-0 bg-blue-100/60 -z-0 transition-all duration-700"
                    style={{ width: `${percentage}%` }}
                  />
                )}

                <div className="flex items-center justify-between z-10 w-full">
                  <div className="flex items-center gap-3 min-w-0 pr-2">
                    <div
                      className={`w-5 h-5 rounded-${poll.allowMultiple ? 'md' : 'full'} border flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                    <span className={`text-sm font-semibold truncate ${isSelected ? 'text-blue-900' : 'text-slate-800'}`}>
                      {opt.text}
                    </span>
                  </div>

                  {/* Percentage & Vote Count Pill if voted */}
                  {hasVoted && (
                    <div className="flex items-center gap-2 font-mono text-xs shrink-0 z-10">
                      <span className="font-bold text-slate-900">{percentage}%</span>
                      <span className="text-slate-500 text-[11px]">({opt.votes})</span>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Modal Footer Controls */}
        <div className="p-6 border-t border-slate-100 bg-slate-50/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs text-slate-500 w-full sm:w-auto justify-between sm:justify-start">
            <span className="font-medium flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              {totalVotes} total votes
            </span>
            {hasVoted && (
              <span className="text-emerald-700 font-semibold flex items-center gap-1 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Vote Recorded
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            {hasVoted ? (
              <>
                <button
                  onClick={handleRetakeVote}
                  className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 rounded-lg transition-colors"
                >
                  Change Vote
                </button>
                <button
                  onClick={handleCopyLink}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg shadow-2xs transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Link Copied!' : 'Share Poll'}</span>
                </button>
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 rounded-lg shadow-2xs transition-colors"
                >
                  Close
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={onClose}
                  className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  id="btn-submit-vote"
                  onClick={handleSubmitVote}
                  disabled={selectedIds.length === 0 || isSubmitting}
                  className="flex items-center gap-2 px-5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg shadow-sm shadow-blue-500/20 transition-all active:scale-95"
                >
                  <Vote className="w-4 h-4" />
                  <span>{isSubmitting ? 'Submitting...' : 'Submit Vote'}</span>
                </button>
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
