import React from 'react';
import { 
  Search, 
  X, 
  SlidersHorizontal, 
  ArrowUpDown, 
  Filter, 
  Check, 
  Clock, 
  Tag as TagIcon,
  Flame,
  Layers
} from 'lucide-react';
import { FilterState, Poll, PollCategory, PollStatus, SortOption } from '../types';

interface PollFiltersProps {
  filters: FilterState;
  onFilterChange: (newFilters: Partial<FilterState>) => void;
  onResetFilters: () => void;
  polls: Poll[];
  filteredCount: number;
}

const CATEGORIES: PollCategory[] = [
  'Tech & Engineering',
  'Product & UX',
  'Design',
  'Marketing',
  'Company Culture',
  'Community',
  'General',
];

const STATUSES: { key: 'all' | PollStatus; label: string; dotColor: string }[] = [
  { key: 'all', label: 'All Statuses', dotColor: 'bg-slate-400' },
  { key: 'active', label: 'Active', dotColor: 'bg-emerald-500' },
  { key: 'closed', label: 'Closed', dotColor: 'bg-slate-500' },
  { key: 'draft', label: 'Draft', dotColor: 'bg-amber-500' },
  { key: 'archived', label: 'Archived', dotColor: 'bg-purple-500' },
];

export const PollFilters: React.FC<PollFiltersProps> = ({
  filters,
  onFilterChange,
  onResetFilters,
  polls,
  filteredCount,
}) => {
  // Compute counts for status badges
  const getStatusCount = (st: 'all' | PollStatus) => {
    if (st === 'all') return polls.length;
    return polls.filter(p => p.status === st).length;
  };

  // Collect all unique tags
  const allTags = Array.from(new Set(polls.flatMap(p => p.tags))).slice(0, 10);

  const isFiltered = 
    filters.search !== '' || 
    filters.status !== 'all' || 
    filters.category !== 'all' || 
    filters.tag !== null || 
    filters.sortBy !== 'newest';

  return (
    <div id="poll-filters-panel" className="bg-white border border-slate-200 rounded-xl p-4 subtle-ring mb-6 space-y-4">
      {/* Top row: Search and primary sort */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        
        {/* Search Box */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="input-search-polls"
            type="text"
            placeholder="Search polls by title, question, topic or tags..."
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            className="w-full pl-9 pr-9 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
          {filters.search && (
            <button
              id="btn-clear-search"
              onClick={() => onFilterChange({ search: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-full hover:bg-slate-200 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category Selector */}
        <div className="flex items-center gap-2">
          <select
            id="select-category-filter"
            value={filters.category}
            onChange={(e) => onFilterChange({ category: e.target.value as 'all' | PollCategory })}
            className="text-xs sm:text-sm bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Sort Selector */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs sm:text-sm text-slate-700">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
            <select
              id="select-sort-polls"
              value={filters.sortBy}
              onChange={(e) => onFilterChange({ sortBy: e.target.value as SortOption })}
              className="bg-transparent text-xs sm:text-sm text-slate-700 font-medium focus:outline-none cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="most_votes">Most Votes</option>
              <option value="highest_engagement">Highest Engagement</option>
              <option value="closing_soon">Closing Soon</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>

          {/* Reset Filters */}
          {isFiltered && (
            <button
              id="btn-reset-filters"
              onClick={onResetFilters}
              className="flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-2.5 py-2 rounded-lg font-medium transition-colors"
            >
              <X className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Second row: Status Chips and Tag Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
        
        {/* Status Filters */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-1 hidden sm:inline">
            Status:
          </span>
          {STATUSES.map((st) => {
            const isSelected = filters.status === st.key;
            const count = getStatusCount(st.key);
            return (
              <button
                key={st.key}
                id={`filter-status-${st.key}`}
                onClick={() => onFilterChange({ status: st.key })}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${st.dotColor}`}></span>
                <span>{st.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? 'bg-slate-700 text-white' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tag Filters & Count */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>Showing <strong className="text-slate-800 font-semibold">{filteredCount}</strong> of {polls.length} polls</span>
        </div>
      </div>

      {/* Optional Tag Pills Row if tags exist */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <TagIcon className="w-3 h-3 text-slate-400 mr-1" />
          <span className="text-[11px] text-slate-400 font-medium">Quick Tags:</span>
          {allTags.map((t) => {
            const active = filters.tag === t;
            return (
              <button
                key={t}
                onClick={() => onFilterChange({ tag: active ? null : t })}
                className={`text-[11px] px-2 py-0.5 rounded-md border transition-all ${
                  active
                    ? 'bg-blue-50 text-blue-700 border-blue-300 font-medium'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                #{t}
              </button>
            );
          })}
          {filters.tag && (
            <button
              onClick={() => onFilterChange({ tag: null })}
              className="text-[11px] text-slate-400 hover:text-slate-600 underline ml-1"
            >
              Clear tag
            </button>
          )}
        </div>
      )}
    </div>
  );
};
