import { Question, Answer } from '../types';

export interface QuestionFilterParams {
  search?: string;
  category?: string;
  sortBy?: 'newest' | 'voted' | 'unanswered' | 'solved';
  bookmarked?: boolean;
}

export const api = {
  // Check backend server status
  async checkServerHealth(): Promise<{ status: string; serverType: string; time: string } | null> {
    try {
      const res = await fetch('/api/health');
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  },

  // 1. Fetch questions list with backend filtering & sorting
  async getQuestions(params?: QuestionFilterParams): Promise<Question[]> {
    try {
      const queryParams = new URLSearchParams();
      if (params?.search) queryParams.append('search', params.search);
      if (params?.category) queryParams.append('category', params.category);
      if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
      if (params?.bookmarked) queryParams.append('bookmarked', 'true');

      const url = `/api/questions?${queryParams.toString()}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch questions from backend');

      const result = await res.json();
      return result.data || [];
    } catch (error) {
      console.error('API Error (getQuestions):', error);
      throw error;
    }
  },

  // 2. Fetch single question by ID (increments views on server)
  async getQuestionById(id: string): Promise<Question> {
    try {
      const res = await fetch(`/api/questions/${id}`);
      if (!res.ok) throw new Error('Failed to fetch question details');
      const result = await res.json();
      return result.data;
    } catch (error) {
      console.error('API Error (getQuestionById):', error);
      throw error;
    }
  },

  // 3. Create new question
  async createQuestion(data: {
    title: string;
    content: string;
    category: string;
    codeSnippet?: string;
    language?: string;
    tags?: string[];
    author?: string;
    authorRole?: string;
  }): Promise<Question> {
    try {
      const res = await fetch('/api/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error('Failed to create question on server');
      const result = await res.json();
      return result.data;
    } catch (error) {
      console.error('API Error (createQuestion):', error);
      throw error;
    }
  },

  // 4. Vote question (up / down)
  async voteQuestion(id: string, direction: 'up' | 'down'): Promise<{ votes: number; userVote?: 'up' | 'down'; question: Question }> {
    try {
      const res = await fetch(`/api/questions/${id}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ direction }),
      });

      if (!res.ok) throw new Error('Failed to vote question');
      return await res.json();
    } catch (error) {
      console.error('API Error (voteQuestion):', error);
      throw error;
    }
  },

  // 5. Bookmark toggle
  async toggleBookmark(id: string): Promise<{ isBookmarked: boolean }> {
    try {
      const res = await fetch(`/api/questions/${id}/bookmark`, {
        method: 'POST',
      });

      if (!res.ok) throw new Error('Failed to toggle bookmark');
      return await res.json();
    } catch (error) {
      console.error('API Error (toggleBookmark):', error);
      throw error;
    }
  },

  // 6. Submit answer
  async submitAnswer(
    questionId: string,
    answerData: {
      content: string;
      codeSnippet?: string;
      language?: string;
      author?: string;
      authorBadge?: string;
      isAI?: boolean;
    }
  ): Promise<{ answer: Answer; question: Question }> {
    try {
      const res = await fetch(`/api/questions/${questionId}/answers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(answerData),
      });

      if (!res.ok) throw new Error('Failed to submit answer');
      return await res.json();
    } catch (error) {
      console.error('API Error (submitAnswer):', error);
      throw error;
    }
  },

  // 7. Vote answer
  async voteAnswer(
    questionId: string,
    answerId: string,
    direction: 'up' | 'down'
  ): Promise<{ votes: number; userVote?: 'up' | 'down'; question: Question }> {
    try {
      const res = await fetch(`/api/questions/${questionId}/answers/${answerId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ direction }),
      });

      if (!res.ok) throw new Error('Failed to vote answer');
      return await res.json();
    } catch (error) {
      console.error('API Error (voteAnswer):', error);
      throw error;
    }
  },

  // 8. Accept answer
  async acceptAnswer(questionId: string, answerId: string): Promise<{ isSolved: boolean; question: Question }> {
    try {
      const res = await fetch(`/api/questions/${questionId}/answers/${answerId}/accept`, {
        method: 'POST',
      });

      if (!res.ok) throw new Error('Failed to accept answer');
      return await res.json();
    } catch (error) {
      console.error('API Error (acceptAnswer):', error);
      throw error;
    }
  },
};
