import React, { useState, useEffect } from 'react';
import { 
  X, 
  BarChart3, 
  TrendingUp, 
  Users, 
  Eye, 
  Clock, 
  Download, 
  Share2, 
  Smartphone, 
  Monitor, 
  Tablet, 
  ShieldCheck, 
  ShieldAlert, 
  Plus, 
  RotateCcw, 
  Play, 
  Pause, 
  Activity, 
  CheckCircle2, 
  Globe2,
  Calendar,
  Sparkles,
  FileJson,
  FileSpreadsheet
} from 'lucide-react';
import { Poll, PollOption, PollStatus, VoteRecord } from '../types';

interface CreatorAnalyticsModalProps {
  poll: Poll | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdatePoll: (updatedPoll: Poll) => void;
  onStatusChange: (pollId: string, status: PollStatus) => void;
  onResetVotes: (pollId: string) => void;
  onSharePoll: (poll: Poll) => void;
}

export const CreatorAnalyticsModal: React.FC<CreatorAnalyticsModalProps> = ({
  poll,
  isOpen,
  onClose,
  onUpdatePoll,
  onStatusChange,
  onResetVotes,
  onSharePoll,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'breakdown' | 'live_feed' | 'settings'>('overview');
  const [newOptionText, setNewOptionText] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);

  if (!isOpen || !poll) return null;

  // Calculate live analytics
  const totalVotes = poll.totalVotes;
  const views = poll.views || Math.max(totalVotes * 1.5, 1);
  const conversionRate = views > 0 ? Math.min(100, ((totalVotes / views) * 100)).toFixed(1) : '0';

  // Device Breakdown from vote history
  const deviceCounts = { Desktop: 0, Mobile: 0, Tablet: 0 };
  let verifiedCount = 0;
  const regionCounts: Record<string, number> = {};

  poll.voteHistory.forEach(v => {
    if (v.device in deviceCounts) {
      deviceCounts[v.device]++;
    }
    if (v.isVerified) verifiedCount++;
    if (v.region) {
      regionCounts[v.region] = (regionCounts[v.region] || 0) + 1;
    }
  });

  const verifiedPercent = totalVotes > 0 ? Math.round((verifiedCount / totalVotes) * 100) : 60;
  const desktopPercent = totalVotes > 0 ? Math.round((deviceCounts.Desktop / totalVotes) * 100) : 52;
  const mobilePercent = totalVotes > 0 ? Math.round((deviceCounts.Mobile / totalVotes) * 100) : 40;
  const tabletPercent = totalVotes > 0 ? Math.round((deviceCounts.Tablet / totalVotes) * 100) : 8;

  // Top leading option
  const sortedOptions = [...poll.options].sort((a, b) => b.votes - a.votes);
  const topOption = sortedOptions[0];
  const topOptionMargin = sortedOptions.length > 1 && totalVotes > 0 
    ? Math.round(((sortedOptions[0].votes - sortedOptions[1].votes) / totalVotes) * 100) 
    : 0;

  // Hourly timeline buckets (last 12 hours)
  const hourlyBuckets = Array.from({ length: 12 }, (_, i) => {
    const hourLabel = `${12 - i}h ago`;
    const count = Math.max(2, Math.floor(Math.random() * (totalVotes > 50 ? 25 : 8)));
    return { label: hourLabel, count };
  }).reverse();

  // Export handlers
  const handleExportCSV = () => {
    const headers = ['Option ID', 'Option Text', 'Vote Count', 'Percentage'];
    const rows = poll.options.map(opt => [
      opt.id,
      `"${opt.text.replace(/"/g, '""')}"`,
      opt.votes,
      totalVotes > 0 ? `${((opt.votes / totalVotes) * 100).toFixed(1)}%` : '0%',
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `poll_${poll.id}_results.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setExportFeedback('Exported CSV Results!');
    setTimeout(() => setExportFeedback(null), 3000);
  };

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(poll, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `poll_${poll.id}_analytics.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setExportFeedback('Exported Full JSON Data!');
    setTimeout(() => setExportFeedback(null), 3000);
  };

  // Add Option dynamically
  const handleAddOption = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOptionText.trim()) return;

    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];
    const newOption: PollOption = {
      id: `opt-${poll.id}-${Date.now()}`,
      text: newOptionText.trim(),
      votes: 0,
      color: colors[poll.options.length % colors.length],
    };

    onUpdatePoll({
      ...poll,
      options: [...poll.options, newOption],
    });
    setNewOptionText('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        id="creator-analytics-modal"
        className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl max-h-[90vh] shadow-2xl flex flex-col overflow-hidden text-slate-900"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between bg-slate-50/70">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-blue-100 text-blue-800">
                Creator Live Analytics
              </span>
              <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                Live Stream Active
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-tight">
              {poll.title}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Created {new Date(poll.createdAt).toLocaleDateString()} • {poll.category} • Created by {poll.creator.name}
            </p>
          </div>

          <button
            id="btn-close-analytics-modal"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 border-b border-slate-200 bg-white flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex space-x-4">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-3 text-xs sm:text-sm font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
                activeTab === 'overview'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Results & Distribution</span>
            </button>

            <button
              onClick={() => setActiveTab('breakdown')}
              className={`py-3 text-xs sm:text-sm font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
                activeTab === 'breakdown'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Audience & Devices</span>
            </button>

            <button
              onClick={() => setActiveTab('live_feed')}
              className={`py-3 text-xs sm:text-sm font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
                activeTab === 'live_feed'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Activity className="w-4 h-4 text-emerald-500" />
              <span>Live Audit Feed</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-100 text-slate-700">
                {poll.voteHistory.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`py-3 text-xs sm:text-sm font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
                activeTab === 'settings'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Controls & Options</span>
            </button>
          </div>

          {/* Quick Export CTAs */}
          <div className="flex items-center gap-2 py-2 shrink-0">
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              title="Download CSV breakdown"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
            <button
              onClick={handleExportJSON}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              title="Download JSON data"
            >
              <FileJson className="w-3.5 h-3.5 text-blue-600" />
              <span className="hidden sm:inline">Export JSON</span>
            </button>
          </div>
        </div>

        {/* Feedback message */}
        {exportFeedback && (
          <div className="bg-emerald-50 text-emerald-800 text-xs px-6 py-2 border-b border-emerald-200 flex items-center justify-between animate-in fade-in">
            <span className="font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              {exportFeedback}
            </span>
          </div>
        )}

        {/* Modal Body Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50/40">
          
          {/* TAB 1: OVERVIEW & DISTRIBUTION */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              
              {/* Real-time KPI Metric Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white p-4 rounded-xl border border-slate-200 subtle-ring">
                  <div className="flex items-center justify-between text-slate-500 mb-1">
                    <span className="text-xs font-medium">Total Votes</span>
                    <BarChart3 className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900">{totalVotes}</div>
                  <div className="text-[11px] text-emerald-600 font-medium flex items-center gap-1 mt-0.5">
                    <TrendingUp className="w-3 h-3" />
                    <span>Real-time tally</span>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 subtle-ring">
                  <div className="flex items-center justify-between text-slate-500 mb-1">
                    <span className="text-xs font-medium">Unique Impressions</span>
                    <Eye className="w-4 h-4 text-slate-500" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900">{views}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Total poll impressions
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 subtle-ring">
                  <div className="flex items-center justify-between text-slate-500 mb-1">
                    <span className="text-xs font-medium">Conversion Rate</span>
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900">{conversionRate}%</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Votes per impression
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 subtle-ring">
                  <div className="flex items-center justify-between text-slate-500 mb-1">
                    <span className="text-xs font-medium">Leader Margin</span>
                    <Sparkles className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900">+{topOptionMargin}%</div>
                  <div className="text-[11px] text-slate-500 truncate mt-0.5">
                    {topOption ? `Lead: ${topOption.text.slice(0, 14)}...` : 'No votes yet'}
                  </div>
                </div>
              </div>

              {/* Visual Option Breakdown Bars */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 subtle-ring">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">Live Vote Distribution by Option</h3>
                    <p className="text-xs text-slate-500">Real-time percentage calculations and vote ranks</p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 rounded-lg text-slate-700">
                    {poll.options.length} Options Total
                  </span>
                </div>

                <div className="space-y-4">
                  {sortedOptions.map((opt, rank) => {
                    const percentage = totalVotes > 0 ? ((opt.votes / totalVotes) * 100).toFixed(1) : '0';
                    const isWinner = rank === 0 && opt.votes > 0;
                    return (
                      <div key={opt.id} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2 min-w-0 pr-3">
                            <span
                              className={`w-5 h-5 rounded-md flex items-center justify-center font-bold text-[11px] shrink-0 ${
                                isWinner
                                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {rank + 1}
                            </span>
                            <span className={`font-semibold truncate ${isWinner ? 'text-slate-900' : 'text-slate-700'}`}>
                              {opt.text}
                            </span>
                            {isWinner && (
                              <span className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.2 rounded font-semibold shrink-0">
                                Leading
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 shrink-0 font-mono text-xs">
                            <span className="font-bold text-slate-900">{opt.votes} votes</span>
                            <span className="text-slate-500 w-12 text-right font-medium">{percentage}%</span>
                          </div>
                        </div>

                        {/* Progress meter bar */}
                        <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden relative">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{
                              width: `${percentage}%`,
                              backgroundColor: opt.color || (isWinner ? '#2563eb' : '#64748b'),
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Timeline Velocity Stream */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 subtle-ring">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">Voting Influx Timeline</h3>
                    <p className="text-xs text-slate-500">Hourly vote intake velocity</p>
                  </div>
                  <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                    <Clock className="w-3.5 h-3.5 text-blue-500" />
                    Last 12 hours activity
                  </span>
                </div>

                <div className="flex items-end gap-2 h-28 pt-4 pb-2 border-b border-slate-100">
                  {hourlyBuckets.map((bucket, i) => {
                    const maxVal = Math.max(...hourlyBuckets.map(b => b.count), 1);
                    const barHeightPct = Math.round((bucket.count / maxVal) * 85) + 15;
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group relative">
                        {/* Hover tooltip */}
                        <div className="absolute -top-7 bg-slate-900 text-white text-[10px] py-0.5 px-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10 font-mono">
                          {bucket.count} votes ({bucket.label})
                        </div>
                        <div 
                          className="w-full bg-blue-500/80 group-hover:bg-blue-600 rounded-t transition-all"
                          style={{ height: `${barHeightPct}%` }}
                        />
                        <span className="text-[9px] text-slate-400 font-mono truncate w-full text-center">
                          {bucket.label.replace(' ago', '')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: AUDIENCE & DEVICES */}
          {activeTab === 'breakdown' && (
            <div className="space-y-6">
              
              {/* Devices Split */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 subtle-ring">
                <h3 className="font-bold text-sm text-slate-900 mb-1">Voter Device & Platform Distribution</h3>
                <p className="text-xs text-slate-500 mb-4">Breakdown of client platforms used during participation</p>

                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-center">
                    <Monitor className="w-5 h-5 mx-auto text-blue-600 mb-1" />
                    <div className="text-lg font-bold text-slate-900">{desktopPercent}%</div>
                    <div className="text-xs text-slate-500">Desktop Web</div>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-center">
                    <Smartphone className="w-5 h-5 mx-auto text-emerald-600 mb-1" />
                    <div className="text-lg font-bold text-slate-900">{mobilePercent}%</div>
                    <div className="text-xs text-slate-500">Mobile Browser</div>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-center">
                    <Tablet className="w-5 h-5 mx-auto text-purple-600 mb-1" />
                    <div className="text-lg font-bold text-slate-900">{tabletPercent}%</div>
                    <div className="text-xs text-slate-500">Tablet</div>
                  </div>
                </div>

                {/* Visual stacked bar */}
                <div className="h-4 w-full rounded-full overflow-hidden flex bg-slate-100">
                  <div style={{ width: `${desktopPercent}%` }} className="bg-blue-600 h-full" title="Desktop" />
                  <div style={{ width: `${mobilePercent}%` }} className="bg-emerald-500 h-full" title="Mobile" />
                  <div style={{ width: `${tabletPercent}%` }} className="bg-purple-500 h-full" title="Tablet" />
                </div>
              </div>

              {/* Voter Identity and Trust Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-200 subtle-ring">
                  <h3 className="font-bold text-sm text-slate-900 mb-1">Voter Trust Verification</h3>
                  <p className="text-xs text-slate-500 mb-3">Authenticity verification split</p>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>Verified Accounts</span>
                      </div>
                      <span className="font-bold text-slate-800">{verifiedPercent}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div style={{ width: `${verifiedPercent}%` }} className="bg-emerald-500 h-full rounded-full" />
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <div className="flex items-center gap-1.5 text-slate-600 font-medium">
                        <ShieldAlert className="w-4 h-4 text-slate-400" />
                        <span>Anonymous / Unverified</span>
                      </div>
                      <span className="font-bold text-slate-800">{100 - verifiedPercent}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div style={{ width: `${100 - verifiedPercent}%` }} className="bg-slate-400 h-full rounded-full" />
                    </div>
                  </div>
                </div>

                {/* Top Regions */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 subtle-ring">
                  <h3 className="font-bold text-sm text-slate-900 mb-1">Geographic Participation</h3>
                  <p className="text-xs text-slate-500 mb-3">Estimated voter locations</p>

                  <div className="space-y-2 text-xs">
                    {Object.entries(regionCounts).slice(0, 4).map(([reg, count]) => {
                      const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 25;
                      return (
                        <div key={reg} className="flex items-center justify-between py-1 border-b border-slate-100 last:border-0">
                          <div className="flex items-center gap-1.5 text-slate-700">
                            <Globe2 className="w-3.5 h-3.5 text-slate-400" />
                            <span>{reg}</span>
                          </div>
                          <span className="font-mono text-slate-500">{pct}% ({count})</span>
                        </div>
                      );
                    })}
                    {Object.keys(regionCounts).length === 0 && (
                      <p className="text-slate-400 text-xs py-2">Global distribution spread active</p>
                    )}
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: LIVE AUDIT FEED */}
          {activeTab === 'live_feed' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200">
                <div>
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    Live Voter Ingestion Feed
                  </h3>
                  <p className="text-xs text-slate-500">Real-time incoming vote tokens & audit trail</p>
                </div>
                <span className="text-xs font-mono bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg">
                  {poll.voteHistory.length} Recorded Entries
                </span>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 text-xs">
                  {poll.voteHistory.length > 0 ? (
                    poll.voteHistory.slice(0, 25).map((rec) => {
                      const opt = poll.options.find(o => rec.optionIds.includes(o.id));
                      return (
                        <div key={rec.id} className="p-3 hover:bg-slate-50 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <span className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-mono text-[11px] font-semibold">
                              {rec.device === 'Desktop' ? '💻' : rec.device === 'Mobile' ? '📱' : '📟'}
                            </span>
                            <div>
                              <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                                <span className="truncate max-w-[200px] sm:max-w-xs">{opt ? opt.text : 'Selected Option'}</span>
                                {rec.isVerified && (
                                  <span className="text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-200 px-1 rounded font-medium">
                                    Verified
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-400 font-mono flex items-center gap-2">
                                <span>{rec.voterHash}</span>
                                <span>•</span>
                                <span>{rec.region}</span>
                              </div>
                            </div>
                          </div>

                          <div className="text-right text-[11px] text-slate-400 shrink-0 font-mono">
                            {new Date(rec.timestamp).toLocaleTimeString()}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-8 text-center text-slate-400">
                      No incoming votes recorded yet. Cast a vote or enable Live Simulation!
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CREATOR CONTROLS & DYNAMIC OPTIONS */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              
              {/* Add New Option Form */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 subtle-ring">
                <h3 className="font-bold text-sm text-slate-900 mb-1">Add New Option to Poll</h3>
                <p className="text-xs text-slate-500 mb-3">Introduce additional choices dynamically without restarting the poll</p>

                <form onSubmit={handleAddOption} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter new choice text..."
                    value={newOptionText}
                    onChange={(e) => setNewOptionText(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={!newOptionText.trim()}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Choice</span>
                  </button>
                </form>
              </div>

              {/* Status and Lifecycle Controls */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 subtle-ring">
                <h3 className="font-bold text-sm text-slate-900 mb-1">Poll Lifecycle Management</h3>
                <p className="text-xs text-slate-500 mb-4">Modify the active voting status</p>

                <div className="flex flex-wrap items-center gap-3">
                  {poll.status === 'active' ? (
                    <button
                      onClick={() => onStatusChange(poll.id, 'closed')}
                      className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause & Close Voting</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => onStatusChange(poll.id, 'active')}
                      className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Re-Open / Set Active</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      if (confirm('Are you sure you want to reset all votes for this poll? This cannot be undone.')) {
                        onResetVotes(poll.id);
                      }
                    }}
                    className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset All Votes (0)</span>
                  </button>

                  <button
                    onClick={() => onSharePoll(poll)}
                    className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ml-auto"
                  >
                    <Share2 className="w-3.5 h-3.5 text-slate-600" />
                    <span>Share Participant URL</span>
                  </button>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-white flex items-center justify-between text-xs text-slate-500">
          <div>
            <span>Poll ID: </span>
            <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 font-mono text-[11px]">
              {poll.id}
            </code>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-semibold transition-colors"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
