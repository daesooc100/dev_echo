import React, { useState } from 'react';
import { Question, Answer } from '../types';
import { X, ThumbsUp, ThumbsDown, CheckCircle2, MessageSquare, Sparkles, Send, Copy, Check, Play, Bot, User, Share2 } from 'lucide-react';
import { ShareModal } from './ShareModal';

interface QuestionDetailModalProps {
  question: Question | null;
  onClose: () => void;
  onVoteQuestion: (questionId: string, direction: 'up' | 'down') => void;
  onVoteAnswer: (questionId: string, answerId: string, direction: 'up' | 'down') => void;
  onAcceptAnswer: (questionId: string, answerId: string) => void;
  onAddAnswer: (questionId: string, content: string, codeSnippet?: string) => void;
  onSendToPlayground: (code: string, language?: string) => void;
  onSendToAIChat: (prompt: string, codeSnippet?: string) => void;
}

export const QuestionDetailModal: React.FC<QuestionDetailModalProps> = ({
  question,
  onClose,
  onVoteQuestion,
  onVoteAnswer,
  onAcceptAnswer,
  onAddAnswer,
  onSendToPlayground,
  onSendToAIChat,
}) => {
  const [answerText, setAnswerText] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [isDraftingAI, setIsDraftingAI] = useState(false);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [isShareOpen, setIsShareOpen] = useState(false);

  if (!question) return null;

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  const handleGenerateAIDraft = async () => {
    setIsDraftingAI(true);
    try {
      const response = await fetch('/api/ai/draft-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: question.title,
          category: question.category,
          questionContent: question.content,
          codeSnippet: question.codeSnippet,
        }),
      });

      const data = await response.json();
      if (data.draft) {
        setAnswerText(data.draft);
      }
    } catch (err) {
      console.error('Failed to generate AI draft', err);
    } finally {
      setIsDraftingAI(false);
    }
  };

  const handleSubmitAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerText.trim()) return;
    onAddAnswer(question.id, answerText, codeSnippet || undefined);
    setAnswerText('');
    setCodeSnippet('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/50 backdrop-blur-sm overflow-y-auto font-mono">
      <div className="bg-[#FFFFFF] border border-[#E2E8F0] w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-auto border-l-4 border-l-[#0284C7] rounded-sm">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-[#E0F2FE] text-[#0369A1] border border-[#0284C7]/40 font-bold text-xs uppercase tracking-wider rounded-sm">
              {question.category}
            </span>
            {question.isSolved && (
              <span className="flex items-center gap-1 px-3 py-1 bg-[#DCFCE7] text-[#15803D] border border-[#86EFAC] font-bold text-xs uppercase tracking-wider rounded-sm">
                <CheckCircle2 className="w-3.5 h-3.5" />
                SOLVED
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsShareOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-[#0284C7] bg-[#E0F2FE] text-[#0284C7] hover:bg-[#0284C7] hover:text-white transition-colors text-xs font-bold uppercase rounded-sm"
              title="질문 링크 공유"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>공유하기</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 border border-[#CBD5E1] text-[#64748B] hover:text-[#0F172A] hover:border-[#0284C7] transition-colors rounded-sm"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body Scrollable */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#FFFFFF]">
          
          {/* Question Main Section */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-black text-[#0F172A] leading-tight tracking-tight">
              {question.title}
            </h2>

            <div className="flex items-center justify-between text-xs text-[#64748B] border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#0F172A] uppercase">BY_{question.author.replace(/\s+/g, '_')}</span>
                <span>/</span>
                <span>{new Date(question.createdAt).toLocaleDateString()}</span>
              </div>

              {/* Vote on question */}
              <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 border border-[#E2E8F0] rounded-sm">
                <button
                  onClick={() => onVoteQuestion(question.id, 'up')}
                  className={`p-1.5 text-xs font-bold flex items-center gap-1 rounded-sm ${
                    question.userVote === 'up'
                      ? 'bg-[#0284C7] text-white'
                      : 'hover:bg-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>{question.votes}</span>
                </button>
                <button
                  onClick={() => onVoteQuestion(question.id, 'down')}
                  className={`p-1.5 text-xs rounded-sm ${
                    question.userVote === 'down'
                      ? 'bg-rose-600 text-white font-bold'
                      : 'hover:bg-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Question Text Body */}
            <div className="text-[#334155] text-sm leading-relaxed whitespace-pre-line font-sans">
              {question.content}
            </div>

            {/* Question Code Snippet */}
            {question.codeSnippet && (
              <div className="bg-[#0F172A] border border-[#1E293B] overflow-hidden font-mono text-xs sm:text-sm rounded-sm">
                <div className="flex items-center justify-between px-4 py-2 bg-[#1E293B] border-b border-[#334155] text-[#94A3B8]">
                  <span className="font-bold text-[#38BDF8] uppercase">{question.language || 'code'}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopyCode(question.codeSnippet!, 'q-code')}
                      className="flex items-center gap-1 text-xs text-[#94A3B8] hover:text-white px-2 py-1 border border-[#334155] hover:border-[#38BDF8] rounded-sm"
                    >
                      {copiedCodeId === 'q-code' ? <Check className="w-3.5 h-3.5 text-[#38BDF8]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedCodeId === 'q-code' ? 'COPIED' : 'COPY'}</span>
                    </button>
                    <button
                      onClick={() => onSendToPlayground(question.codeSnippet!, question.language)}
                      className="flex items-center gap-1 text-xs text-[#38BDF8] border border-[#38BDF8] hover:bg-[#38BDF8] hover:text-[#0F1115] px-2 py-1 font-bold transition-all uppercase rounded-sm"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>RUN_SANDBOX</span>
                    </button>
                  </div>
                </div>
                <pre className="p-4 overflow-x-auto text-[#F8F9FA] leading-relaxed">
                  <code>{question.codeSnippet}</code>
                </pre>
              </div>
            )}

            {/* Tags */}
            <div className="flex flex-wrap gap-2 pt-2">
              {question.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="text-xs font-mono px-2.5 py-1 bg-[#F1F5F9] text-[#334155] border border-[#CBD5E1] uppercase rounded-sm"
                >
                  #{tag}
                </span>
              ))}
            </div>

            {/* Quick action to ask AI about this in Chat studio */}
            <div className="p-4 bg-[#EEF2FF] border border-[#C7D2FE] flex flex-col sm:flex-row items-center justify-between gap-3 rounded-sm">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white border border-[#818CF8] text-[#4F46E5] rounded-sm shadow-xs">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#312E81] uppercase tracking-wider">TRANSFER_TO_AI_MENTOR_STUDIO</h4>
                  <p className="text-[11px] text-[#4338CA] font-sans">
                    Gemini AI 멀티턴 스튜디오에서 이 스레드를 상세 분석 및 리팩토링합니다.
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  onClose();
                  onSendToAIChat(
                    `다음 질문에 대해 심도 있는 기술 리뷰와 해결법을 제시해주세요.\n\n질문: ${question.title}\n내용: ${question.content}`,
                    question.codeSnippet
                  );
                }}
                className="w-full sm:w-auto px-4 py-2 border border-[#4F46E5] bg-[#4F46E5] text-white hover:bg-[#3730A3] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all whitespace-nowrap rounded-sm shadow-xs"
              >
                <Sparkles className="w-4 h-4" />
                <span>OPEN_AI_STUDIO()</span>
              </button>
            </div>
          </div>

          {/* Answers List Section */}
          <div className="space-y-4 pt-6 border-t border-[#E2E8F0]">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#0284C7]" />
                <span>ANSWERS_FEED ({question.answers.length})</span>
              </h3>
            </div>

            {question.answers.length === 0 ? (
              <div className="text-center py-8 bg-[#F8FAFC] border border-[#E2E8F0] text-[#64748B] rounded-sm">
                <p className="text-xs uppercase font-medium">아직 등록된 답변이 없습니다. 첫 답변을 작성해 보세요!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {question.answers.map((answer) => (
                  <div
                    key={answer.id}
                    className={`p-5 border transition-all rounded-sm ${
                      answer.isAccepted
                        ? 'bg-[#F0FDF4] border-[#86EFAC] border-l-4 border-l-[#16A34A]'
                        : answer.isAI
                        ? 'bg-[#EEF2FF] border-[#C7D2FE] border-l-2 border-l-[#4F46E5]'
                        : 'bg-[#F8FAFC] border-[#E2E8F0]'
                    }`}
                  >
                    {/* Answer Header */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {answer.isAI ? (
                          <div className="p-1 bg-white border border-[#818CF8] text-[#4F46E5] rounded-sm">
                            <Bot className="w-4 h-4" />
                          </div>
                        ) : (
                          <div className="p-1 bg-white border border-[#CBD5E1] text-[#0F172A] rounded-sm">
                            <User className="w-4 h-4" />
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-[#0F172A] uppercase">{answer.author}</span>
                            {answer.authorBadge && (
                              <span className="text-[9px] font-bold px-1.5 py-0.2 bg-[#E0F2FE] border border-[#0284C7]/30 text-[#0369A1] uppercase rounded-sm">
                                {answer.authorBadge}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-[#64748B]">
                            {new Date(answer.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Accept Answer & Upvote */}
                      <div className="flex items-center gap-2">
                        {answer.isAccepted ? (
                          <span className="flex items-center gap-1 text-[10px] font-bold text-[#15803D] px-2 py-1 bg-[#DCFCE7] border border-[#86EFAC] uppercase tracking-wider rounded-sm">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                            ACCEPTED_SOLUTION
                          </span>
                        ) : (
                          <button
                            onClick={() => onAcceptAnswer(question.id, answer.id)}
                            className="text-[10px] text-[#64748B] hover:text-[#0284C7] bg-white px-2 py-1 border border-[#CBD5E1] hover:border-[#0284C7] font-bold uppercase transition-all rounded-sm"
                          >
                            MARK_ACCEPTED
                          </button>
                        )}

                        <div className="flex items-center gap-1 bg-white p-1 border border-[#E2E8F0] rounded-sm">
                          <button
                            onClick={() => onVoteAnswer(question.id, answer.id, 'up')}
                            className={`p-1 font-bold text-xs flex items-center gap-1 rounded-sm ${
                              answer.userVote === 'up'
                                ? 'bg-[#0284C7] text-white'
                                : 'hover:bg-[#F1F5F9] text-[#64748B] hover:text-[#0F172A]'
                            }`}
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                            <span>{answer.votes}</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Answer Content */}
                    <div className="text-[#334155] text-xs sm:text-sm leading-relaxed whitespace-pre-line mb-3 font-sans">
                      {answer.content}
                    </div>

                    {/* Answer Code Snippet */}
                    {answer.codeSnippet && (
                      <div className="bg-[#0F172A] border border-[#1E293B] overflow-hidden font-mono text-xs rounded-sm">
                        <div className="flex items-center justify-between px-3 py-1.5 bg-[#1E293B] border-b border-[#334155] text-[#94A3B8]">
                          <span className="uppercase text-[#38BDF8] font-bold">{answer.language || 'code'}</span>
                          <button
                            onClick={() => handleCopyCode(answer.codeSnippet!, answer.id)}
                            className="flex items-center gap-1 text-[10px] text-[#94A3B8] hover:text-white px-2 py-0.5 border border-[#334155] rounded-sm"
                          >
                            {copiedCodeId === answer.id ? <Check className="w-3 h-3 text-[#38BDF8]" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedCodeId === answer.id ? 'COPIED' : 'COPY'}</span>
                          </button>
                        </div>
                        <pre className="p-3 overflow-x-auto text-[#F8F9FA] leading-relaxed">
                          <code>{answer.codeSnippet}</code>
                        </pre>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add Answer Form */}
          <div className="pt-6 border-t border-[#E2E8F0] space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
                <Send className="w-4 h-4 text-[#0284C7]" />
                <span>WRITE_RESPONSE()</span>
              </h3>

              <button
                type="button"
                onClick={handleGenerateAIDraft}
                disabled={isDraftingAI}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5] hover:bg-[#4F46E5] hover:text-white text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-40 rounded-sm"
              >
                <Sparkles className={`w-3.5 h-3.5 ${isDraftingAI ? 'animate-spin' : ''}`} />
                <span>{isDraftingAI ? 'GENERATING_DRAFT...' : 'GENERATE_AI_DRAFT'}</span>
              </button>
            </div>

            <form onSubmit={handleSubmitAnswer} className="space-y-3">
              <textarea
                rows={4}
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="해결 아이디어 또는 코드 설명을 상세히 입력하세요..."
                className="w-full bg-[#FFFFFF] border border-[#CBD5E1] p-3 text-xs sm:text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7] font-sans rounded-sm"
                required
              />

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider font-bold text-[#64748B] block">
                  ATTACH_CODE_SNIPPET (선택사항)
                </label>
                <textarea
                  rows={3}
                  value={codeSnippet}
                  onChange={(e) => setCodeSnippet(e.target.value)}
                  placeholder="// 소스코드 스니펫 붙여넣기..."
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] p-3 text-xs font-mono text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7] rounded-sm"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!answerText.trim()}
                  className="px-5 py-2.5 border border-[#0284C7] bg-[#0284C7] text-white hover:bg-[#0369A1] disabled:opacity-40 font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all rounded-sm shadow-xs"
                >
                  <Send className="w-4 h-4" />
                  <span>SUBMIT_ANSWER()</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {isShareOpen && (
        <ShareModal question={question} onClose={() => setIsShareOpen(false)} />
      )}
    </div>
  );
};
