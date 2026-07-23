export interface Answer {
  id: string;
  questionId: string;
  author: string;
  authorAvatar?: string;
  authorBadge?: string;
  isAI?: boolean;
  content: string;
  codeSnippet?: string;
  language?: string;
  createdAt: string;
  votes: number;
  userVote?: 'up' | 'down';
  isAccepted: boolean;
}

export interface Question {
  id: string;
  title: string;
  content: string;
  codeSnippet?: string;
  language?: string;
  author: string;
  authorAvatar?: string;
  authorRole: string;
  category: 'Frontend' | 'Backend' | 'Database' | 'DevOps & Cloud' | 'System Design' | 'Algorithms & CS' | 'Security' | 'General';
  tags: string[];
  createdAt: string;
  votes: number;
  userVote?: 'up' | 'down';
  views: number;
  answerCount: number;
  isSolved: boolean;
  answers: Answer[];
  isBookmarked?: boolean;
}

export type GeminiModel = 'gemini-3.1-pro-preview' | 'gemini-3.5-flash' | 'gemini-3.1-flash-lite';

export interface AIRole {
  id: string;
  name: string;
  shortDesc: string;
  fullDesc: string;
  defaultModel: GeminiModel;
  systemInstruction: string;
  badge: string;
  icon: string;
  accentColor: string;
  presetPrompts: string[];
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  codeSnippet?: string;
  language?: string;
  timestamp: string;
  modelUsed?: string;
  roleId?: string;
}
