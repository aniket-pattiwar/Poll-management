import { Poll, VoteRecord } from '../types';

const now = Date.now();
const oneHour = 60 * 60 * 1000;
const oneDay = 24 * 60 * 60 * 1000;

// Helper to generate historical voting records for realistic analytics
function generateVoteHistory(
  pollId: string,
  optionIds: string[],
  voteCounts: number[],
  createdTime: number
): VoteRecord[] {
  const records: VoteRecord[] = [];
  const devices: ('Desktop' | 'Mobile' | 'Tablet')[] = ['Desktop', 'Mobile', 'Mobile', 'Desktop', 'Tablet'];
  const regions = ['United States', 'Germany', 'United Kingdom', 'Japan', 'India', 'Canada', 'Australia', 'Brazil'];
  
  optionIds.forEach((optId, idx) => {
    const count = voteCounts[idx] || 0;
    for (let i = 0; i < count; i++) {
      // spread randomly between creation time and now
      const timeOffset = Math.random() * (now - createdTime);
      const timestamp = createdTime + timeOffset;
      const device = devices[Math.floor(Math.random() * devices.length)];
      const region = regions[Math.floor(Math.random() * regions.length)];
      const isVerified = Math.random() > 0.35;
      const voterHash = `usr_${Math.random().toString(36).substring(2, 8)}`;
      
      records.push({
        id: `rec_${pollId}_${idx}_${i}`,
        pollId,
        optionIds: [optId],
        timestamp: Math.floor(timestamp),
        device,
        region,
        isVerified,
        voterHash,
      });
    }
  });

  return records.sort((a, b) => b.timestamp - a.timestamp);
}

