import React, { useState } from 'react';
import { 
  X, 
  Plus, 
  Trash2, 
  Sparkles, 
  Check, 
  Clock, 
  Layers, 
  Settings2, 
  HelpCircle 
} from 'lucide-react';
import { Poll, PollCategory, PollOption, PollStatus } from '../types';

interface CreatePollModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreatePoll: (poll: Poll) => void;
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

const DEFAULT_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

export const CreatePollModal: React.FC<CreatePollModalProps> = ({
  isOpen,
  onClose,
  onCreatePoll,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<PollCategory>('Tech & Engineering');
  const [options, setOptions] = useState<string[]>(['', '', '']);
  const [allowMultiple, setAllowMultiple] = useState(false);
  const [maxChoices, setMaxChoices] = useState(2);
  const [requireVerification, setRequireVerification] = useState(false);
  const [expirationDays, setExpirationDays] = useState<number | 'none'>(7);
  const [tagsInput, setTagsInput] = useState('');
  const [status, setStatus] = useState<PollStatus>('active');

  if (!isOpen) return null;

  const handleAddOptionField = () => {
    if (options.length < 10) {
      setOptions([...options, '']);
    }
  };

  const handleRemoveOptionField = (idx: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== idx));
    }
  };

  const handleOptionChange = (idx: number, val: string) => {
    const updated = [...options];
    updated[idx] = val;
    setOptions(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const validOptions = options.map(o => o.trim()).filter(Boolean);
    if (validOptions.length < 2) return;

    const pollId = `poll-${Date.now()}`;
    const now = Date.now();
    const expiresAt = expirationDays === 'none' ? null : now + (expirationDays * 24 * 60 * 60 * 1000);

    const formattedOptions: PollOption[] = validOptions.map((text, idx) => ({
      id: `opt-${pollId}-${idx + 1}`,
      text,
      votes: 0,
      color: DEFAULT_COLORS[idx % DEFAULT_COLORS.length],
    }));

    const tags = tagsInput
      .split(',')
      .map(t => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    const newPoll: Poll = {
      id: pollId,
      title: title.trim(),
      description: description.trim(),
      category,
      status,
      createdAt: now,
      expiresAt,
      allowMultiple,
      maxChoices: allowMultiple ? maxChoices : 1,
      requireVerification,
      allowComments: true,
      options: formattedOptions,
      totalVotes: 0,
      views: 0,
      tags: tags.length > 0 ? tags : ['General'],
      creator: {
        name: 'You (Creator)',
        email: 'creator@pollcraft.app',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        role: 'Administrator',
      },
      voteHistory: [],
    };

    onCreatePoll(newPoll);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        id="create-poll-modal"
        className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Create New Poll</h2>
            <p className="text-xs text-slate-500 mt-0.5">Design questions, configure voting rules, and monitor responses in real-time.</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Question / Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Poll Title / Question <span className="text-rose-500">*</span>
            </label>
            <input
              id="input-poll-title"
              type="text"
              required
              placeholder="e.g. Which cloud architecture should we adopt for Q3 migration?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          {/* Description / Context */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Description & Context <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <textarea
              id="input-poll-description"
              rows={2}
              placeholder="Provide background context or instructions for voters..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          {/* Category & Expiration Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PollCategory)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Voting Duration
              </label>
              <select
                value={expirationDays}
                onChange={(e) => setExpirationDays(e.target.value === 'none' ? 'none' : Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
              >
                <option value={1}>24 Hours (1 day)</option>
                <option value={3}>3 Days</option>
                <option value={7}>7 Days (1 week)</option>
                <option value={14}>14 Days (2 weeks)</option>
                <option value={30}>30 Days (1 month)</option>
                <option value="none">No Expiration (Indefinite)</option>
              </select>
            </div>
          </div>

          {/* Voting Options Builder */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Voting Choices / Options <span className="text-rose-500">*</span>
              </label>
              <span className="text-xs text-slate-400">Min 2 options, max 10</span>
            </div>

            <div className="space-y-2.5">
              {options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-6 text-xs font-bold text-slate-400 text-center">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    required
                    placeholder={`Option choice ${idx + 1}`}
                    value={opt}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    className="flex-1 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOptionField(idx)}
                      className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                      title="Remove option"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {options.length < 10 && (
              <button
                type="button"
                onClick={handleAddOptionField}
                className="mt-2 text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 py-1 px-2 rounded-lg hover:bg-blue-50 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Another Choice</span>
              </button>
            )}
          </div>

          {/* Verification & Multi-Choice Settings */}
          <div className="pt-2 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/60 cursor-pointer hover:bg-slate-100/60 transition-colors">
              <input
                type="checkbox"
                checked={allowMultiple}
                onChange={(e) => setAllowMultiple(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
              />
              <div>
                <div className="text-xs font-semibold text-slate-800">Multiple Selection</div>
                <div className="text-[11px] text-slate-500">Allow voters to pick multiple choices</div>
              </div>
            </label>

            <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/60 cursor-pointer hover:bg-slate-100/60 transition-colors">
              <input
                type="checkbox"
                checked={requireVerification}
                onChange={(e) => setRequireVerification(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
              />
              <div>
                <div className="text-xs font-semibold text-slate-800">Verified Voters Only</div>
                <div className="text-[11px] text-slate-500">Require authenticated badge</div>
              </div>
            </label>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Tags <span className="text-slate-400 font-normal">(Comma separated)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Frontend, React, Architecture, 2026"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          {/* Initial Status */}
          <div className="flex items-center gap-4 pt-1">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Publish State:</span>
            <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer font-medium">
              <input
                type="radio"
                name="pollStatus"
                checked={status === 'active'}
                onChange={() => setStatus('active')}
                className="text-blue-600 focus:ring-blue-500"
              />
              <span>Active (Publish immediately)</span>
            </label>
            <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer font-medium">
              <input
                type="radio"
                name="pollStatus"
                checked={status === 'draft'}
                onChange={() => setStatus('draft')}
                className="text-blue-600 focus:ring-blue-500"
              />
              <span>Save as Draft</span>
            </label>
          </div>

          {/* Footer Submit */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm shadow-blue-500/20 transition-all active:scale-95"
            >
              Create & Launch Poll
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
