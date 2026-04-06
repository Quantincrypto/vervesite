export type UserRole = 'Free' | 'Paid' | 'Admin';

export interface User {
  email: string;
  role: UserRole;
  name: string;
}

export interface CommentaryPost {
  id: string;
  title: string;
  content: string;
  author: string;
  date: string;
}

export interface Report {
  id: string;
  company: string;
  sector: string;
  date: string;
  description: string;
  content: string;
}

export interface EducationPost {
  id: string;
  title: string;
  tag: 'Fundamentals' | 'Valuation' | 'Strategy' | 'Risk';
  content: string;
}

export interface LiveCall {
  id: string;
  title: string;
  date: string;
  zoomLink: string;
  isPast: boolean;
  replayLink?: string;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Holding {
  symbol: string;
  name: string;
  sector: string;
  allocation: number;
  value: number;
  return: number;
  entryPrice: number;
}

export interface ForumChannel {
  id: string;
  name: string;
  description: string;
  icon: string;
  isPrivate: boolean;
}

export interface ChatMessage {
  id: string;
  channelId: string;
  author: string;
  role: UserRole;
  content: string;
  timestamp: string;
  isMe?: boolean;
}

export interface WatchlistItem {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  change: number; // daily % change
}

export interface OnboardingProfile {
  experience: 'beginner' | 'intermediate' | 'experienced';
  sectors: string[];
  goal: 'grow' | 'beat-index' | 'learn';
}

export interface AlgorithmSignal {
  status: 'BUY' | 'SELL' | 'WATCH' | 'HOLD';
  ticker: string;
  direction: string;
  entry: string;
  target: string;
  stop: string;
  note: string;
}

export interface Algorithm {
  id: string;
  name: string;
  description: string;
  universe: string;
  updatedAt: string;
  hitRate: number;
  return30d: number;
  signalCount: number;
  signal: AlgorithmSignal;
}

export interface Notification {
  id: string;
  icon: string;
  title: string;
  body: string;
  isPaid: boolean;
  timestamp: string;
}

export interface AIStory {
  emoji: string;
  headline: string;
  detail: string;
}

export interface AISector {
  name: string;
  change: number;
}

export interface AIBriefData {
  stories: AIStory[];
  sectors: AISector[];
}