export const INITIAL_POLLS: Poll[] = [
  {
    id: 'poll-1',
    title: 'Primary Frontend Framework of Choice for 2026/2027 Stack',
    description: 'Which core UI framework or meta-framework are your engineering teams standardizing on for major production rollouts this year?',
    category: 'Tech & Engineering',
    status: 'active',
    createdAt: now - 3 * oneDay,
    expiresAt: now + 5 * oneDay,
    allowMultiple: false,
    requireVerification: true,
    allowComments: true,
    featured: true,
    tags: ['React', 'Next.js', 'Vue', 'Svelte', 'WebDev', 'Frontend'],
    creator: {
      name: 'Elena Rostova',
      email: 'elena.rostova@techcore.io',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      role: 'Staff Architect',
    },
    views: 1420,
    totalVotes: 684,
    options: [
      { id: 'opt-1-1', text: 'React 19 / Next.js 15+ (Server Components & Actions)', votes: 312, color: '#3b82f6' },
      { id: 'opt-1-2', text: 'Svelte 5 / SvelteKit (Runes & Zero-Runtime reactivity)', votes: 168, color: '#f97316' },
      { id: 'opt-1-3', text: 'Vue 3 / Nuxt 3 (Composition API & Nitro backend)', votes: 124, color: '#10b981' },
      { id: 'opt-1-4', text: 'SolidJS / SolidStart (Fine-grained reactive signals)', votes: 52, color: '#8b5cf6' },
      { id: 'opt-1-5', text: 'Astro (Content-focused Islands architecture)', votes: 28, color: '#ec4899' },
    ],
    voteHistory: [],
  },
  {
    id: 'poll-2',
    title: 'AI Code Assistant Integration: Daily Workflow Impact',
    description: 'How deeply has generative AI coding assistance (Cursor, Copilot, Gemini CLI, Claude Code) altered your daily development speed and code quality?',
    category: 'Product & UX',
    status: 'active',
    createdAt: now - 1 * oneDay - 6 * oneHour,
    expiresAt: now + 2 * oneDay,
    allowMultiple: false,
    requireVerification: false,
    allowComments: true,
    featured: true,
    tags: ['AI', 'Productivity', 'DeveloperExperience', 'Tooling'],
    creator: {
      name: 'Marcus Vance',
      email: 'm.vance@innovatelab.co',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      role: 'Head of Product',
    },
    views: 980,
    totalVotes: 445,
    options: [
      { id: 'opt-2-1', text: 'Transformational (>40% faster with higher test coverage)', votes: 215, color: '#6366f1' },
      { id: 'opt-2-2', text: 'Moderate boost (Great for boilerplate & regex, still manual review)', votes: 148, color: '#0ea5e9' },
      { id: 'opt-2-3', text: 'Neutral / Mixed (Debugging subtle hallucinations offsets speed)', votes: 56, color: '#eab308' },
      { id: 'opt-2-4', text: 'Not using AI tools due to company IP / compliance limits', votes: 26, color: '#ef4444' },
    ],
    voteHistory: [],
  },
  {
    id: 'poll-3',
    title: 'Annual Company Offsite 2026 Destination Vote',
    description: 'Help the People Ops committee select the location for our annual all-hands week in October! All expenses covered.',
    category: 'Company Culture',
    status: 'active',
    createdAt: now - 4 * oneDay,
    expiresAt: now + 1 * oneDay - 3 * oneHour,
    allowMultiple: true,
    maxChoices: 2,
    requireVerification: true,
    allowComments: true,
    featured: false,
    tags: ['Culture', 'Events', 'TeamBuilding', 'Travel'],
    creator: {
      name: 'Sarah Chen',
      email: 'sarah.c@company.org',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      role: 'People Operations Lead',
    },
    views: 520,
    totalVotes: 310,
    options: [
      { id: 'opt-3-1', text: 'Kyoto, Japan (Traditional Ryokan & cultural immersion)', votes: 118, color: '#ef4444' },
      { id: 'opt-3-2', text: 'Lisbon, Portugal (Coastal surfing & vibrant food scene)', votes: 94, color: '#f59e0b' },
      { id: 'opt-3-3', text: 'Reykjavik, Iceland (Geothermal springs & Northern Lights)', votes: 62, color: '#06b6d4' },
      { id: 'opt-3-4', text: 'Vancouver, Canada (Mountain hiking & Pacific greenery)', votes: 36, color: '#10b981' },
    ],
    voteHistory: [],
  },
  {
    id: 'poll-4',
    title: 'Dark Mode vs. Light Mode vs. System Auto Default in SaaS',
    description: 'When onboarding new enterprise users into our web console, what default appearance setting should be shipped out-of-the-box?',
    category: 'Design',
    status: 'closed',
    createdAt: now - 12 * oneDay,
    expiresAt: now - 2 * oneDay,
    allowMultiple: false,
    requireVerification: false,
    allowComments: false,
    featured: false,
    tags: ['UI', 'DarkMode', 'Theming', 'Accessibility'],
    creator: {
      name: 'David K.',
      email: 'david.k@designsystem.net',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      role: 'Lead UI/UX Designer',
    },
    views: 840,
    totalVotes: 512,
    options: [
      { id: 'opt-4-1', text: 'System Preference Sync (Auto detects OS setting)', votes: 290, color: '#3b82f6' },
      { id: 'opt-4-2', text: 'Clean Crisp Light Mode (Highest contrast & clarity)', votes: 130, color: '#64748b' },
      { id: 'opt-4-3', text: 'Deep Slate Dark Mode (OLED friendly & developer favorite)', votes: 92, color: '#1e293b' },
    ],
    voteHistory: [],
  },
  {
    id: 'poll-5',
    title: 'Q3 Brand Marketing Slogan Pitch for Global Launch',
    description: 'Draft poll for internal marketing review before finalizing the billboard and press release copy.',
    category: 'Marketing',
    status: 'draft',
    createdAt: now - 2 * oneDay,
    expiresAt: null,
    allowMultiple: false,
    requireVerification: true,
    allowComments: true,
    featured: false,
    tags: ['Marketing', 'Brand', 'Copywriting'],
    creator: {
      name: 'Sarah Chen',
      email: 'sarah.c@company.org',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      role: 'Brand Manager',
    },
    views: 45,
    totalVotes: 0,
    options: [
      { id: 'opt-5-1', text: 'Precision Engineered for What Next', votes: 0, color: '#3b82f6' },
      { id: 'opt-5-2', text: 'Intelligent Workflows, Effortless Scale', votes: 0, color: '#8b5cf6' },
      { id: 'opt-5-3', text: 'Powering Tomorrow’s Builders Today', votes: 0, color: '#10b981' },
    ],
    voteHistory: [],
  },
  {
    id: 'poll-6',
    title: 'Preferred Remote / Hybrid Work Policy for 2027',
    description: 'We are updating our talent guidelines. Share your preference on core hours and optional office hub access.',
    category: 'Company Culture',
    status: 'active',
    createdAt: now - 5 * oneDay,
    expiresAt: now + 9 * oneDay,
    allowMultiple: false,
    requireVerification: true,
    allowComments: true,
    featured: false,
    tags: ['RemoteWork', 'Policy', 'HR', 'Flexibility'],
    creator: {
      name: 'Elena Rostova',
      email: 'elena.rostova@techcore.io',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      role: 'Staff Architect',
    },
    views: 1105,
    totalVotes: 620,
    options: [
      { id: 'opt-6-1', text: '100% Async / Fully Remote Anywhere in World', votes: 345, color: '#3b82f6' },
      { id: 'opt-6-2', text: 'Flexible Hybrid (1-2 days/month for team syncs & summits)', votes: 195, color: '#10b981' },
      { id: 'opt-6-3', text: 'Structured Hybrid (2-3 days weekly in local co-working)', votes: 65, color: '#f59e0b' },
      { id: 'opt-6-4', text: 'Full In-Office presence with dedicated desk', votes: 15, color: '#ef4444' },
    ],
    voteHistory: [],
  }
];

// Initialize vote histories
INITIAL_POLLS.forEach(poll => {
  if (poll.totalVotes > 0 && poll.options.length > 0) {
    const optionIds = poll.options.map(o => o.id);
    const voteCounts = poll.options.map(o => o.votes);
    poll.voteHistory = generateVoteHistory(poll.id, optionIds, voteCounts, poll.createdAt);
  }
});
