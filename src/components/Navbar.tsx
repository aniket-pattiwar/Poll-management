import React from 'react';
import { 
  BarChart3, 
  Plus, 
  Radio, 
  Layers, 
  Vote, 
  Sparkles, 
  Zap, 
  CheckCircle2 
} from 'lucide-react';
import { Poll } from '../types';

interface NavbarProps {
  polls: Poll[];
  activeView: 'manage' | 'vote' | 'analytics';
  setActiveView: (view: 'manage' | 'vote' | 'analytics') => void;
  onOpenCreateModal: () => void;
  isSimulatingLive: boolean;
  onToggleLiveSimulation: () => void;
  liveVoteCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  polls,
  activeView,
  setActiveView,
  onOpenCreateModal,
  isSimulatingLive,
  onToggleLiveSimulation,
  liveVoteCount
}) => {
  const activeCount = polls.filter(p => p.status === 'active').length;
  const totalVotes = polls.reduce((sum, p) => sum + p.totalVotes, 0);

  return (
    <header id="app-navbar" className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 subtle-ring">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo and Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-lg tracking-tight">PollCraft</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  Creator Suite
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">Real-time Poll Management & Live Analytics</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200/80 text-sm font-medium">
            <button
              id="nav-tab-manage"
              onClick={() => setActiveView('manage')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all text-xs sm:text-sm ${
                activeView === 'manage'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Layers className="w-4 h-4 text-blue-600" />
              <span>Manage Polls</span>
              <span className="ml-1 px-1.5 py-0.2 text-[11px] rounded-full bg-slate-200 text-slate-700">
                {polls.length}
              </span>
            </button>

            <button
              id="nav-tab-vote"
              onClick={() => setActiveView('vote')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all text-xs sm:text-sm ${
                activeView === 'vote'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Vote className="w-4 h-4 text-emerald-600" />
              <span>Participant View</span>
              <span className="ml-1 px-1.5 py-0.2 text-[11px] rounded-full bg-emerald-100 text-emerald-700">
                {activeCount} Live
              </span>
            </button>

            <button
              id="nav-tab-analytics"
              onClick={() => setActiveView('analytics')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all text-xs sm:text-sm ${
                activeView === 'analytics'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <BarChart3 className="w-4 h-4 text-purple-600" />
              <span className="hidden md:inline">Global Analytics</span>
              <span className="md:hidden">Analytics</span>
            </button>
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2.5">
            {/* Live Feed Simulator Button */}
            <button
              id="btn-live-simulation"
              onClick={onToggleLiveSimulation}
              title={isSimulatingLive ? 'Pause real-time simulated votes' : 'Start real-time simulated live votes'}
              className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                isSimulatingLive 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300' 
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <span className="relative flex h-2.5 w-2.5">
                {isSimulatingLive && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                )}
                <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isSimulatingLive ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
              </span>
              <span>{isSimulatingLive ? 'Live Vote Stream ON' : 'Simulate Live Votes'}</span>
              {liveVoteCount > 0 && (
                <span className="text-[10px] bg-emerald-200 text-emerald-900 px-1.5 py-0.5 rounded-md font-mono">
                  +{liveVoteCount}
                </span>
              )}
            </button>

            {/* Create Poll CTA */}
            <button
              id="btn-create-poll-header"
              onClick={onOpenCreateModal}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs sm:text-sm px-4 py-2 rounded-lg shadow-sm shadow-blue-500/30 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Poll</span>
              <span className="sm:hidden">Create</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
