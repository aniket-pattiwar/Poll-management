export type PollStatus = 'active' | 'closed' | 'draft' | 'archived';

export type PollCategory = 
  | 'Tech & Engineering' 
  | 'Product & UX' 
  | 'Design' 
  | 'Marketing' 
  | 'Company Culture' 
  | 'Community' 
  | 'General';

export type DeviceType = 'Desktop' | 'Mobile' | 'Tablet';

export interface PollOption {
  id: string;
  text: string;
  votes: number;
  color?: string;
  description?: string;
}

export interface VoteRecord {
  id: string;
  pollId: string;
  optionIds: string[];
  timestamp: number;
  device: DeviceType;
  region: string;
  isVerified: boolean;
  voterHash: string;
}

export interface PollCreator {
  name: string;
  email: string;
  avatar: string;
  role: string;
}

export interface Poll {
  id: string;
  title: string;
  description: string;
  category: PollCategory;
  status: PollStatus;
  createdAt: number;
  expiresAt: number | null;
  allowMultiple: boolean;
  maxChoices?: number;
  requireVerification: boolean;
  allowComments: boolean;
  options: PollOption[];
  totalVotes: number;
  views: number;
  tags: string[];
  creator: PollCreator;
  voteHistory: VoteRecord[];
  featured?: boolean;
}

export type SortOption = 'newest' | 'oldest' | 'most_votes' | 'closing_soon' | 'highest_engagement';

export interface FilterState {
  search: string;
  status: 'all' | PollStatus;
  category: 'all' | PollCategory;
  sortBy: SortOption;
  tag: string | null;
  onlyMyPolls: boolean;
}

export interface AnalyticsSummary {
  totalPolls: number;
  activePolls: number;
  totalVotesAcrossAll: number;
  totalViewsAcrossAll: number;
  avgEngagementRate: number;
  votesLastHour: number;
}
