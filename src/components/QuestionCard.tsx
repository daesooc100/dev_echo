import React, { useState } from 'react';
import { Question } from '../types';
import { ThumbsUp, ThumbsDown, MessageSquare, Eye, CheckCircle2, Bookmark, Code2, Sparkles, Share2 } from 'lucide-react';
import { ShareModal } from './ShareModal';

interface QuestionCardProps {
  question: Question;
  onSelectQuestion: (question: Question) => void;
  onVoteQuestion: (questionId: string, direction: 'up' | 'down') => void;
  onToggleBookmark: (questionId: string) => void;
  onAskAIForQuestion: (question: Question) => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  onSelectQuestion,
  onVoteQuestion,
  onToggleBookmark,
  onAskAIForQuestion,
}) => {
  const [isShareOpen, setIsShareOpen] = useState(false);

  const timeAgo = (dateStr: string) => {
    const diffMs = new Date().getTime() - new Date(dateStr).getTime();
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHrs < 1) return 'JUST_NOW';
    if (diffHrs < 24) return `${diffHrs}H_AGO`;
    const diffDays = Math.floor(diffHrs / 24);
    return `${diffDays}D_AGO`;
  };

  return (
    <>
      <div className={`bg-[#FFFFFF] border border-[#E2E8F0] ${question.isSolved ? 'border-l-4 border-l-[#0284C7]' : 'border-l-2 border-l-[#CBD5E1]'} hover:border-[#0284C7] hover:shadow-md p-6 transition-all duration-200 group flex flex-col justify-between rounded-sm`}>
        <div>
          {/* Header meta - Monospaced Badges */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 flex-wrap text-[10px] font-mono">
              <span className="bg-[#E0F2FE] text-[#0369A1] px-2 py-0.5 tracking-wider uppercase font-bold border border-[#0284C7]/30 rounded-sm">
                {question.category}
              </span>
              {question.isSolved && (
                <span className="flex items-center gap-1 bg-[#DCFCE7] text-[#15803D] px-2 py-0.5 tracking-wider font-bold border border-[#86EFAC] rounded-sm">
                  <CheckCircle2 className="w-3 h-3 text-[#15803D]" />
                  해결됨
                </span>
              )}
              <span className="text-[#CBD5E1]">/</span>
              <span className="text-[#334155] font-bold">
                작성자:{question.author.replace(/\s+/g, '_')}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsShareOpen(true);
                }}
                className="p-1.5 border border-[#E2E8F0] text-[#64748B] hover:text-[#0284C7] hover:border-[#0284C7] transition-all rounded-sm"
                title="공유하기"
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onToggleBookmark(question.id)}
                className={`p-1.5 border transition-all rounded-sm ${
                  question.isBookmarked
                    ? 'bg-[#E0F2FE] border-[#0284C7] text-[#0284C7]'
                    : 'border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:border-[#CBD5E1]'
                }`}
                title={question.isBookmarked ? '북마크 해제' : '북마크 추가'}
              >
                <Bookmark className={`w-3.5 h-3.5 ${question.isBookmarked ? 'fill-[#0284C7]' : ''}`} />
              </button>
            </div>
          </div>

        {/* Title */}
        <h3
          onClick={() => onSelectQuestion(question)}
          className="text-lg font-bold text-[#0F172A] group-hover:text-[#0284C7] cursor-pointer transition-colors line-clamp-2 mb-2 leading-snug tracking-tight"
        >
          {question.title}
        </h3>

        {/* Short Preview */}
        <p className="text-[#475569] text-xs line-clamp-2 mb-4 leading-relaxed font-sans italic">
          "{question.content}"
        </p>

        {/* Code snippet preview if available - Dark slate box for high code contrast */}
        {question.codeSnippet && (
          <div className="mb-4 bg-[#0F172A] border border-[#1E293B] p-3 text-xs text-slate-200 font-mono relative rounded-sm">
            <div className="flex items-center justify-between text-[10px] text-[#94A3B8] uppercase tracking-wider border-b border-[#334155] pb-1.5 mb-2">
              <span className="flex items-center gap-1 text-[#38BDF8] font-bold">
                <Code2 className="w-3 h-3" />
                {question.language || 'code'}
              </span>
              <span>코드 미리보기</span>
            </div>
            <pre className="line-clamp-3 overflow-x-auto font-mono text-[#F8F9FA] leading-relaxed text-[11px]">
              <code>{question.codeSnippet}</code>
            </pre>
          </div>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-5">
          {question.tags.map((tag, idx) => (
            <span
              key={idx}
              className="text-[10px] font-mono px-2 py-0.5 bg-[#F1F5F9] text-[#334155] border border-[#CBD5E1] uppercase rounded-sm"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Footer stats & actions */}
      <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0] text-[11px] font-mono text-[#64748B]">
        {/* Upvote / Downvote */}
        <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 border border-[#E2E8F0] rounded-sm">
          <button
            onClick={() => onVoteQuestion(question.id, 'up')}
            className={`p-1 transition-colors flex items-center gap-1 px-2 rounded-sm ${
              question.userVote === 'up'
                ? 'bg-[#0284C7] text-white font-bold'
                : 'hover:bg-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
            }`}
            title="추천"
          >
            <ThumbsUp className="w-3 h-3" />
            <span>{question.votes}</span>
          </button>
          <button
            onClick={() => onVoteQuestion(question.id, 'down')}
            className={`p-1 transition-colors rounded-sm ${
              question.userVote === 'down'
                ? 'bg-rose-600 text-white font-bold'
                : 'hover:bg-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
            }`}
            title="비추천"
          >
            <ThumbsDown className="w-3 h-3" />
          </button>
        </div>

        {/* Views & Answers */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <Eye className="w-3.5 h-3.5 text-[#94A3B8]" />
            <span>{question.views}회</span>
          </div>

          <div
            onClick={() => onSelectQuestion(question)}
            className="flex items-center gap-1 px-2 py-1 cursor-pointer hover:text-[#0284C7] transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#0284C7]" />
            <span className="font-bold text-[#0F172A]">{question.answerCount}개 답변</span>
          </div>

          {/* Ask AI button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAskAIForQuestion(question);
            }}
            className="flex items-center gap-1 px-2 py-1 border border-[#4F46E5]/40 bg-[#EEF2FF] text-[#4F46E5] hover:bg-[#4F46E5] hover:text-white font-bold transition-all text-[10px] tracking-wider rounded-sm"
            title="Gemini AI 답변 요청"
          >
            <Sparkles className="w-3 h-3" />
            <span>AI 분석</span>
          </button>

          <span className="text-[#94A3B8] hidden sm:inline">{timeAgo(question.createdAt)}</span>
        </div>
      </div>
    </div>

    {isShareOpen && (
      <ShareModal question={question} onClose={() => setIsShareOpen(false)} />
    )}
    </>
  );
};

