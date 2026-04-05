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
