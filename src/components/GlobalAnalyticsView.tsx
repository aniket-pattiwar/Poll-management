import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Vote, 
  Users, 
  Layers, 
  CheckCircle2, 
  Flame, 
  ArrowUpRight, 
  Sparkles,
  PieChart,
  ShieldCheck
} from 'lucide-react';
import { Poll } from '../types';

interface GlobalAnalyticsViewProps {
  polls: Poll[];
  onOpenPollAnalytics: (poll: Poll) => void;
}

export const GlobalAnalyticsView: React.FC<GlobalAnalyticsViewProps> = ({
  polls,
  onOpenPollAnalytics,
}) => {
  const totalPolls = polls.length;
  const totalVotes = polls.reduce((sum, p) => sum + p.totalVotes, 0);
  const totalViews = polls.reduce((sum, p) => sum + p.views, 0);
  const activePolls = polls.filter(p => p.status === 'active').length;
  
  const avgEngagement = totalViews > 0 
    ? Math.min(100, Math.round((totalVotes / totalViews) * 100)) 
    : 0;

  // Category aggregations
  const categoryStats: Record<string, { count: number; votes: number }> = {};
  polls.forEach(p => {
    if (!categoryStats[p.category]) {
      categoryStats[p.category] = { count: 0, votes: 0 };
    }
    categoryStats[p.category].count += 1;
    categoryStats[p.category].votes += p.totalVotes;
  });

  // Top performing polls by votes
  const topPolls = [...polls].sort((a, b) => b.totalVotes - a.totalVotes).slice(0, 5);

  return (
    <div id="global-analytics-view" className="space-y-6">
      
      {/* Top Headline */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-600" />
            <span>Global Poll Creator Analytics</span>
          </h2>
          <p className="text-sm text-slate-500">
            Real-time aggregate performance, audience participation trends, and engagement metrics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Real-time Data Stream
          </span>
        </div>
      </div>

      {/* Aggregate Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 subtle-ring">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Votes Cast</span>
            <Vote className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-bold text-slate-900">{totalVotes.toLocaleString()}</div>
          <div className="text-xs text-slate-500 mt-1">Across all created polls</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 subtle-ring">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Polls</span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>
          <div className="text-3xl font-bold text-slate-900">{activePolls}</div>
          <div className="text-xs text-slate-500 mt-1">Of {totalPolls} total polls</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 subtle-ring">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Avg Engagement</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-bold text-slate-900">{avgEngagement}%</div>
          <div className="text-xs text-slate-500 mt-1">Participation conversion rate</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 subtle-ring">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Impressions</span>
            <Users className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-3xl font-bold text-slate-900">{totalViews.toLocaleString()}</div>
          <div className="text-xs text-slate-500 mt-1">Total unique visits</div>
        </div>
      </div>

      {/* Main Grid: Category Performance + Top Polls Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Leaderboard Table */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 subtle-ring space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-500" />
                <span>Top Performing Polls Leaderboard</span>
              </h3>
              <p className="text-xs text-slate-500">Highest voter volume and participation density</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100 overflow-x-auto">
            {topPolls.map((p, idx) => {
              const engRate = p.views > 0 ? Math.min(100, Math.round((p.totalVotes / p.views) * 100)) : 0;
              return (
                <div key={p.id} className="py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/80 px-2 rounded-lg transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-6 h-6 rounded-md font-bold text-xs flex items-center justify-center shrink-0 ${
                      idx === 0 ? 'bg-amber-100 text-amber-800' :
                      idx === 1 ? 'bg-slate-200 text-slate-700' :
                      idx === 2 ? 'bg-amber-50 text-amber-900' : 'bg-slate-100 text-slate-500'
                    }`}>
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-slate-900 truncate">
                        {p.title}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                        <span>{p.category}</span>
                        <span>•</span>
                        <span>{p.options.length} options</span>
                        <span>•</span>
                        <span className="text-emerald-600 font-medium">{engRate}% conversion</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="font-bold text-sm text-slate-900 font-mono">{p.totalVotes}</div>
                      <div className="text-[11px] text-slate-400">votes</div>
                    </div>
                    <button
                      onClick={() => onOpenPollAnalytics(p)}
                      className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                      title="Inspect detailed analytics"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Col: Category Breakdown */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 subtle-ring space-y-4">
          <div>
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-blue-600" />
              <span>Category Breakdown</span>
            </h3>
            <p className="text-xs text-slate-500">Distribution of voter interest</p>
          </div>

          <div className="space-y-3.5">
            {Object.entries(categoryStats).map(([cat, stat]) => {
              const pct = totalVotes > 0 ? Math.round((stat.votes / totalVotes) * 100) : 0;
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 truncate pr-2">{cat}</span>
                    <span className="font-mono text-slate-500 shrink-0 font-semibold">{stat.votes} ({pct}%)</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
};
