import React, { useState, useEffect } from 'react';
import { Question, Answer } from './types';
import { INITIAL_QUESTIONS, CATEGORIES } from './data/initialData';
import { api } from './services/api';
import { Navbar } from './components/Navbar';
import { QuestionCard } from './components/QuestionCard';
import { QuestionDetailModal } from './components/QuestionDetailModal';
import { AskQuestionModal } from './components/AskQuestionModal';
import { AIChatbot } from './components/AIChatbot';
import { CodePlayground } from './components/CodePlayground';
import { DevTools } from './components/DevTools';
import { MessageSquareCode, Plus, Sparkles, Filter, CheckCircle2, TrendingUp, Clock, HelpCircle, Terminal, Server, RefreshCw } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'qa' | 'ai-chat' | 'playground' | 'tools'>('qa');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'voted' | 'unanswered' | 'solved'>('newest');
  const [showBookmarkedOnly, setShowBookmarkedOnly] = useState(false);

  // Questions state from Backend Server REST API
  const [questions, setQuestions] = useState<Question[]>(INITIAL_QUESTIONS);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean | null>(null);

  // Selected question for detail modal
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);

  // Ask Question Modal state
  const [isAskModalOpen, setIsAskModalOpen] = useState(false);

  // Data passed into Playground / AI Chat from Q&A action
  const [playgroundCode, setPlaygroundCode] = useState<string | undefined>();
  const [playgroundLang, setPlaygroundLang] = useState<string | undefined>();
  const [aiChatPrompt, setAiChatPrompt] = useState<string | undefined>();
  const [aiChatCodeSnippet, setAiChatCodeSnippet] = useState<string | undefined>();

  // Load questions from Backend REST API
  const fetchQuestionsFromBackend = async () => {
    setIsLoadingQuestions(true);
    try {
      const data = await api.getQuestions({
        search: searchQuery,
        category: selectedCategory,
        sortBy,
        bookmarked: showBookmarkedOnly,
      });
      setQuestions(data);
      setIsBackendConnected(true);
    } catch (err) {
      console.warn('Backend server not responding, using local fallback:', err);
      setIsBackendConnected(false);
    } finally {
      setIsLoadingQuestions(false);
    }
  };

  useEffect(() => {
    fetchQuestionsFromBackend();
  }, [searchQuery, selectedCategory, sortBy, showBookmarkedOnly]);

  // Deep-linking support: Auto-open question if URL has ?q=questionId parameter
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qId = params.get('q');
    if (qId && questions.length > 0) {
      const found = questions.find((q) => q.id === qId);
      if (found && !selectedQuestion) {
        setSelectedQuestion(found);
      }
    }
  }, [questions]);

  // Initial Health check
  useEffect(() => {
    api.checkServerHealth().then((health) => {
      setIsBackendConnected(!!health);
    });
  }, []);

  // Vote Question Handler
  const handleVoteQuestion = async (questionId: string, direction: 'up' | 'down') => {
    try {
      const result = await api.voteQuestion(questionId, direction);
      setQuestions((prev) =>
        prev.map((q) => (q.id === questionId ? { ...q, votes: result.votes, userVote: result.userVote } : q))
      );
      if (selectedQuestion?.id === questionId) {
        setSelectedQuestion((prev) => (prev ? { ...prev, votes: result.votes, userVote: result.userVote } : null));
      }
    } catch {
      // Local fallback if backend fails
      setQuestions((prev) =>
        prev.map((q) => {
          if (q.id !== questionId) return q;
          const voteDiff = direction === 'up' ? 1 : -1;
          return { ...q, votes: q.votes + voteDiff };
        })
      );
    }
  };

  // Vote Answer Handler
  const handleVoteAnswer = async (questionId: string, answerId: string, direction: 'up' | 'down') => {
    try {
      const result = await api.voteAnswer(questionId, answerId, direction);
      if (result.question) {
        setQuestions((prev) => prev.map((q) => (q.id === questionId ? result.question : q)));
        if (selectedQuestion?.id === questionId) {
          setSelectedQuestion(result.question);
        }
      }
    } catch {
      // Local fallback
      setQuestions((prev) =>
        prev.map((q) => {
          if (q.id !== questionId) return q;
          return {
            ...q,
            answers: q.answers.map((a) =>
              a.id === answerId ? { ...a, votes: a.votes + (direction === 'up' ? 1 : -1) } : a
            ),
          };
        })
      );
    }
  };

  // Accept Answer Handler
  const handleAcceptAnswer = async (questionId: string, answerId: string) => {
    try {
      const result = await api.acceptAnswer(questionId, answerId);
      if (result.question) {
        setQuestions((prev) => prev.map((q) => (q.id === questionId ? result.question : q)));
        if (selectedQuestion?.id === questionId) {
          setSelectedQuestion(result.question);
        }
      }
    } catch {
      // Local fallback
      setQuestions((prev) =>
        prev.map((q) => {
          if (q.id !== questionId) return q;
          return {
            ...q,
            isSolved: true,
            answers: q.answers.map((a) => ({ ...a, isAccepted: a.id === answerId })),
          };
        })
      );
    }
  };

  // Toggle Bookmark
  const handleToggleBookmark = async (questionId: string) => {
    try {
      const result = await api.toggleBookmark(questionId);
      setQuestions((prev) =>
        prev.map((q) => (q.id === questionId ? { ...q, isBookmarked: result.isBookmarked } : q))
      );
      if (selectedQuestion?.id === questionId) {
        setSelectedQuestion((prev) => (prev ? { ...prev, isBookmarked: !prev.isBookmarked } : null));
      }
    } catch {
      setQuestions((prev) =>
        prev.map((q) => (q.id === questionId ? { ...q, isBookmarked: !q.isBookmarked } : q))
      );
    }
  };

  // Add Answer
  const handleAddAnswer = async (questionId: string, content: string, codeSnippet?: string) => {
    try {
      const result = await api.submitAnswer(questionId, {
        content,
        codeSnippet,
        author: '개발자 (나)',
        authorBadge: 'Member',
      });
      if (result.question) {
        setQuestions((prev) => prev.map((q) => (q.id === questionId ? result.question : q)));
        if (selectedQuestion?.id === questionId) {
          setSelectedQuestion(result.question);
        }
      }
    } catch {
      // Local fallback
      const newAnswer: Answer = {
        id: `a-${Date.now()}`,
        questionId,
        author: '개발자 (나)',
        authorBadge: 'Member',
        content,
        codeSnippet,
        createdAt: new Date().toISOString(),
        votes: 0,
        isAccepted: false,
      };

      setQuestions((prev) =>
        prev.map((q) => {
          if (q.id !== questionId) return q;
          return {
            ...q,
            answerCount: q.answerCount + 1,
            answers: [...q.answers, newAnswer],
          };
        })
      );
    }
  };

  // Submit New Question
  const handleAddQuestion = async (data: {
    title: string;
    content: string;
    category: any;
    tags: string[];
    codeSnippet?: string;
    language?: string;
  }) => {
    try {
      const newQ = await api.createQuestion({
        title: data.title,
        content: data.content,
        category: data.category,
        codeSnippet: data.codeSnippet,
        language: data.language,
        tags: data.tags,
        author: 'DevUser',
        authorRole: 'Fullstack Dev',
      });
      setQuestions((prev) => [newQ, ...prev]);
    } catch {
      const newQuestion: Question = {
        id: `q-${Date.now()}`,
        title: data.title,
        content: data.content,
        codeSnippet: data.codeSnippet,
        language: data.language,
        author: 'DevUser',
        authorRole: 'Fullstack Dev',
        category: data.category,
        tags: data.tags,
        createdAt: new Date().toISOString(),
        votes: 1,
        userVote: 'up',
        views: 12,
        answerCount: 0,
        isSolved: false,
        answers: [],
        isBookmarked: false,
      };
      setQuestions([newQuestion, ...questions]);
    }
  };

  // Send Code to Sandbox
  const handleSendToPlayground = (code: string, language?: string) => {
    setPlaygroundCode(code);
    setPlaygroundLang(language);
    setActiveTab('playground');
  };

  // Send Question to AI Chat Studio
  const handleSendToAIChat = (prompt: string, codeSnippet?: string) => {
    setAiChatPrompt(prompt);
    setAiChatCodeSnippet(codeSnippet);
    setActiveTab('ai-chat');
  };

  const filteredQuestions = questions;

  const bookmarkedCount = questions.filter((q) => q.isBookmarked).length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans selection:bg-[#0284C7] selection:text-white antialiased flex flex-col justify-between">
      <div>
        {/* Top Navigation */}
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenAskModal={() => setIsAskModalOpen(true)}
          showBookmarkedOnly={showBookmarkedOnly}
          setShowBookmarkedOnly={setShowBookmarkedOnly}
          bookmarkedCount={bookmarkedCount}
        />

        {/* Hero Header Banner */}
        {activeTab === 'qa' && (
          <header className="border-b border-[#E2E8F0] bg-[#FFFFFF] px-4 sm:px-8 py-5 sm:py-6 relative overflow-hidden shadow-xs">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
              <div>
                <h2 className="text-5xl sm:text-6xl font-black uppercase tracking-tighter leading-[0.8] text-[#E2E8F0] select-none absolute -top-3 -left-2 sm:-top-4 sm:-left-3 pointer-events-none">
                  OVERFLOW
                </h2>
                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] relative">
                  실시간 <span className="text-[#0284C7]">개발 질문 스레드</span>
                </h3>
                <p className="text-[#64748B] text-xs sm:text-sm mt-1 max-w-lg italic">
                  현업 개발 문제 해결, 알고리즘, 신기술 아키텍처 토론을 위한 고성능 지식 공유 플랫폼.
                </p>
              </div>

              <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
                <div className="flex items-center gap-2 px-3 py-1.5 border border-[#0284C7]/30 bg-[#F0F9FF] text-[#0284C7] text-xs font-mono rounded-sm">
                  <Server className="w-4 h-4 text-[#0284C7]" />
                  <span className="font-medium">
                    {isBackendConnected
                      ? 'EXPRESS 백엔드 REST API 연동 완료 (데이터 파일 지속 관리)'
                      : '백엔드 통신 확인 중...'}
                  </span>
                  <button
                    onClick={fetchQuestionsFromBackend}
                    disabled={isLoadingQuestions}
                    title="백엔드 데이터 새로고침"
                    className="ml-1 p-1 hover:text-[#0F172A] transition-colors"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingQuestions ? 'animate-spin' : ''}`} />
                  </button>
                </div>
                <div className="text-xs font-mono text-[#64748B]">
                  백엔드 저장소: <code className="text-[#0284C7] font-bold">/api/questions</code> (JSON Persistence)
                </div>
              </div>
            </div>
          </header>
        )}

        {/* Main View Container */}
        <main className="pb-12">
          {activeTab === 'qa' && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
              
              {/* Category Shortcuts Banner */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 font-mono">
                {CATEGORIES.map((cat, idx) => {
                  const isSelected = selectedCategory === cat.name;
                  return (
                    <button
                      key={cat.name}
                      onClick={() => setSelectedCategory(cat.name)}
                      className={`p-3 border text-left transition-all flex flex-col justify-between rounded-sm ${
                        isSelected
                          ? 'bg-[#E0F2FE] border-[#0284C7] text-[#0284C7] font-bold shadow-xs'
                          : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:border-[#CBD5E1]'
                      }`}
                    >
                      <span className="text-[10px] text-[#94A3B8] mb-1">0{idx + 1}.</span>
                      <span className="text-xs font-bold uppercase">{cat.name === 'All' ? '전체' : cat.name}</span>
                      <span className="text-[9px] text-[#94A3B8] font-normal line-clamp-1 mt-1 uppercase">
                        {cat.desc}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Filter & Sorting Controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFFFFF] border border-[#E2E8F0] p-4 font-mono rounded-sm shadow-xs">
                <div className="flex items-center gap-2 text-xs text-[#0F172A]">
                  <span className="font-bold uppercase tracking-wider text-[#0284C7]">
                    {selectedCategory === 'All' ? '전체 질문 목록' : `${selectedCategory} 카테고리`}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 bg-[#F1F5F9] text-[#0284C7] border border-[#E2E8F0] font-bold rounded-sm">
                    {filteredQuestions.length}개 항목
                  </span>
                  {showBookmarkedOnly && (
                    <span className="text-[10px] text-[#0284C7] font-bold bg-[#E0F2FE] px-2 py-0.5 border border-[#0284C7]/30 rounded-sm">
                      ★ 북마크 질문만 보기
                    </span>
                  )}
                </div>

                {/* Sort pills */}
                <div className="flex items-center gap-1 overflow-x-auto text-xs font-mono">
                  <button
                    onClick={() => setSortBy('newest')}
                    className={`px-3 py-1 border transition-all rounded-sm ${
                      sortBy === 'newest'
                        ? 'bg-[#0284C7] text-white font-bold border-[#0284C7]'
                        : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    최신순
                  </button>
                  <button
                    onClick={() => setSortBy('voted')}
                    className={`px-3 py-1 border transition-all rounded-sm ${
                      sortBy === 'voted'
                        ? 'bg-[#0284C7] text-white font-bold border-[#0284C7]'
                        : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    추천순
                  </button>
                  <button
                    onClick={() => setSortBy('unanswered')}
                    className={`px-3 py-1 border transition-all rounded-sm ${
                      sortBy === 'unanswered'
                        ? 'bg-[#0284C7] text-white font-bold border-[#0284C7]'
                        : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    답변 대기
                  </button>
                  <button
                    onClick={() => setSortBy('solved')}
                    className={`px-3 py-1 border transition-all rounded-sm ${
                      sortBy === 'solved'
                        ? 'bg-[#0284C7] text-white font-bold border-[#0284C7]'
                        : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    해결됨
                  </button>
                </div>
              </div>

              {/* Questions Feed Grid */}
              {filteredQuestions.length === 0 ? (
                <div className="text-center py-16 bg-[#FFFFFF] border border-[#E2E8F0] space-y-3 font-mono rounded-sm shadow-xs">
                  <HelpCircle className="w-10 h-10 text-[#94A3B8] mx-auto" />
                  <h3 className="text-base font-bold text-[#0F172A]">일치하는 질문을 찾을 수 없습니다</h3>
                  <p className="text-xs text-[#64748B]">다른 검색어로 검색하거나 새로운 질문을 등록하세요.</p>
                  <button
                    onClick={() => setIsAskModalOpen(true)}
                    className="px-4 py-2 border border-[#0284C7] text-[#0284C7] bg-[#F0F9FF] hover:bg-[#0284C7] hover:text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-all rounded-sm"
                  >
                    <Plus className="w-4 h-4" />
                    <span>첫 질문 작성하기</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredQuestions.map((question) => (
                    <QuestionCard
                      key={question.id}
                      question={question}
                      onSelectQuestion={(q) => setSelectedQuestion(q)}
                      onVoteQuestion={handleVoteQuestion}
                      onToggleBookmark={handleToggleBookmark}
                      onAskAIForQuestion={(q) => {
                        handleSendToAIChat(
                          `다음 질문에 대해 심도 있는 코드 해결법을 작성해줘:\n\n질문: ${q.title}\n내용: ${q.content}`,
                          q.codeSnippet
                        );
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 2: AI Multi-turn Chatbot Studio */}
          {activeTab === 'ai-chat' && (
            <AIChatbot
              initialPrompt={aiChatPrompt}
              initialCodeSnippet={aiChatCodeSnippet}
              onSendToPlayground={handleSendToPlayground}
            />
          )}

          {/* Tab 3: Live Code Sandbox */}
          {activeTab === 'playground' && (
            <CodePlayground initialCode={playgroundCode} initialLanguage={playgroundLang} />
          )}

          {/* Tab 4: Developer Toolkit */}
          {activeTab === 'tools' && <DevTools />}
        </main>
      </div>

      {/* FOOTER STATUS BAR */}
      <footer className="h-12 border-t border-[#E2E8F0] px-4 sm:px-10 flex items-center justify-between text-[10px] font-mono tracking-widest text-[#64748B] bg-[#FFFFFF]">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span> 서버 연결 정상
          </span>
          <span className="hidden sm:inline">응답속도: 14MS</span>
          <span className="hidden md:inline">버전: V4.1.0-STABLE</span>
        </div>
        <div className="flex gap-4 sm:gap-6 uppercase">
          <a href="#" className="hover:text-[#0F172A] transition-colors">서비스 가이드</a>
          <a href="#" className="hover:text-[#0F172A] transition-colors">패치 노트</a>
          <span className="text-[#0284C7] font-semibold">라이트 터미널 모드</span>
        </div>
      </footer>

      {/* Question Detail Modal */}
      <QuestionDetailModal
        question={selectedQuestion}
        onClose={() => setSelectedQuestion(null)}
        onVoteQuestion={handleVoteQuestion}
        onVoteAnswer={handleVoteAnswer}
        onAcceptAnswer={handleAcceptAnswer}
        onAddAnswer={handleAddAnswer}
        onSendToPlayground={handleSendToPlayground}
        onSendToAIChat={handleSendToAIChat}
      />

      {/* Ask Question Modal */}
      <AskQuestionModal
        isOpen={isAskModalOpen}
        onClose={() => setIsAskModalOpen(false)}
        onSubmitQuestion={handleAddQuestion}
      />
    </div>
  );
}
