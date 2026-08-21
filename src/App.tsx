/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  BarChart3, 
  Plus, 
  Layers, 
  Vote, 
  TrendingUp, 
  Share2, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles,
  Zap
} from 'lucide-react';
import { FilterState, Poll, PollStatus, VoteRecord } from './types';
import { INITIAL_POLLS } from './data/initialPolls';
import { Navbar } from './components/Navbar';
import { PollFilters } from './components/PollFilters';
import { PollCard } from './components/PollCard';
import { CreatorAnalyticsModal } from './components/CreatorAnalyticsModal';
import { VoteModal } from './components/VoteModal';
import { CreatePollModal } from './components/CreatePollModal';
import { GlobalAnalyticsView } from './components/GlobalAnalyticsView';

export default function App() {
  // Primary state loaded with localStorage persistence
  const [polls, setPolls] = useState<Poll[]>(() => {
    try {
      const saved = localStorage.getItem('pollcraft_polls_data_v1');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to load saved polls, falling back to initial data');
    }
    return INITIAL_POLLS;
  });

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('pollcraft_polls_data_v1', JSON.stringify(polls));
    } catch (e) {
      console.warn('Failed to save polls');
    }
  }, [polls]);

  // Active view: 'manage' (Creator grid), 'vote' (Participant feed), 'analytics' (Global Analytics)
  const [activeView, setActiveView] = useState<'manage' | 'vote' | 'analytics'>('manage');

  // Filter state
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    status: 'all',
    category: 'all',
    sortBy: 'newest',
    tag: null,
    onlyMyPolls: false,
  });

  // Modals state
  const [analyticsPoll, setAnalyticsPoll] = useState<Poll | null>(null);
  const [votePoll, setVotePoll] = useState<Poll | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Real-time live vote stream simulator
  const [isSimulatingLive, setIsSimulatingLive] = useState(true);
  const [liveStreamTickCount, setLiveStreamTickCount] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Toast helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Real-time vote generation loop
  useEffect(() => {
    if (!isSimulatingLive) return;

    const interval = setInterval(() => {
      // Pick a random active poll to inject a live vote
      setPolls(prevPolls => {
        const activePolls = prevPolls.filter(p => p.status === 'active' && p.options.length > 0);
        if (activePolls.length === 0) return prevPolls;

        const targetPoll = activePolls[Math.floor(Math.random() * activePolls.length)];
        const randomOptIndex = Math.floor(Math.random() * targetPoll.options.length);
        const randomOpt = targetPoll.options[randomOptIndex];

        const devices: ('Desktop' | 'Mobile' | 'Tablet')[] = ['Desktop', 'Mobile', 'Tablet'];
        const regions = ['United States', 'Germany', 'Japan', 'United Kingdom', 'Canada', 'India', 'Australia'];
        const randomDevice = devices[Math.floor(Math.random() * devices.length)];
        const randomRegion = regions[Math.floor(Math.random() * regions.length)];

        const newRecord: VoteRecord = {
          id: `live_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          pollId: targetPoll.id,
          optionIds: [randomOpt.id],
          timestamp: Date.now(),
          device: randomDevice,
          region: randomRegion,
          isVerified: Math.random() > 0.4,
          voterHash: `usr_${Math.random().toString(36).substring(2, 7)}`,
        };

        const updatedPolls = prevPolls.map(p => {
          if (p.id === targetPoll.id) {
            const updatedOptions = p.options.map(opt => 
              opt.id === randomOpt.id ? { ...opt, votes: opt.votes + 1 } : opt
            );
            return {
              ...p,
              options: updatedOptions,
              totalVotes: p.totalVotes + 1,
              views: p.views + (Math.random() > 0.6 ? 1 : 0),
              voteHistory: [newRecord, ...p.voteHistory].slice(0, 100),
            };
          }
          return p;
        });

        // Also update open modal if inspecting this poll
        if (analyticsPoll && analyticsPoll.id === targetPoll.id) {
          const fresh = updatedPolls.find(p => p.id === targetPoll.id);
          if (fresh) setAnalyticsPoll(fresh);
        }

        return updatedPolls;
      });

      setLiveStreamTickCount(c => c + 1);
    }, 4500);

    return () => clearInterval(interval);
  }, [isSimulatingLive, analyticsPoll]);

  // Handle user casting a vote in the VoteModal
  const handleCastVote = (pollId: string, selectedOptionIds: string[]) => {
    setPolls(prev => {
      const updated = prev.map(p => {
        if (p.id === pollId) {
          const updatedOptions = p.options.map(opt => {
            if (selectedOptionIds.includes(opt.id)) {
              return { ...opt, votes: opt.votes + 1 };
            }
            return opt;
          });

          const newRecord: VoteRecord = {
            id: `usr_${Date.now()}`,
            pollId: p.id,
            optionIds: selectedOptionIds,
            timestamp: Date.now(),
            device: window.innerWidth < 768 ? 'Mobile' : 'Desktop',
            region: 'Your Location (Live)',
            isVerified: true,
            voterHash: `you_${Math.random().toString(36).substring(2, 6)}`,
          };

          return {
            ...p,
            options: updatedOptions,
            totalVotes: p.totalVotes + 1,
            views: p.views + 1,
            voteHistory: [newRecord, ...p.voteHistory],
          };
        }
        return p;
      });

      // Synchronize open modals
      const freshPoll = updated.find(p => p.id === pollId);
      if (freshPoll) {
        if (votePoll && votePoll.id === pollId) setVotePoll(freshPoll);
        if (analyticsPoll && analyticsPoll.id === pollId) setAnalyticsPoll(freshPoll);
      }

      return updated;
    });

    showToast('Vote successfully submitted!');
  };

  // Poll management actions
  const handleCreatePoll = (newPoll: Poll) => {
    setPolls(prev => [newPoll, ...prev]);
    showToast(`Poll "${newPoll.title.slice(0, 25)}..." created!`);
  };

  const handleUpdatePoll = (updatedPoll: Poll) => {
    setPolls(prev => prev.map(p => p.id === updatedPoll.id ? updatedPoll : p));
    setAnalyticsPoll(updatedPoll);
    showToast('Poll settings updated.');
  };

  const handleStatusChange = (pollId: string, newStatus: PollStatus) => {
    setPolls(prev => prev.map(p => p.id === pollId ? { ...p, status: newStatus } : p));
    if (analyticsPoll && analyticsPoll.id === pollId) {
      setAnalyticsPoll({ ...analyticsPoll, status: newStatus });
    }
    showToast(`Poll status updated to ${newStatus.toUpperCase()}`);
  };

  const handleDeletePoll = (pollId: string) => {
    setPolls(prev => prev.filter(p => p.id !== pollId));
    if (analyticsPoll && analyticsPoll.id === pollId) setAnalyticsPoll(null);
    if (votePoll && votePoll.id === pollId) setVotePoll(null);
    showToast('Poll deleted.');
  };

  const handleDuplicatePoll = (poll: Poll) => {
    const duplicated: Poll = {
      ...poll,
      id: `poll-${Date.now()}`,
      title: `${poll.title} (Copy)`,
      status: 'draft',
      createdAt: Date.now(),
      totalVotes: 0,
      views: 0,
      voteHistory: [],
      options: poll.options.map((opt, i) => ({
        ...opt,
        id: `opt-${Date.now()}-${i + 1}`,
        votes: 0,
      })),
    };
    setPolls(prev => [duplicated, ...prev]);
    showToast('Poll duplicated as Draft.');
  };

  const handleResetVotes = (pollId: string) => {
    setPolls(prev => prev.map(p => {
      if (p.id === pollId) {
        return {
          ...p,
          totalVotes: 0,
          views: 0,
          voteHistory: [],
          options: p.options.map(o => ({ ...o, votes: 0 })),
        };
      }
      return p;
    }));
    showToast('All votes reset to 0.');
  };

  const handleSharePoll = (poll: Poll) => {
    const shareUrl = `${window.location.origin}?pollId=${poll.id}`;
    navigator.clipboard.writeText(shareUrl);
    showToast('Poll link copied to clipboard!');
  };

  // Filter and Search Algorithm
  const filteredPolls = useMemo(() => {
    return polls.filter(poll => {
      // Keyword search on title, description, and tags
      if (filters.search) {
        const query = filters.search.toLowerCase();
        const matchTitle = poll.title.toLowerCase().includes(query);
        const matchDesc = poll.description.toLowerCase().includes(query);
        const matchTag = poll.tags.some(t => t.toLowerCase().includes(query));
        const matchOpt = poll.options.some(o => o.text.toLowerCase().includes(query));
        if (!matchTitle && !matchDesc && !matchTag && !matchOpt) return false;
      }

      // Status filter
      if (filters.status !== 'all' && poll.status !== filters.status) {
        return false;
      }

      // Category filter
      if (filters.category !== 'all' && poll.category !== filters.category) {
        return false;
      }

      // Tag filter
      if (filters.tag && !poll.tags.includes(filters.tag)) {
        return false;
      }

      // Participant view only shows active polls
      if (activeView === 'vote' && poll.status !== 'active') {
        return false;
      }

      return true;
    }).sort((a, b) => {
      switch (filters.sortBy) {
        case 'newest':
          return b.createdAt - a.createdAt;
        case 'oldest':
          return a.createdAt - b.createdAt;
        case 'most_votes':
          return b.totalVotes - a.totalVotes;
        case 'highest_engagement': {
          const rateA = a.views > 0 ? a.totalVotes / a.views : 0;
          const rateB = b.views > 0 ? b.totalVotes / b.views : 0;
          return rateB - rateA;
        }
        case 'closing_soon': {
          const expA = a.expiresAt || Infinity;
          const expB = b.expiresAt || Infinity;
          return expA - expB;
        }
        default:
          return b.createdAt - a.createdAt;
      }
    });
  }, [polls, filters, activeView]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs sm:text-sm px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Top Navigation */}
      <Navbar
        polls={polls}
        activeView={activeView}
        setActiveView={setActiveView}
        onOpenCreateModal={() => setIsCreateModalOpen(true)}
        isSimulatingLive={isSimulatingLive}
        onToggleLiveSimulation={() => setIsSimulatingLive(!isSimulatingLive)}
        liveVoteCount={liveStreamTickCount}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full flex-1">
        
        {/* VIEW 1: GLOBAL CREATOR ANALYTICS */}
        {activeView === 'analytics' && (
          <GlobalAnalyticsView
            polls={polls}
            onOpenPollAnalytics={(poll) => setAnalyticsPoll(poll)}
          />
        )}

        {/* VIEW 2 & 3: POLL MANAGEMENT & PARTICIPANT VIEW */}
        {activeView !== 'analytics' && (
          <div>
            
            {/* View Header Banner */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  {activeView === 'manage' ? (
                    <>
                      <Layers className="w-6 h-6 text-blue-600" />
                      <span>Poll Management Studio</span>
                    </>
                  ) : (
                    <>
                      <Vote className="w-6 h-6 text-emerald-600" />
                      <span>Live Participant Voting Booth</span>
                    </>
                  )}
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                  {activeView === 'manage' 
                    ? 'Search, filter, and inspect real-time performance analytics across all organizational polls.'
                    : 'Cast your vote in active company and engineering polls. Real-time percentages update instantly.'
                  }
                </p>
              </div>

              {activeView === 'manage' && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-lg shadow-sm shadow-blue-500/20 transition-all active:scale-95"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Poll</span>
                  </button>
                </div>
              )}
            </div>

            {/* Filter & Search Bar */}
            <PollFilters
              filters={filters}
              onFilterChange={(newF) => setFilters(prev => ({ ...prev, ...newF }))}
              onResetFilters={() => setFilters({
                search: '',
                status: 'all',
                category: 'all',
                sortBy: 'newest',
                tag: null,
                onlyMyPolls: false,
              })}
              polls={polls}
              filteredCount={filteredPolls.length}
            />

            {/* Polls Grid */}
            {filteredPolls.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredPolls.map((poll) => (
                  <PollCard
                    key={poll.id}
                    poll={poll}
                    onOpenAnalytics={(p) => setAnalyticsPoll(p)}
                    onOpenVoteModal={(p) => setVotePoll(p)}
                    onStatusChange={handleStatusChange}
                    onDeletePoll={handleDeletePoll}
                    onDuplicatePoll={handleDuplicatePoll}
                    onSharePoll={handleSharePoll}
                  />
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center subtle-ring">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-1">No polls found matching your filters</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
                  Try adjusting your search terms, changing the category, or resetting active filters.
                </p>
                <button
                  onClick={() => setFilters({
                    search: '',
                    status: 'all',
                    category: 'all',
                    sortBy: 'newest',
                    tag: null,
                    onlyMyPolls: false,
                  })}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg transition-colors"
                >
                  Reset All Filters
                </button>
              </div>
            )}

          </div>
        )}

      </main>

      {/* Creator Analytics Deep Dive Modal */}
      <CreatorAnalyticsModal
        poll={analyticsPoll}
        isOpen={Boolean(analyticsPoll)}
        onClose={() => setAnalyticsPoll(null)}
        onUpdatePoll={handleUpdatePoll}
        onStatusChange={handleStatusChange}
        onResetVotes={handleResetVotes}
        onSharePoll={handleSharePoll}
      />

      {/* Public Vote Participant Modal */}
      <VoteModal
        poll={votePoll}
        isOpen={Boolean(votePoll)}
        onClose={() => setVotePoll(null)}
        onCastVote={handleCastVote}
        onSharePoll={handleSharePoll}
      />

      {/* Create New Poll Modal */}
      <CreatePollModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreatePoll={handleCreatePoll}
      />

    </div>
  );
}
